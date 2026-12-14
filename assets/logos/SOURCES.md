# 지원 AI 13종 로고 출처

`src/data/services.ts`의 `id` 순서. 모든 파일은 256×256 PNG로 정규화했습니다.
출처에서 받은 원본을 리사이즈만 했고, 그림을 다시 그리거나 합성하지 않았습니다(예외는 아래 dream 항목에 적었습니다).

| 파일 | 서비스 | 원본 출처 | 받은 날 |
| --- | --- | --- | --- |
| `pickle.png` | 피클 (Pickle, Inc.) | App Store 앱 아이콘 — 피클: 나만의 AI 에이전트 (id6795790129), `is1-ssl.mzstatic.com` 1024px | 2026-12-14 |
| `muse.png` | 메타 뮤즈 (Meta Platforms, Inc.) | App Store 앱 아이콘 — Meta Muse (id6760173601) | 2026-12-14 |
| `duet.png` | 클로드 듀엣 (Anthropic PBC) | App Store 앱 아이콘 — Claude Duet by Anthropic (id6803276000) | 2026-12-14 |
| `guest.png` | 클로드 게스트패스 (Anthropic PBC) | App Store 앱 아이콘 — Claude by Anthropic (id6473753684). 게스트패스는 별도 제품·앱이 없어 클로드 아이콘을 씁니다 | 2026-12-14 |
| `manus.png` | 마누스 (BUTTERFLY EFFECT PTE. LTD.) | App Store 앱 아이콘 — Manus AI (id6740909540) | 2026-12-14 |
| `cue.png` | 큐 (BUTTERFLY EFFECT PTE. LTD., 마누스의 Cue) | App Store 앱 아이콘 — Cue: 나만의 AI 에이전트 (id6808613358) | 2026-12-14 |
| `crack.png` | 크랙 (wrtn technologies Inc.) | App Store 앱 아이콘 — 크랙 - 내가 주인공인 웹소설, AI 채팅 (id6740223370) | 2026-12-14 |
| `dream.png` | 드림랜더 / Dream Render (Meta Platforms, Inc.) | 공식 사이트 `dreamrender.com`의 `favicon.svg`. 앱 아이콘이 없어 SVG 마크를 흰 배경에서 렌더한 뒤 배경을 투명으로 지우고, 사이트 og 이미지와 같은 배경색(#1B1B1B) 위에 올려 256으로 맞췄습니다 | 2026-12-14 |
| `aside.png` | 어사이드 (Aside) | 공식 사이트 `aside.com`의 앱 아이콘 `https://aside.com/icon.png` (512px, 투명 배경 유지) | 2026-12-14 |
| `vooy.png` | 보이지 / vooy (Vooy Korea, Inc.) | App Store 앱 아이콘 — vooy (id6800661620) | 2026-12-14 |
| `keyring.png` | 키링 (Levit Incorporation / 레브잇) | App Store 앱 아이콘 — 키링 - 나만의 비서 (id6829167734) | 2026-12-14 |
| `pally.png` | 팰리 (Pally) | 공식 사이트 `pally.com`의 `https://pally.com/brand/app-icon.png` (1024px, 투명 배경 유지) | 2026-12-14 |
| `instinct.png` | 인스팅트 (Instinct) | 공식 사이트 `instinct.com`의 `https://instinct.com/favicon-512.png` (site.webmanifest 등록 아이콘) | 2026-12-14 |

## 확인한 것과 확인하지 못한 것

- 13종 모두 공식 앱스토어 목록 또는 서비스 공식 도메인에서 받았습니다. 검색 이미지·블로그·제3자 사이트의 그림은 쓰지 않았습니다.
- `aside.png`, `pally.png`, `instinct.png`는 웹 서비스라 앱스토어 아이콘이 없고, 사이트가 직접 배포하는 아이콘 파일을 썼습니다.
- `dream.png`만 원본 마크를 배경 위에 올린 합성입니다. 다른 파일처럼 원본 그대로는 아닙니다.

## 주의

- 로고는 각 서비스의 상표입니다. 앱에서 어떤 방식으로 표시할지(서비스 목록·소개 용도인지, 제휴·보증으로 보일 여지가 있는지)와 각 브랜드의 사용 조건은 출시 전에 확인해야 합니다.
