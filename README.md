# 초대장모아 - AI비서 초대코드

Expo SDK 54 · Android com.foreston.aiinvite · 1.0.2 (versionCode 3)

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

환경변수가 없으면 AsyncStorage에 UUID와 16개 데모 서비스를 저장합니다. 연습용 코드는 실제 이용권이 아닙니다. 로컬 등록은 해당 기기에서만 보이고 자기 초대장은 수령할 수 없습니다. 브라우저 사이트 데이터를 지우면 로컬 기록과 익명 세션이 사라집니다.

## 서비스 선택과 안내

홈에는 검색과 필터, 최근 수령자 기준 TOP 3, 나머지 13종과 서비스 제안 타일이 있습니다. 동률이면 인기 표시와 서비스 등록 순서로 정렬합니다. 혜택 비교에서 서비스를 누르면 해당 가입 안내로 이동합니다.

서비스별 설명은 `src/locales/*.json`의 `guides`에서 관리합니다. 모모 AI, 네이버 버드, 클릭은 제공된 로고와 가입 안내를 사용합니다. 버드는 만 19세 이상이며 클릭은 Android 전용입니다. 앱 9종의 기능과 화면 언어는 [출처 목록](assets/logos/SOURCES.md)의 App Store 식별자로 조회한 한국 스토어 메타데이터를 참고했습니다. 나머지 서비스는 [Dream Render](https://dreamrender.com), [Aside](https://aside.com), [Pally](https://pally.com), [Instinct](https://instinct.com)의 소개를 참고했습니다. 언어는 앱 또는 사이트 표시 기준이며 AI 응답 언어와 다를 수 있습니다. 가입 안내는 초대장 사용 경로를 요약한 것으로, 실제 가입 조건과 코드 사용 가능 여부는 발급처에서 확인해야 합니다.

## 설정과 운영

- src/config/appPreset.ts에서 앱 이름, 색상, 필터 이름을 변경합니다. 필터는 all, hot, new, available 키로 구분합니다.
- src/data/services.ts에서 고유 ID, 한영 이름, 상태, 데모 잔량, 홈페이지, 허용 호스트를 설정합니다. 공유 문구에서 첫 HTTPS 링크를 추출합니다. 16개 서비스의 허용 도메인과 하위 도메인을 검사하며, 영문·숫자·밑줄·붙임표로 된 4~100자 코드도 받습니다. 발급처에 유효기간이나 실제 사용 가능 여부를 조회하지 않습니다.
- Supabase Auth의 Anonymous Sign-Ins를 켜고 새 프로젝트 SQL Editor에서 아래 SQL을 한 번 실행합니다. 목록 변경 시 npm run --silent sql 로 재생성하고 기존 DB를 v1.0.1로 올릴 때는 SQL Editor에서 `supabase/migrations/202612150001_invite_links.sql`을 실행해 허용 목록과 invite 함수를 함께 갱신하세요. 실제 초대장은 직접 등록합니다.
- .env에 EXPO_PUBLIC_SUPABASE_URL과 EXPO_PUBLIC_SUPABASE_ANON_KEY를 설정하고 서버를 재시작합니다. 서비스 역할 키를 앱에 넣지 마세요. 원격에서는 auth.uid()를 소유자로 사용합니다. 설정 후 연결 실패 시 오류를 표시합니다.
- 현재 연결된 무료 프로젝트는 `ai-invite`(리전 ap-northeast-2 서울, ref `omafbpklpwfoprhwwupz`)입니다. 연결 점검은 `npm run verify:db`(익명 로그인·invite 등록/수령/신고·제안)와 `npm run verify:realtime`(Realtime 수신)으로 하고, 두 스크립트 모두 실제 테이블을 잠깐 건드려 확인용 티켓을 만들고 일부를 수령 처리하므로, 점검 뒤에는 SQL Editor에서 해당 티켓을 직접 지우세요.
- 배정 시 티켓에 행 잠금을 적용합니다. 기기별 동일 티켓 수령은 한 번이며 서로 다른 수령자 3명이 신고하면 정지됩니다. 삭제 후 기존 수령 기록은 유지됩니다. Realtime 변경 알림과 15초 주기 조회를 병행합니다.

## Android 빌드와 수익화

```sh
npx eas-cli login
npx eas-cli init
npx eas-cli build -p android --profile preview
npx eas-cli build -p android --profile production
```

preview는 APK, production은 AAB입니다. 동적 설정 사용 시 EAS에서 제공하는 projectId를 app.config.ts의 extra.eas.projectId에 반영하세요. EAS 프로젝트에도 공개 환경변수를 설정합니다.

- app.json의 react-native-google-mobile-ads.androidAppId에는 실제 앱 ID(ca-app-pub-5616694974936244~4466180301)가 들어 있습니다. src/ads.tsx는 .env의 EXPO_PUBLIC_BANNER, EXPO_PUBLIC_REWARD를 읽고, 미지정 시에만 Google 테스트 광고를 사용합니다. 네이티브 설정 변경 후 재빌드하세요. 웹, Expo Go, 로컬 환경에서는 1.2초 모의 광고를 사용합니다.
- 하단 배너와 보상형 광고를 사용합니다. 광고 부스트, 수령, 등록, 일시정지, 재개, 수량 변경, 삭제 확정, 서비스 제안은 광고 완료 후에만 실행합니다. 조회, 복사, 신고, 삭제 취소는 광고 없이 실행합니다.
- Android에서 광고가 로드되지 않거나 사용자가 완료 전에 닫으면 작업은 실행되지 않습니다. 서버는 광고 완료를 독립 검증하지 않습니다. 출시 전 서버 측 보상 검증, 광고 동의, 개인정보 처리방침, 광고를 거절할 경우 기본 기능 접근을 제한하는 방식이 AdMob 정책에 부합하는지 검토하세요.
- 서비스 로고는 assets/logos의 256×256 PNG를 사용합니다. [파일별 출처 및 사용 유의사항](assets/logos/SOURCES.md)을 확인하세요.

## 기존 Supabase 업데이트

기존 DB에는 초기화 SQL 전체를 실행하지 마세요. 초대 링크와 신고 교체 기능을 이미 적용했다면 [202612180004_priority_receipts_muse.sql](supabase/migrations/202612180004_priority_receipts_muse.sql)을 실행한 후 앱을 배포하세요. 이전 버전은 누락된 마이그레이션을 파일명 순으로 적용하세요. 180004 이후에 180003을 재실행하면 새 RPC가 덮어써집니다.

- 수령 시각은 서버가 기록합니다. 기존 시각 미상 건을 제외하고 서비스별 최근 24시간의 고유 수령자만 셉니다. 0명일 때 배지를 숨깁니다. 데모에서는 통계를 생성하지 않습니다.
- 광고 부스트 24시간, 공유 보너스 12시간은 종류별로 익명 계정당 UTC 하루에 한 번씩 허용합니다. 삭제 후 재등록해도 제한은 유지됩니다. 우선 노출은 같은 서비스 내 배정 순서에 적용합니다. 활성 우선권을 먼저 배정하고 같은 등급은 등록순입니다. 친구가 지정한 공유 티켓은 별도로 확인해 배정합니다.
- 앱은 보상형 광고의 보상 수신과 닫힘을 확인합니다. Android 정식 빌드는 로컬 Expo 모듈로 공유 대상 선택 콜백을 받습니다. 공유창을 닫거나 채널 문구만 복사하면 보너스를 주지 않습니다. 웹은 Web Share API 성공 시 지급합니다. Expo Go에는 이 Android 모듈이 없으므로 새 네이티브 빌드를 사용하세요. 수신자에게 실제로 전달됐는지 확인할 수 없고, 서버는 광고·공유 이벤트를 직접 인증하지 않습니다. DB는 소유자, 가용성 및 일일 중복을 검증합니다.
- Meta Muse 사용자는 신규 가입 후 48시간 내 설정에서 코드를 입력합니다. 이 앱에서는 별도로 등록 후 48시간에 게시물을 만료시킵니다. 기존 DB의 오래된 뮤즈 게시물도 마이그레이션 시 삭제 표시되므로 백업을 권장합니다. 데모에서 등록 시간이 없는 기존 게시물은 업데이트 후 최초 확인 시점부터 계산합니다.
- 재입고는 앱 재진입과 실행 중 재조회로 감지해 1회 알립니다. 앱이 종료된 동안 서버 푸시는 없습니다. 뮤즈 만료 6시간 전 알림은 기기에 예약합니다. 앱 재확인 시 삭제·소진된 건을 취소합니다. 알림 권한과 OS 절전 정책에 따라 전달 시각은 달라질 수 있습니다.

## 랜딩과 Android App Links

1. GitHub Pages에서 main 브랜치의 docs를 배포합니다. 공유 URL은 `https://drumable02-stack.github.io/ai-invite-app/?ai=pickle&ref=<티켓ID>` 형태입니다. 코드 원문은 포함하지 않습니다. 로컬 데모 게시물은 다른 기기에 전송되지 않습니다.
2. Play Console 앱 서명 키의 SHA-256 지문으로 `node scripts/assetlinks.mjs "AA:…" > assetlinks.json`을 실행합니다. 실제 지문 전체를 입력하세요. 업로드 키와 앱 서명 키를 구분하세요.
3. 도메인 소유자가 **https://drumable02-stack.github.io/.well-known/assetlinks.json** 에 파일을 배포합니다. GitHub 사용자 사이트에서 .well-known이 제외되지 않도록 설정하세요. HTTP 200, application/json, 리디렉션 없음이 필요합니다. 이 저장소의 프로젝트 하위 경로에 두면 Android가 찾지 못합니다.
4. 설치 후 `adb shell pm verify-app-links --re-verify com.foreston.aiinvite`와 `adb shell pm get-app-links com.foreston.aiinvite`로 확인하세요. 검증 전에도 랜딩의 앱 열기 버튼으로 스킴을 실행할 수 있습니다. 새로 설치한 뒤에는 기존 링크를 다시 열어야 합니다.

신고는 사유를 선택한 뒤 제출합니다. 신고 티켓은 수령 목록에서 숨기며 다시 배정하지 않습니다. 사용자별로 같은 서비스에서 성공한 교체만 3회까지 집계합니다. 재고가 없거나 한도를 소진해도 신고는 접수됩니다. 신고 건의 `reportResult`는 `replaced`, `noStock`, `limit` 중 하나입니다. 교체된 티켓은 받은 목록에서 직접 열 수 있습니다.

## 서비스 제안과 활용 예시

- 받기와 등록 탭의 물음표를 누르면 제안서를 작성할 수 있습니다. 이름은 필수(80자), 링크 또는 설명은 선택(500자)입니다. 같은 사용자의 서비스명은 대소문자, 양끝 공백과 연속 공백을 정리해 중복을 막습니다.
- 데모는 기기별 AsyncStorage에만 저장합니다. Supabase에서는 익명 로그인 후 submit_service_request를 검사 모드로 호출하고 광고 완료 후 저장합니다. RLS로 직접 접근을 차단했습니다. 운영자는 SQL Editor에서 public.service_requests를 검토할 수 있습니다.
- 기존 프로젝트에는 supabase/schema.sql의 `-- Service suggestions`부터 아래의 제출 함수 권한 부여까지 적용하세요. 신규 설치용 SQL은 `npm run --silent sql`로 서비스 목록까지 포함해 생성합니다.
- 활용 예시는 src/Examples.tsx에서 그립니다. src/locales/{언어}.json의 guides 안에 서비스마다 examples 2개를 작성합니다. 기존 assets/examples PNG는 번들에서 제외됩니다. 가격, 날짜, 예약 결과 등은 가상 데이터입니다. 지원 언어는 앱 화면 기준이며 공개 정보가 부족한 서비스의 자세한 가입 조건은 발급처에 확인하세요.

## Supabase 초기화 SQL

```sql
create table public.providers(id text primary key, domains text[] not null);
create table public.tickets(
 id uuid primary key default gen_random_uuid(),
 owner uuid not null, service text not null references public.providers,
 val text not null, total int not null check(total between 1 and 50),
 remaining int not null check(remaining between 0 and total),
 paused boolean default false, deleted boolean default false,
 created timestamptz default now()
);
create unique index active_code on public.tickets(service,val) where not deleted;
create index if not exists muse_active_created on public.tickets(created)
 where service='muse' and not deleted;
create table public.receipts(
 ticket uuid references public.tickets, recipient uuid, reported boolean default false,
 reason text check (reason in ('exhausted','invalid','connection','phishing')),
 report_result text check (report_result in ('replaced','noStock','limit')),
 primary key(ticket,recipient)
);
alter table public.providers enable row level security;
alter table public.tickets enable row level security;
alter table public.receipts enable row level security;
revoke all on public.providers, public.tickets, public.receipts from anon,authenticated;

-- Historical receipts have no trustworthy timestamp. Do not backdate them.
alter table public.receipts add column if not exists claimed_at timestamptz;
alter table public.receipts alter column claimed_at set default now();
create index if not exists recent_receipts on public.receipts(claimed_at,ticket);
alter table public.tickets add column if not exists priority_until timestamptz;
create table if not exists public.priority_grants(
 recipient uuid not null, kind text not null check(kind in ('boost','share_bonus')),
 grant_day date not null, ticket uuid not null references public.tickets,
 primary key(recipient,kind,grant_day)
);
alter table public.priority_grants enable row level security;
revoke all on public.priority_grants from public,anon,authenticated;

create or replace function public.invite(a jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); k text:=a->>'id'; op text:=a->>'op';
 v text:=a->>'value'; n int:=(a->>'count')::int; target uuid; assigned int;
 original uuid; why text:=a->>'reason'; outcome text; expired boolean;
 today date:=(now() at time zone 'UTC')::date;
begin
 if u is null then raise exception '로그인이 필요합니다'; end if;
 update public.tickets set deleted=true
 where not deleted and service='muse' and created <= now() - interval '48 hours';
 expired:=found;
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
 elsif op in ('boost','share_bonus') then
  perform from public.tickets where id=k::uuid and owner=u and not deleted
   and not paused and remaining>0 for update;
  if not found then raise exception '변경 권한 없음'; end if;
  insert into public.priority_grants(recipient,kind,grant_day,ticket)
   values(u,op,today,k::uuid) on conflict do nothing;
  if not found then raise exception 'DAILY_LIMIT'; end if;
  update public.tickets set priority_until=greatest(now(),priority_until)
   + case when op='boost' then interval '24 hours' else interval '12 hours' end
   where id=k::uuid;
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
    where t.id=original and r.recipient=u and not r.reported
    and (t.service <> 'muse' or t.created > now() - interval '48 hours') for update of t;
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
    and (t.service <> 'muse' or t.created > now() - interval '48 hours')
    and not exists(select from public.receipts where ticket=t.id and recipient=u)
    and (op='report' or a->>'ref' is null or t.id::text=a->>'ref')
    order by coalesce(priority_until>now(),false) desc,created,id limit 1 for update skip locked;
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
   where id=k::uuid and owner=u and not deleted
   and (service <> 'muse' or created > now() - interval '48 hours') for update;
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
 if expired or op<>'list' then update public.inventory_clock set revision=revision+1 where singleton; end if;
 return (with recent as (
   select x.service as sid, count(distinct h.recipient) as users
   from public.receipts h join public.tickets x on x.id=h.ticket
   where h.claimed_at>now()-interval '24 hours' group by x.service
 ), grants as (
   select kind from public.priority_grants where recipient=u and grant_day=today
 )
 select coalesce(jsonb_agg(jsonb_build_object(
 'id',t.id,'service',service,'mine',owner=u,'received',r.ticket is not null and not r.reported,
 'recent',coalesce(recent.users,0),
 'expiresAt',case when service='muse' then extract(epoch from (t.created+interval '48 hours'))*1000 end,
 'priorityUntil',case when owner=u then extract(epoch from priority_until)*1000 end,
 'boostDay',case when owner=u and exists(select from grants where kind='boost') then today end,
 'bonusDay',case when owner=u and exists(select from grants where kind='share_bonus') then today end,
 'reportResult',r.report_result,
 'value',case when owner=u or (r.ticket is not null and not r.reported) then val else '' end,
 'left',remaining,'total',total,'paused',paused or deleted,'reported',coalesce(r.reported,false),
 'reports',(select count(*) from public.receipts where ticket=t.id and reported)
 ) order by created,id),'[]'::jsonb)
 from public.tickets t left join recent on recent.sid=t.service left join public.receipts r on r.ticket=t.id and r.recipient=u
 where (not deleted or r.ticket is not null)
 and (t.service <> 'muse' or t.created > now() - interval '48 hours'));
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

-- Service suggestions: Supabase anonymous sessions use the authenticated role.
create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  requester uuid not null,
  name text not null check (char_length(name) between 1 and 80 and name ~ '[^[:space:]]'),
  details text check (char_length(details) <= 500),
  created_at timestamptz not null default now()
);
create unique index if not exists service_requests_per_user
  on public.service_requests(requester, lower(name));
alter table public.service_requests enable row level security;
revoke all on public.service_requests from public, anon, authenticated;

create or replace function public.submit_service_request(
  p_name text, p_details text default null, p_check_only boolean default false
) returns void language plpgsql security definer set search_path='' as $$
declare
  u uuid := auth.uid();
  title text := btrim(regexp_replace(p_name, '[[:space:]　]+', ' ', 'g'));
  note text := nullif(btrim(p_details), '');
begin
  if u is null then raise exception '익명 세션이 필요해요.'; end if;
  if title is null or title = '' then raise exception 'AI 서비스 이름을 입력해 주세요.'; end if;
  if char_length(title)>80 or char_length(note)>500 then
    raise exception '이름은 80자, 설명은 500자까지 입력해 주세요.';
  end if;
  if p_check_only then
    if exists(select 1 from public.service_requests where requester=u and lower(name)=lower(title)) then
      raise exception '이미 제안한 서비스예요.';
    end if;
    return;
  end if;
  insert into public.service_requests(requester,name,details) values(u,title,note);
exception when unique_violation then raise exception '이미 제안한 서비스예요.';
end $$;
revoke all on function public.submit_service_request(text,text,boolean) from public,anon;
grant execute on function public.submit_service_request(text,text,boolean) to authenticated;

insert into public.providers values
('pickle','{pickle.com}'),
('muse','{muse.ai,meta.com,ai.meta.com,muse.meta.com}'),
('duet','{claude.ai}'),
('guest','{claude.ai}'),
('manus','{manus.im}'),
('cue','{cue.im}'),
('crack','{crack.wrtn.ai,wrtn.ai}'),
('dream','{dreamrender.com}'),
('aside','{aside.com}'),
('vooy','{vooy.com}'),
('keyring','{agentic.shopport.ai}'),
('pally','{pally.com}'),
('instinct','{instinct.com}'),
('momo','{usemomo.ai}'),
('bird','{bird.naver.com,naver.com}'),
('click','{app.clickapp.io,clickapp.io}');
```

홈 화면 이름은 app.config.ts의 locales 설정에 따라 기기 언어로 표시됩니다. 기본값은 AI Invite이며 변경 후에는 앱을 다시 빌드하세요. 앱 안에서 선택한 언어는 예시 카드에도 적용됩니다.
