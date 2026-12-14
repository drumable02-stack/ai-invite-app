# AI비서 초대장 (AI Invite)

Expo SDK 54 · Android com.foreston.aiinvite · 1.0.0

## 시작

Node 22 LTS 이상과 npm을 사용합니다.

```sh
npm ci
npm run web
# 또는 Android 개발 서버
npm start
npm run typecheck
npm run lint
npm test
npx expo export -p web -p android
```

환경변수가 없으면 AsyncStorage에 UUID와 13개 데모 서비스를 저장합니다. DEMO 코드는 실제 이용권이 아닙니다. 로컬 등록은 해당 기기에서만 보이고 자기 초대장은 수령할 수 없습니다. 브라우저 사이트 데이터를 지우면 로컬 기록과 익명 세션이 사라집니다.

## 설정과 운영

- src/config/appPreset.ts에서 앱 이름, 색상, 필터 이름을 변경합니다. 필터 순서는 전체, 인기, 신규, 즉시가능입니다. 새 앱의 패키지, slug, scheme, 아이콘은 app.json에서 변경하세요.
- src/data/services.ts에서 고유 ID, 한영 이름, 상태, 데모 잔량, 홈페이지, 허용 호스트를 설정합니다. 마누스만 예시 호스트를 지정했습니다. 나머지는 공식 주소 확인 전 코드 전용입니다. 링크는 HTTPS와 호스트 일치 여부를 검사합니다. 발급처에 유효기간이나 실제 사용 가능 여부를 조회하지 않습니다.
- Supabase Auth의 Anonymous Sign-Ins를 켜고 새 프로젝트 SQL Editor에서 아래 SQL을 한 번 실행합니다. 목록 변경 시 npm run --silent sql 로 재생성하고 기존 DB에는 providers 변경만 별도 적용하세요. 실제 초대장은 직접 등록합니다.
- .env에 EXPO_PUBLIC_SUPABASE_URL과 EXPO_PUBLIC_SUPABASE_ANON_KEY를 설정하고 서버를 재시작합니다. 서비스 역할 키를 앱에 넣지 마세요. 원격에서는 auth.uid()를 소유자로 사용합니다. 설정 후 연결 실패 시 오류를 표시합니다.
- 배정은 우선순위와 등록 순으로 행 잠금을 사용합니다. 기기별 동일 티켓 수령은 한 번이며 서로 다른 수령자 3명이 신고하면 정지됩니다. 삭제 후 기존 수령 기록은 유지됩니다. Realtime 변경 알림과 15초 주기 조회를 병행합니다.

## Android 빌드와 수익화

```sh
npx eas-cli login
npx eas-cli init
npx eas-cli build -p android --profile preview
npx eas-cli build -p android --profile production
```

preview는 APK, production은 AAB입니다. 동적 설정 사용 시 EAS에서 제공하는 projectId를 app.config.ts의 extra.eas.projectId에 반영하세요. EAS 프로젝트에도 공개 환경변수를 설정합니다.

- app.json의 react-native-google-mobile-ads.androidAppId는 Google 테스트 ID입니다. src/ads.tsx에서 EXPO_PUBLIC_INTERSTITIAL, EXPO_PUBLIC_REWARD, EXPO_PUBLIC_BANNER 미지정 시 테스트 광고를 사용합니다. 네이티브 설정 변경 후 재빌드하세요. 웹과 Expo Go에서는 모의 광고를 사용합니다.
- src/billing.ts는 RevenueCat Android 공개 키 EXPO_PUBLIC_RC_ANDROID_KEY가 없거나 웹 또는 Expo Go이면 모의 구매합니다. Play Console과 RevenueCat에 remove_ads(비소모성, 같은 이름의 entitlement 연결), pin(소모성)을 등록합니다. 광고 제거 후에도 선택형 보상 광고는 이용할 수 있습니다.
- 출시 전 결제 및 광고 보상의 서버 검증을 추가하세요. 현재 SQL은 클라이언트의 boost와 pin 요청을 신뢰합니다. 실결제 후 적용 실패 복구, 광고 동의, 개인정보 처리방침과 데이터 보안 양식, 익명 계정 삭제 및 남용 방지 정책, 서비스별 초대 공유 약관을 확인하세요. Play 내부 테스트에서 광고 및 결제와 서명 빌드를 검증한 후 배포하세요.

## Supabase 초기화 SQL

```sql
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

insert into public.providers values
('pickle','{}'),
('muse','{}'),
('duet','{}'),
('guest','{}'),
('manus','{manus.im}'),
('cue','{}'),
('crack','{}'),
('dream','{}'),
('aside','{}'),
('vooy','{}'),
('keyring','{}'),
('pally','{}'),
('instinct','{}');
```
