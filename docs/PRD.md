# 오늘의 픽업 (Today's Pickup) 기획서

> 가챠 게이머를 위한 사주 기반 운세 + 행운의 의식 모바일 앱

---

## 0. 문서 사용법

이 문서는 1인 개발 + Claude Code 기반 개발을 전제로 작성되었습니다. 각 섹션은 독립적인 작업 단위로 분해 가능하도록 구성되어 있으며, Claude Code에 작업 지시할 때 섹션 번호로 레퍼런스 가능합니다.

예) "기획서 §3.3을 구현해줘" → 굿 미니게임 구현

---

## 1. 프로젝트 개요

| 항목 | 내용 |
|------|------|
| 앱 이름 | 오늘의 픽업 |
| 한 줄 설명 | 가챠 게이머를 위한 사주 기반 행운 추천 + 의식 앱 |
| 타겟 유저 | 모바일 가챠 게임 유저 중 징크스/미신에 진심인 층 (원신, 스타레일, 젠레스, 우마무스메, 블루아카 등) |
| 플랫폼 | Android 우선 출시 → iOS 후속 |
| 카테고리 | 라이프스타일 / 엔터테인먼트 (※ 게임 카테고리 X — 도박 조장 분류 회피) |
| 핵심 차별점 | 운세 앱이 아니라 **의식 게임 앱**. 검증보다 경험. |

### 1.1 컨셉 한 문장
> "오늘 가챠 운 보러 들어왔다가, 굿 한 판 하고, 행운의 노래 들으면서 의식 치르고 뽑게 되는 앱."

### 1.2 안티 컨셉 (이건 안 만든다)
- 진지한 사주 풀이 앱 (점신, 헬로우봇과 경쟁 X)
- 가챠 확률 계산기 (Hu Tao 등과 경쟁 X)
- 도박 베팅 가이드 (스토어 심사 리스크)

---

## 2. 핵심 사용자 시나리오

1. **첫 진입**: 유저가 이름 + 생년월일 입력 → 메인 화면에서 오늘의 시간대별 픽업 확률 확인
2. **재방문 (매일)**: 푸시 알림 "최적 시간 30분 전입니다" → 앱 열고 굿 한 판 → BGM 켜고 게임으로 이동
3. **공유**: 78% 같은 높은 점수 뜨면 스크린샷 → 트위터/디스코드에 공유

---

## 3. 핵심 기능 (MVP)

### 3.1 온보딩
- **입력**: 닉네임, 생년월일(필수), 출생시간(선택)
- **출생시간 미입력 시**: 정오(12:00)로 자동 처리, 운세 정확도 안내 문구 표시
- **인증 없음**: 디바이스 ID 기반 익명 가입. 회원가입 허들 제거.
- **소요 시간 목표**: 30초 이내

### 3.2 오늘의 픽업 (메인 화면)
- **오늘의 운세 텍스트**: Claude API로 생성된 1~2문단 (60~80자)
- **시간대별 확률 그래프**: 하루를 6구간으로 나눈 막대그래프 (예: 06-10, 10-14, 14-18, 18-22, 22-02, 02-06)
- **최적 시간 강조**: 가장 높은 구간을 골드로 하이라이트, "오늘 너의 시간: 14:30 (78%)"
- **현재 점수 카운트다운**: "최적 시간까지 2시간 17분"
- **확률 범위 규칙**: 0~95%만 사용 (100% 절대 금지, 신뢰성 보호)

### 3.3 굿 미니게임 (확률 부스트)
- **목적**: 의식감 + 리텐션 + 광고 시청 동기
- **구현**: react-native-skia 기반 캔버스 게임
- **종류 (MVP에선 1개만)**:
  - **부적 태우기**: 화면의 부적을 길게 눌러 태우면 +X% 부스트 (5초간 햅틱 진동)
- **부스트 효과**: 시각적으로만 시간대별 확률 +5~10% 표시. 실제 게임 확률엔 영향 없음 (당연)
- **횟수 제한**: 1일 1회. 광고 시청 시 추가 1회.
- **확장 (v2)**: 향 피우기, 동전 던지기, 주사위, 종 울리기

### 3.4 행운의 BGM
- **카테고리**: 차분한 명상 / 신난 EDM / 전통 의식 / ASMR
- **재생**: expo-av 기반, 백그라운드 재생 지원
- **저작권**: 무료 음원(Free Music Archive, Pixabay Music) 또는 자체 제작
- **MVP 범위**: 카테고리당 2~3곡, 총 8~10곡

### 3.5 푸시 알림
- **최적 시간 30분 전 알림**: "오늘 너의 시간이 다가옵니다 (78%)"
- **매일 아침 9시 운세 알림**: 옵션 (기본 OFF)
- **굿 부스트 만료 알림**: 부스트 시간 끝나기 직전

### 3.6 가챠 기록 (간단)
- **입력**: 가챠 후 "성공/실패" 버튼만 누르면 됨
- **통계**: 이번 달 적중률, 베스트 시간대 등
- **목적**: D7 리텐션 강화 (앱이 본인 데이터 갖고 있으면 안 떠남)

---

## 4. 기술 스택

### 4.1 프론트엔드
```
React Native (Expo SDK 51+)
├── 라우팅: expo-router (파일 기반)
├── 상태관리: Zustand
├── 스타일: NativeWind (Tailwind)
├── 애니메이션: react-native-reanimated 3 + Moti
├── 게임/캔버스: @shopify/react-native-skia
├── 사운드: expo-av
├── 햅틱: expo-haptics
├── 알림: expo-notifications
└── 광고: react-native-google-mobile-ads (AdMob)
```

### 4.2 백엔드
```
Supabase
├── Auth: 익명 인증 (디바이스 ID)
├── Database: Postgres
├── Edge Functions: Claude API 프록시
└── Realtime: 미사용 (MVP)
```

### 4.3 외부 API
- **Anthropic Claude API**: `claude-haiku-4-5` 우선 사용. Edge Function 경유 (키 노출 방지).

### 4.4 분석/모니터링
- **PostHog**: DAU, 리텐션, 펀널 (D1/D7/D30 필수 트래킹)
- **Sentry**: 크래시 리포트

---

## 5. 데이터 모델 (Supabase)

```sql
-- 유저
create table users (
  id uuid primary key default gen_random_uuid(),
  device_id text unique not null,
  nickname text not null,
  birthdate date not null,
  birthtime time, -- nullable
  push_token text,
  push_enabled boolean default true,
  created_at timestamptz default now()
);

-- 일일 운세 캐시
create table daily_fortunes (
  user_id uuid references users(id),
  date date not null,
  fortune_text text not null,
  time_slots jsonb not null, -- [{start, end, score, label}]
  best_time time not null,
  best_score int not null,
  warning text,
  created_at timestamptz default now(),
  primary key (user_id, date)
);

-- 의식 사용 기록
create table ritual_uses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id),
  date date not null,
  ritual_type text not null,
  boost_amount int not null,
  created_at timestamptz default now()
);

-- 가챠 결과 로그
create table gacha_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id),
  pulled_at timestamptz not null,
  result text not null check (result in ('success', 'fail')),
  boost_active boolean default false,
  game_name text, -- optional: 원신, 스타레일 등
  created_at timestamptz default now()
);
```

---

## 6. Claude API 호출 설계

### 6.1 핵심 원칙
**LLM은 텍스트만 생성한다. 숫자(확률, 시간대 점수)는 결정론적으로 계산한다.**

이유:
- 일관성 보장 (같은 유저 + 같은 날짜는 항상 같은 결과)
- 토큰 절감 (출력 짧아짐)
- 신뢰도 (LLM이 매번 다른 % 뽑으면 유저가 의심)

### 6.2 점수 계산 로직 (서버 사이드)
```typescript
// 결정론적 시드 기반 계산
function calculateTimeSlots(birthdate: string, date: string): TimeSlot[] {
  const seed = hash(birthdate + date);
  const rng = seededRandom(seed);

  const slots = ['06-10', '10-14', '14-18', '18-22', '22-02', '02-06'];
  return slots.map(slot => ({
    range: slot,
    score: Math.floor(rng() * 95) + 1, // 1~95
  }));
}
```

### 6.3 Claude 호출 (Edge Function)
```typescript
// supabase/functions/daily-fortune/index.ts
// Pseudo-code

POST /functions/v1/daily-fortune
Body: { user_id }

1. 캐시 확인: daily_fortunes 테이블에 (user_id, today) 있으면 반환
2. 없으면:
   a. 시간대 점수 계산 (위 §6.2)
   b. Claude API 호출 (텍스트만)
   c. DB 저장 + 반환
```

### 6.4 Claude 프롬프트 예시
```
시스템: 당신은 가챠 게이머에게 오늘의 운세를 알려주는 친근한 점쟁이입니다.
80자 내외로 가볍고 재밌게, 너무 진지하지 않게 작성하세요.

유저 정보:
- 닉네임: {nickname}
- 생년월일: {birthdate}
- 오늘 날짜: {today}
- 오늘의 최적 시간: {best_time} (점수 {best_score})

출력 형식 (JSON):
{
  "fortune_text": "...",
  "warning": null 또는 "..."
}
```

### 6.5 비용 추정 (Haiku 기준)
- 입력 토큰: ~150 / 출력 토큰: ~80
- 호출당 약 2~3원
- 캐싱으로 유저 1명당 하루 1회 호출
- AdMob eCPM 15~30원 가정 시 흑자 가능

---

## 7. 화면 구조

```
앱
├── /onboarding
│   ├── 닉네임 입력
│   └── 생년월일/생시 입력
├── /(tabs)
│   ├── /index — 메인 (오늘의 픽업)
│   ├── /ritual — 굿 미니게임
│   ├── /music — 행운의 BGM
│   └── /history — 가챠 기록
└── /settings
    └── 푸시 알림 설정
```

### 7.1 메인 화면 와이어프레임 (텍스트)
```
┌─────────────────────────┐
│ 안녕 {닉네임}              │
│                         │
│  오늘 너의 시간            │
│  ╔═══════════════╗      │
│  ║   14:30       ║      │
│  ║   78%         ║      │
│  ╚═══════════════╝      │
│  최적 시간까지 2시간 17분    │
│                         │
│  [오늘의 운세 텍스트]       │
│                         │
│  시간대별 확률             │
│  ▁▃█▅▂▁                │
│  06 10 14 18 22 02     │
│                         │
│  [굿 하러 가기 +5%]        │
│  [행운의 노래 켜기]         │
└─────────────────────────┘
```

---

## 8. 수익화

### 8.1 MVP (v1)
- **AdMob 보상형 광고**: 굿 추가 1회 시청 가능
- **AdMob 전면 광고**: 메인 진입 시 일 1회 (저녁 시간 위주)

### 8.2 v2 검토
- **인앱결제 (월 1,900원 / 평생 9,900원)**:
  - 광고 제거
  - 프리미엄 굿 종류 해금
  - 굿 횟수 무제한
  - BGM 전곡 해금

### 8.3 금지 사항
- 가챠 결과에 따른 보상 (스토어 심사 리젝 사유)
- 사이버 화폐 (게임 머니) 도입

---

## 9. 개발 로드맵

| 주차 | 마일스톤 | 산출물 |
|------|---------|--------|
| 1주 | Expo 셋업 + 온보딩 + 메인 (Mock 데이터) | 디자인 확정된 메인 화면 |
| 2주 | Supabase 연동 + Claude Edge Function + 캐싱 | 실제 운세 호출 동작 |
| 3주 | 굿 미니게임 (부적 태우기) + 햅틱 + 사운드 효과 | 의식 1종 완성 |
| 4주 | BGM 플레이어 + 푸시 알림 + AdMob | 광고 + 알림 동작 |
| 5주 | 가챠 기록 + 통계 + PostHog/Sentry 연동 | 분석 가능한 상태 |
| 6주 | 베타 테스트 (지인 20명) + 버그 수정 | TestFlight/내부 테스트 |
| 7주 | 안드로이드 정식 출시 | Play Store 등록 |
| 9주 | iOS 출시 | App Store 등록 |

---

## 10. 리스크 관리

### 10.1 스토어 심사 리스크
- 워딩 가이드: "픽업 시간 추천" ✅, "가챠 베팅" ❌, "도박" ❌
- 가챠 결과로 가상 보상 지급 금지
- 18세 미만에 도박 권유로 분류 안 되도록 카테고리는 "라이프스타일"

### 10.2 종교/문화 민감성
- "굿"은 판타지/코믹 톤. 실제 무속 차용 X
- 캐릭터화 (귀여운 여우, 너구리 점쟁이 등) 추천
- 종교 비방, 미신 강요로 받아들여지지 않게

### 10.3 비용 폭주
- Claude API 캐싱 필수 (§6 참고)
- Supabase 사용량 모니터링 (월간 알림 설정)
- AdMob 정책 위반 안 하도록 광고 빈도 제한

### 10.4 정확도 클레임
- 화면 하단 고정 문구: "재미로 봐주세요. 가챠는 결국 운입니다."
- 약관에 면책 조항 명시

---

## 11. 디자인 가이드 (간단)

### 11.1 컨셉 무드
- 동양 신비주의 + 모던 미니멀
- 다크 모드 기본 (밤에 가챠하는 유저 多)

### 11.2 컬러 팔레트
```
Primary:   #C8A94B (전통 골드)
Secondary: #6B2D5C (자줏빛 보라)
Background:#0F0E17 (딥 네이비)
Surface:   #1F1D2E
Text:      #F5F4F8
Accent:    #FF6B6B (경고/하락)
Lucky:     #4ECDC4 (행운)
```

### 11.3 폰트
- 한글: Pretendard
- 숫자/영문: Inter

---

## 12. Claude Code 작업 가이드라인

### 12.1 폴더 구조
```
오늘의-픽업/
├── app/                 # expo-router 화면
│   ├── (tabs)/
│   ├── onboarding/
│   └── _layout.tsx
├── components/          # 재사용 컴포넌트
│   ├── ui/             # 버튼, 카드 등 원자
│   └── domain/         # 운세카드, 굿게임 등
├── features/            # 도메인별 로직
│   ├── fortune/
│   ├── ritual/
│   └── music/
├── lib/                 # 유틸
│   ├── supabase.ts
│   ├── store.ts        # Zustand
│   └── seeded-random.ts
├── hooks/
├── constants/
└── supabase/
    └── functions/
        └── daily-fortune/
```

### 12.2 코드 컨벤션
- 함수형 컴포넌트만 사용
- TypeScript strict 모드
- 모든 화면은 expo-router 파일 기반 라우팅
- 비동기 호출은 react-query (TanStack Query) 사용
- 환경변수는 `EXPO_PUBLIC_` 접두사 (클라이언트) / Edge Function env (서버)

### 12.3 Claude Code에 작업 지시 예시
```
"기획서 §3.2의 메인 화면을 구현해줘.
시간대별 확률 그래프는 victory-native나 react-native-svg 사용,
지금은 Mock 데이터로 시간대 6개 더미 데이터 만들어서 표시해줘."
```

```
"기획서 §6에 따라 supabase/functions/daily-fortune/index.ts 작성.
캐시 로직 + 결정론적 시드 점수 계산 + Claude Haiku 호출 포함."
```

### 12.4 작업 우선순위 (1주차 기준)
1. `npx create-expo-app -t default` + NativeWind 셋업
2. expo-router 탭 레이아웃
3. 온보딩 화면 (닉네임, 생년월일)
4. 메인 화면 정적 UI (Mock 데이터)
5. Zustand 스토어 (유저 정보)

---

## 13. 성공 지표 (KPI)

| 지표 | 1개월 목표 | 3개월 목표 |
|------|----------|----------|
| 누적 다운로드 | 1,000 | 10,000 |
| DAU | 100 | 1,000 |
| D1 리텐션 | 40% | 50% |
| D7 리텐션 | 15% | 25% |
| 평균 세션 시간 | 90초 | 120초 |
| 일 광고 노출 | 200 | 3,000 |

**의사결정 기준**: D7 리텐션 < 10% 가 2개월 지속되면 피벗 또는 종료.

---

## 14. 다음 단계

1. 이 기획서 검토 및 확정
2. 디자인 시안 (Figma) — 메인 화면 1장만이라도
3. `npx create-expo-app` 시작
4. 1주차 작업 → Claude Code 활용
