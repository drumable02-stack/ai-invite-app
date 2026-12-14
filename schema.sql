create table public.providers(id text primary key, domains text[] not null);
create table public.tickets(
 id uuid primary key default gen_random_uuid(),
 owner uuid not null, service text not null references public.providers,
 val text not null, total int not null check(total between 1 and 50),
 remaining int not null check(remaining between 0 and total),
 paused boolean default false, boost boolean default false, deleted boolean default false,
 created timestamptz default now()
);
create unique index active_code on public.tickets(service,val) where not deleted;
create table public.receipts(
 ticket uuid references public.tickets, recipient uuid, reported boolean default false,
 primary key(ticket,recipient)
);
alter table public.providers enable row level security;
alter table public.tickets enable row level security;
alter table public.receipts enable row level security;
revoke all on public.providers, public.tickets, public.receipts from anon,authenticated;

create function public.invite(a jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); k text:=a->>'id'; op text:=a->>'op';
 v text:=a->>'value'; n int:=(a->>'count')::int; target uuid;
begin
 if u is null then raise exception '로그인이 필요합니다'; end if;
 if op='add' then
  if not (v ~ '^[a-zA-Z0-9_-]{4,100}$' or
    (v ~ '^https://[a-z0-9.-]+/[^[:space:]\\]+$' and exists(
     select from public.providers where id=k and split_part(v,'/',3)=any(domains))))
    then raise exception '잘못된 링크 또는 코드'; end if;
  insert into public.tickets(owner,service,val,total,remaining,boost)
    values(u,k,v,n,n,coalesce((a->>'boost')::boolean,false));
 elsif op='claim' then
  select id into target from public.tickets t
   where service=k and owner<>u and remaining>0 and not paused and not deleted
   and not exists(select from public.receipts where ticket=t.id and recipient=u)
   order by boost desc,created,id limit 1 for update skip locked;
  if target is null then raise exception '받을 초대장이 없어요.'; end if;
  insert into public.receipts(ticket,recipient) values(target,u);
  update public.tickets set remaining=remaining-1 where id=target;
 elsif op='report' then
  perform from public.tickets where id=k::uuid for update;
  update public.receipts set reported=true where recipient=u and ticket=k::uuid and not reported;
  if not found then raise exception '신고 불가 또는 중복 신고'; end if;
  if (select count(*) from public.receipts where ticket=k::uuid and reported)>=3 then
   update public.tickets set paused=true where id=k::uuid;
  end if;
 elsif op in ('delete','more','toggle','pin') then
  perform from public.tickets where id=k::uuid and owner=u and not deleted for update;
  if not found then raise exception '변경 권한 없음'; end if;
  if op<>'delete' and (select count(*) from public.receipts where ticket=k::uuid and reported)>=3 then
   raise exception '신고로 정지된 초대장'; end if;
  update public.tickets set deleted=op='delete',
   paused=case when op='toggle' then not paused else paused end,
   boost=boost or op='pin',
   total=total+(op='more')::int,remaining=remaining+(op='more')::int
   where id=k::uuid;
 elsif op<>'list' then raise exception '지원하지 않는 요청'; end if;
 if op<>'list' then update public.inventory_clock set revision=revision+1; end if;
 return (select coalesce(jsonb_agg(jsonb_build_object(
 'id',t.id,'service',service,'mine',owner=u,'received',r.ticket is not null,
 'value',case when owner=u or r.ticket is not null then val else '' end,
 'left',remaining,'total',total,'paused',paused or deleted,'boost',boost,
 'reports',(select count(*) from public.receipts where ticket=t.id and reported)
 ) order by boost desc,created),'[]'::jsonb)
 from public.tickets t left join public.receipts r on r.ticket=t.id and r.recipient=u
 where not deleted or r.ticket is not null);
exception when unique_violation then raise exception '이미 등록했거나 받은 초대장이에요.';
end $$;
revoke all on function public.invite(jsonb) from public,anon;
grant execute on function public.invite(jsonb) to authenticated;

-- Send a revision only. Never publish private ticket values.
create table public.inventory_clock(singleton boolean primary key check(singleton), revision bigint);
insert into public.inventory_clock values(true,0);
alter table public.inventory_clock enable row level security;
grant select on public.inventory_clock to authenticated;
create policy read_clock on public.inventory_clock for select to authenticated using(true);
do $$ begin
 if exists(select from pg_publication where pubname='supabase_realtime') then
  alter publication supabase_realtime add table public.inventory_clock;
 end if;
end $$;
