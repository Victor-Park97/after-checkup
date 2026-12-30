# 바디로그 (BodyLog)

건강검진 결과를 읽고, 다음에 할 일과 근처 병원까지 확인하는 웹 서비스입니다.

**[bodylog-web.vercel.app](https://bodylog-web.vercel.app)** · 로그인하지 않아도 [예시 결과](https://bodylog-web.vercel.app/demo)를 볼 수 있습니다.

![예시 결과 화면. 왼쪽에 상태별 개수와 인체 그림, 오른쪽에 먼저 볼 항목이 있다](docs/images/results.webp)

| PDF로 칸 채우기 | 내 결과 | 항목 상세 |
|---|---|---|
| ![결과지 PDF에서 읽은 수치가 칸에 채워진 화면](docs/images/pdf.webp) | ![내 결과의 요약과 인체 그림](docs/images/my.webp) | ![공복혈당의 뜻과 다음에 할 일](docs/images/item.webp) |

화면의 결과는 모두 가상입니다.

| 화면 | 하는 일 |
|---|---|
| 내 결과 | 결과지의 수치를 적거나 PDF로 채우면 판정, 연도별 비교, 다음에 할 일을 보여 줌. 로그인 없이 씀 |
| 예시 결과 | 네이버로 로그인하면 성별과 연령대가 비슷한 가상 결과를 보여 줌. 로그인 없이 예시를 고를 수도 있음 |
| 병원 찾기 | 진료과와 지역을 고르면 네이버 검색의 병원 5곳을 보여 주고, 누르면 네이버 지도로 감 |
| 비용 안내 | 검진 뒤 첫 진료비 지원의 대상과 기한 |

## 원칙

- 예시 결과는 모두 가상 데이터입니다. 내 결과는 그 브라우저에만 저장하고, 결과지 PDF도 브라우저 안에서만 읽습니다. 서버로 보내지 않습니다.
- 병을 진단하지 않습니다. 건강검진 기준에 따른 구분과 진료 권장까지만 안내합니다.
- 병원에 추천 순위를 매기지 않습니다. 네이버 검색의 순서를 그대로 보여 줍니다.

## 주요 결정

| 결정 | 이유 | 대신 포기한 것 |
|---|---|---|
| 내 결과를 서버가 아닌 브라우저에만 저장 | 건강정보가 밖으로 나가지 않음. 요청에 수치가 없는지 테스트로 확인 | 기기를 바꾸면 이어 볼 수 없음 |
| 결과지 PDF를 AI 없이 브라우저에서 읽음 | 이름과 주민등록번호가 든 파일을 다른 회사로 보내지 않음. 헷갈리는 값은 비워 두고 직접 적게 함 | 스캔본은 읽지 못함 |
| 판정 규칙을 한 폴더(`judgement`)에 모음 | 화면마다 판정이 달라지지 않음. 고시의 쪽 번호를 함께 남기고 경계값을 테스트 | 기준이 바뀌면 문서와 코드를 함께 고쳐야 함 |
| 병원을 리뷰순이 아닌 정확도순으로 표시 | 리뷰순으로 내과를 찾아 보니 5곳 중 3곳이 치과였음. 리뷰 수가 진료의 질을 뜻하지도 않음 | 인기 있는 곳을 알 수 없음 |

다른 선택과 비교한 내용은 [개발 계획](docs/development-plan.md)에 있습니다.

## 성능

내 결과 화면의 양식을 HTML에 담아, JavaScript를 다 받기 전에 보이게 했습니다.

| 휴대폰 화면, 망과 CPU를 늦춤, 5번의 중앙값 | 전 | 후 |
|---|---|---|
| 가장 큰 글자가 보이는 시간(LCP) | 3,154ms | 1,670ms |
| 화면 밀림(CLS) | 0.084 | 0 |

로컬에서 잰 실험값이고 실제 사용자의 값이 아닙니다. Lighthouse의 추정 LCP는 오히려 2,565ms에서 3,310ms로 나빠졌습니다. 재는 방법과 이 변경을 유지한 이유는 [성능 기록](docs/performance.md)에 있습니다.

## AI와 만든 방법

코드 대부분은 AI 도구(Claude Code)가 쓰고, 사람은 만들 것과 포기할 것을 정했습니다.

```
정책 문서(규칙마다 번호) → AI가 코드와 테스트 작성 → 자동 검사 → 다른 AI 에이전트의 리뷰 → 합치기
```

리뷰 에이전트는 소개 화면의 잘못된 판정([#9](https://github.com/Victor-Park97/bodylog/pull/9))과, AI가 테스트 제한 시간을 늘린 것([#12](https://github.com/Victor-Park97/bodylog/pull/12))을 막았습니다. 검사 방법을 바꾸는 PR은 자동으로 합치지 않습니다. 사람이 방향을 바꾼 일, AI가 틀린 일, 한계는 [AI와 만든 방법](docs/ai-workflow.md)에 있습니다.

## 구조

- `apps/web`: Next.js 웹 앱 (App Router, TypeScript, Tailwind CSS)
- `packages/ui`: 디자인 토큰과 공통 부품 (Storybook)

## 실행

Node.js 24 이상이 필요합니다.

```bash
npm install
cp apps/web/.env.example apps/web/.env.local
npm run dev
```

| 명령 | 하는 일 |
|---|---|
| `npm run lint` | 코드 규칙 검사 |
| `npm run typecheck` | 타입 검사 |
| `npm test` | 테스트 |
| `npm run test:e2e` | 빌드한 앱을 Chromium과 WebKit에서 확인. 처음 한 번은 `npx playwright install chromium webkit` 필요 |
| `npm run check` | 위 검사와 빌드를 한 번에 |
| `npm run build` | 운영 빌드 |

## 문서

| 문서 | 내용 |
|---|---|
| [정책](docs/policy.md) | 판정 기준과 출처, 개인정보, 병원 정보 |
| [화면 정책](docs/screens.md) | 화면마다의 동작과 실패했을 때 |
| [디자인 시스템](docs/design-system.md) | 토큰과 부품 |
| [개발 계획](docs/development-plan.md) | 기술 선택과 이유, 코드 구조 |
| [작업 규칙](docs/working-rules.md) | 전수 체크, PR 절차 |
| [성능 기록](docs/performance.md) | 전후 측정 |
| [AI와 만든 방법](docs/ai-workflow.md) | 사람과 AI가 나눈 일, 틀린 일을 잡은 방법 |
