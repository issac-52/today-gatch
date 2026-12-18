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
src/
  lib/fortune/   # 순수 로직. React/DOM 의존 금지 → Expo로 그대로 옮길 코드
  store/         # Zustand 스토어
  hooks/         # React 훅
  components/    # 재사용 UI
  pages/         # 화면 (Onboarding, Home)
```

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
