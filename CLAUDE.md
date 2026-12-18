# 오늘의 뽑기 (today-gatch)

가챠 게이머를 위한 "오늘의 뽑기 운" 웹앱. 생년월일 기반으로 하루를 6개 시간대로 나눠 점수(1~95%)를 매기고,
최적 시간과 판정(GO / SOSO / SKIP)을 보여준다. 1단계는 웹앱(Vercel), 이후 Expo 모바일 앱으로 확장 예정.

## 문서
- `docs/FORTUNE_SPEC.md` — 오늘의 운세 기능 상세 기획 (현재 구현 기준 문서)
- `docs/PRD.md` — 전체 앱 기획 (모바일/Expo 전제로 쓰였음. 웹 1단계에선 참고용)
- `docs/VIBE_PLAYBOOK.md` — 작업 방식/프롬프트 템플릿

작업 전 해당 문서 섹션을 먼저 확인할 것. 확실하지 않으면 코드 작성 전에 사용자에게 질문할 것.

## 스택
- Vite + React 19 + TypeScript
- Tailwind CSS v4 (`src/index.css`의 `@theme`에 컬러 토큰)
- Zustand (+ persist → localStorage)
- Vitest
- 배포: Vercel (main 브랜치 push 시 자동 배포)

## 구조
```
api/             # Vercel 함수 (Claude 호출). _shared.ts는 라우트 아님
  saju.ts        # GET /api/saju  — 사주 풀이 (CDN 30일 캐시)
  daily.ts       # GET /api/daily — 오늘의 운세 문장 (CDN 2일 캐시)
src/
  lib/fortune/   # 순수 로직: 점수·판정·별점·굿 부스트. React/DOM 의존 금지
  lib/saju/      # 순수 로직: 간이 사주팔자(년·월·일·시주, 오행)
  services/      # API 호출 + localStorage 캐시 + 로컬 fallback 풀이, 효과음
  store/         # Zustand (userStore: 프로필, gameStore: 뽑기·굿 진행)
  components/    # 도트 UI (NpcDialog, Stars, SlotChart, MudangSprite, pixel/)
  pages/         # Onboarding, MainScreen(탭), TodayTab, SajuTab, GutTab
public/sprites/  # Pixellab으로 만든 무당 스프라이트 시트 (107×113, 5~6등신 소녀, 10프레임: 0~8 춤, 9 대기)
```

## Claude API
- 환경변수: `ANTHROPIC_API_KEY`(필수), `ANTHROPIC_MODEL`(선택, 기본 `claude-haiku-4-5`) — Vercel 프로젝트 환경변수에 설정
- 서버가 사주 글자·점수·별점을 직접 다시 계산하고, Claude에는 그 값을 주고 문장만 받는다
- 응답 검증 실패/키 없음/오류 시 클라이언트가 `services/fallbackReadings.ts`로 대체
- `lib/*` 내부 import는 `.js` 확장자 필수 (Vercel Node ESM 런타임에서 그대로 실행되기 때문)

## 핵심 규칙
1. **숫자는 코드가, 문장은 LLM이.** 점수·시간·판정은 `lib/fortune`의 결정론적 계산으로만 만든다.
2. **같은 입력 → 같은 결과.** `calculateFortune`의 RNG 호출 순서를 바꾸면 모든 유저 결과가 바뀐다.
   로직을 바꿀 땐 `ALGORITHM_VERSION`을 올리고 분포 테스트를 다시 확인한다.
3. **점수 범위 1~95.** 100%는 절대 없다.
4. **운세 하루 = KST 06:00 ~ 다음날 06:00.** 날짜는 항상 `getFortuneDate()`로 구한다. `new Date()`의 날짜를 직접 쓰지 않는다.
5. `lib/fortune`에는 `window`, `document`, `localStorage`, React import 금지.
6. 문구에 "무조건 / 반드시 / 100% / 확정" 및 도박 권유 표현 금지.

## 명령어
- `npm run dev` — 개발 서버
- `npm test` — 테스트 (분포 시뮬레이션 포함)
- `npm run build` — 타입체크 + 빌드

## 코드 컨벤션
- 함수형 컴포넌트, TypeScript strict
- 새 라이브러리 설치는 먼저 사용자에게 확인
- 기능 단위로 작게 커밋
