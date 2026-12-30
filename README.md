# 바디로그 (BodyLog)

건강검진 결과를 읽고, 다음에 할 일과 근처 병원까지 확인하는 웹 서비스입니다.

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

## 만드는 방식

작은 단위로 커밋하고 PR로 나눠 과정을 남깁니다. 무엇을 왜 만드는지는 [기획과 기술 결정](docs/planning/index.html)에, 서비스가 지킬 기준은 [정책](docs/policy.md)과 [화면 정책](docs/screens.md)에, 부품은 [디자인 시스템](docs/design-system.md)에, 만드는 순서는 [개발 계획](docs/development-plan.md)에, 만드는 방법은 [작업 규칙](docs/working-rules.md)에, 빨라진 정도와 재는 방법은 [성능 기록](docs/performance.md)에 있습니다. AI 도구(Claude Code)와 함께 만들고 있습니다.
