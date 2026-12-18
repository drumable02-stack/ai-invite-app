begin;
insert into public.providers(id,domains) values
 ('momo','{usemomo.ai}'),
 ('bird','{bird.naver.com,naver.com}'),
 ('click','{app.clickapp.io,clickapp.io}')
on conflict (id) do update set domains=excluded.domains;

alter table public.receipts
 add column if not exists reason text check (reason in ('exhausted','invalid','connection','phishing')),
 add column if not exists report_result text check (report_result in ('replaced','noStock','limit'));

create or replace function public.invite(a jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); k text:=a->>'id'; op text:=a->>'op';
 v text:=a->>'value'; n int:=(a->>'count')::int; target uuid; assigned int;
 original uuid; why text:=a->>'reason'; outcome text;
begin
 if u is null then raise exception '로그인이 필요합니다'; end if;
 if op='add' then
  if v is null or not (v ~ '^[a-zA-Z0-9_-]{4,100}$' or
    (v ~ '^https://[a-z0-9-]+([.][a-z0-9-]+)*[/?#][^[:space:]\\]+$' and exists(
      select 1 from public.providers p cross join lateral unnest(p.domains) as allowed(domain_name)
      where p.id=k and (
        substring(v from '^https://([^/?#]+)')=domain_name or
        right(substring(v from '^https://([^/?#]+)'),length(domain_name)+1)='.'||domain_name))))
    then raise exception '잘못된 링크 또는 코드'; end if;
  insert into public.tickets(owner,service,val,total,remaining)
    values(u,k,v,n,n);
 elsif op in ('claim','report') then
  if op='report' then
   if why is null or why not in ('exhausted','invalid','connection','phishing') then
    raise exception '신고 불가 또는 중복 신고';
   end if;
   -- Serialize replacement counts for this recipient, even across different tickets.
   perform pg_advisory_xact_lock(hashtextextended(u::text, 0));
   original:=k::uuid;
   select t.service into k from public.tickets t
    join public.receipts r on r.ticket=t.id
    where t.id=original and r.recipient=u and not r.reported for update of t;
   if not found then raise exception '신고 불가 또는 중복 신고'; end if;
   update public.receipts set reported=true, reason=why
    where recipient=u and ticket=original and not reported;
   if not found then raise exception '신고 불가 또는 중복 신고'; end if;
   if (select count(*) from public.receipts where ticket=original and reported)>=3 then
    update public.tickets set paused=true where id=original;
   end if;
   if (select count(*) from public.receipts r join public.tickets t on t.id=r.ticket
       where r.recipient=u and t.service=k and r.report_result='replaced')>=3 then
    outcome:='limit';
   end if;
  end if;
  if outcome is null then
   select id into target from public.tickets t
    where service=k and owner<>u and remaining>0 and not paused and not deleted
    and not exists(select from public.receipts where ticket=t.id and recipient=u)
    order by created,id limit 1 for update skip locked;
   if target is not null then
    insert into public.receipts(ticket,recipient) values(target,u);
    update public.tickets set remaining=remaining-1 where id=target;
    outcome:='replaced';
   elsif op='claim' then
    raise exception '받을 초대장이 없어요.';
   else
    outcome:='noStock';
   end if;
  end if;
  if op='report' then
   update public.receipts set report_result=outcome where recipient=u and ticket=original;
  end if;
 elsif op in ('delete','more','toggle','set_count') then
  select total - remaining into assigned from public.tickets
   where id=k::uuid and owner=u and not deleted for update;
  if not found then raise exception '변경 권한 없음'; end if;
  if op<>'delete' and (select count(*) from public.receipts where ticket=k::uuid and reported)>=3 then
   raise exception '신고로 정지된 초대장'; end if;
  if op='set_count' then
   if jsonb_typeof(a->'count') is distinct from 'number' or n not between 1 and 50 or n < assigned then
    raise exception '수량은 1~50회이며 이미 배정된 횟수보다 적을 수 없어요.';
   end if;
   update public.tickets set total=n, remaining=n-assigned where id=k::uuid;
  else
   update public.tickets set deleted=op='delete',
    paused=case when op='toggle' then not paused else paused end,
    total=total+(op='more')::int,remaining=remaining+(op='more')::int
    where id=k::uuid;
  end if;
 elsif op<>'list' then raise exception '지원하지 않는 요청'; end if;
 -- Supabase's safeupdate guard blocks UPDATE without WHERE, so keep the clause.
 if op<>'list' then update public.inventory_clock set revision=revision+1 where singleton; end if;
 return (select coalesce(jsonb_agg(jsonb_build_object(
 'id',t.id,'service',service,'mine',owner=u,'received',r.ticket is not null and not r.reported,
 'reportResult',r.report_result,
 'value',case when owner=u or (r.ticket is not null and not r.reported) then val else '' end,
 'left',remaining,'total',total,'paused',paused or deleted,'reported',coalesce(r.reported,false),
 'reports',(select count(*) from public.receipts where ticket=t.id and reported)
 ) order by created,id),'[]'::jsonb)
 from public.tickets t left join public.receipts r on r.ticket=t.id and r.recipient=u
 where not deleted or r.ticket is not null);
exception when unique_violation then raise exception '이미 등록했거나 받은 초대장이에요.';
end $$;
revoke all on function public.invite(jsonb) from public,anon;
grant execute on function public.invite(jsonb) to authenticated;

commit;
