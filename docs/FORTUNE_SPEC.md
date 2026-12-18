# 오늘의 운세 (Daily Fortune) 기능 기획서

> 오늘의 픽업 앱의 핵심 기능. PRD §3.2(메인 화면) + §6(점수/Claude 호출)을 하나로 묶어 단독 구현 가능하게 정리한 문서.
> 굿 미니게임, BGM, 광고, 기록은 이 문서 범위 밖. 이 기능만 먼저 완성하는 것이 목표.

---

## 1. 기능 한 줄 정의

생년월일을 기반으로 **오늘 하루를 6개 시간대로 나눠 가챠 확률 점수를 매기고**, 가장 좋은 시간과 짧은 운세 문구, 그리고 **"해라 / 애매하다 / 오늘은 쉬어라"** 판정을 보여준다.

### 핵심 원칙
1. **숫자는 코드가 정하고, 문장은 LLM이 쓴다.** 점수·시간·판정은 결정론적 계산. Claude는 그 결과를 문장으로만 풀어쓴다.
2. **같은 입력 → 항상 같은 결과.** 앱을 껐다 켜도, 하루에 열 번 봐도 숫자가 안 바뀐다.
3. **100%는 없다.** 점수 범위는 1~95.
4. **쉬는 날이 있다.** 매일 "지금 뽑아라"면 신뢰가 깨진다. 약 10%의 날은 "오늘은 쉬어라".

---

## 2. 사용자 흐름

```
앱 진입
 └─ 온보딩 완료 여부 확인 (userStore.isOnboarded)
     ├─ 아니오 → /onboarding
     └─ 예 → 메인 진입
          ├─ 오늘 운세 캐시 있음 → 즉시 표시
          └─ 없음 → 점수 계산(즉시) → 로딩 스켈레톤 → 문구 도착 → 표시
```

- 점수/그래프는 **로컬 계산이라 즉시 표시**. 문구만 서버에서 늦게 도착해도 화면이 비지 않게 한다.
- 문구 로딩 실패 시 로컬 fallback 문구로 대체 (에러 화면 X).

---

## 3. 입력 / 출력

### 3.1 입력
| 필드 | 필수 | 비고 |
|------|------|------|
| nickname | O | 문구에 이름 호출용 |
| birthdate | O | `YYYY-MM-DD` |
| birthtime | X | `HH:mm`. 있으면 시드에 포함, 없으면 빈 문자열 |
| now | - | 기기 시각 → Asia/Seoul 기준으로 변환 |

### 3.2 출력 (`Fortune`)
```ts
type Verdict = 'GO' | 'SOSO' | 'SKIP';

interface TimeSlot {
  id: 'S1' | 'S2' | 'S3' | 'S4' | 'S5' | 'S6';
  label: string;        // "06-10"
  startHour: number;    // 6
  endHour: number;      // 10 (22-02는 2, 02-06은 6)
  score: number;        // 1~95 정수
}

interface Fortune {
  fortuneDate: string;      // 운세 기준일 YYYY-MM-DD (§4.1 참고)
  slots: TimeSlot[];        // 길이 6, 고정 순서
  bestSlotId: TimeSlot['id'];
  bestTime: string;         // "14:30"
  bestScore: number;        // 1~95
  verdict: Verdict;
  text: string;             // 운세 문구 (≤80자)
  tip: string | null;       // 한 줄 팁 (≤30자)
  source: 'llm' | 'fallback';
}
```

---

## 4. 점수 계산 로직 (결정론적)

### 4.1 운세 기준일 (중요)
가챠 유저는 새벽에 뽑는 경우가 많으므로 **운세 하루는 06:00 ~ 다음날 06:00 (KST)** 로 정의한다.

```ts
// 06시 이전이면 전날 운세로 취급
function getFortuneDate(now: Date): string {
  const kst = toKST(now);
  kst.setHours(kst.getHours() - 6);
  return formatYMD(kst);
}
```
- 새벽 3시에 앱을 열면 "어제 날짜" 운세가 나오는 게 정상이다.
- 캐시 키, 푸시 재예약, 자정 갱신 로직 모두 이 함수를 쓴다. `new Date()`의 날짜를 직접 쓰지 않는다.

### 4.2 시드
```
seed = hash(birthdate + "|" + (birthtime ?? "") + "|" + fortuneDate)
```
- 해시: cyrb53 또는 xmur3, PRNG: mulberry32
- 닉네임은 시드에 넣지 않는다 (이름 바꿔도 점수가 바뀌면 안 됨)
- 같은 생년월일 유저는 같은 날 같은 점수가 나온다. 의도된 동작이며, "친구랑 비교하기" 같은 공유 요소로 활용 가능.

### 4.3 슬롯 6개
| id | 구간 | 비고 |
|----|------|------|
| S1 | 06-10 | |
| S2 | 10-14 | |
| S3 | 14-18 | |
| S4 | 18-22 | |
| S5 | 22-02 | 자정을 넘김 |
| S6 | 02-06 | 운세 기준일에 포함되는 새벽 |

### 4.4 점수 생성
"쉬는 날"이 자연스럽게 생기도록 **그날의 기본 컨디션(dayBase)** 을 먼저 뽑고, 슬롯마다 편차를 준다.

```ts
const rng = mulberry32(seed);

const dayBase = 25 + rng() * 55;            // 25 ~ 80

const slots = SLOT_DEFS.map(def => {
  const jitter = (rng() - 0.5) * 40;         // -20 ~ +20
  const score = clamp(Math.round(dayBase + jitter), 1, 95);
  return { ...def, score };
});
```

> 이렇게 하면 slot 점수를 독립 균등분포로 뽑을 때(6개 중 최대값이 거의 항상 높아서 SKIP이 안 나옴) 생기는 문제를 피한다.
> **반드시 시뮬레이션으로 검증할 것** (§9 테스트 참고). 목표 분포는 아래 4.6.

### 4.5 최고 시간 / 판정
```ts
const best = maxBy(slots, s => s.score);       // 동점이면 앞 슬롯 우선

// 구간 내 구체적 시각: 30분 단위, 구간 양 끝 30분은 제외
const steps = (slotLengthHours * 2) - 2;       // 4시간 슬롯이면 6개 후보
const offset = 1 + Math.floor(rng() * steps);  // 30분 * offset
bestTime = addMinutes(best.start, offset * 30); // 예: 14:30

verdict =
  best.score >= 70 ? 'GO' :
  best.score >= 45 ? 'SOSO' : 'SKIP';
```

### 4.6 목표 분포 (튜닝 기준)
| 판정 | 목표 비율 |
|------|----------|
| GO (최고점 ≥ 70) | 약 40~50% |
| SOSO (45~69) | 약 40~45% |
| SKIP (< 45) | 약 8~12% |

수치가 어긋나면 `dayBase` 범위와 `jitter` 폭, 판정 임계값을 조정한다.
**RNG 호출 순서를 바꾸면 모든 유저의 과거/미래 결과가 바뀐다.** 출시 후에는 로직 변경 시 반드시 `ALGORITHM_VERSION` 상수를 두고 버전 관리한다.

---

## 5. 운세 문구 생성 (Claude)

### 5.1 역할 제한
- 입력으로 **확정된 숫자와 판정**을 받아 문장만 쓴다.
- 새로운 숫자(시간, %)를 문구에 만들어내지 못하게 한다.

### 5.2 프롬프트
```
[system]
당신은 가챠 게이머에게 오늘의 운세를 알려주는 친근하고 장난기 있는 점쟁이입니다.
규칙:
- 한국어, 반말 금지, 존댓말 사용 (해요체)
- fortune_text는 80자 이내, tip은 30자 이내
- 아래 제공된 숫자와 시간 외의 숫자는 절대 언급하지 않는다
- 판정이 SKIP이면 "뽑지 말고 쉬어가라"는 분위기로, GO면 기대감 있게
- 가챠 결과를 보장하거나 확정하는 표현 금지 ("무조건", "반드시", "100%")
- 도박을 권유하는 표현 금지. 가볍고 재미있는 톤 유지
- 출력은 JSON만. 다른 텍스트 금지

[user]
닉네임: {nickname}
판정: {verdict}
최고 시간: {bestTime} (점수 {bestScore})
가장 낮은 시간대: {worstLabel} (점수 {worstScore})

출력 형식:
{"fortune_text": "...", "tip": "..."}
```

### 5.3 모델 / 파라미터
- 모델: `claude-haiku-4-5`
- `max_tokens`: 200
- `temperature`: 0.9 (문구 다양성. 숫자는 코드가 정하므로 문제 없음)

### 5.4 응답 검증 (서버에서)
아래 중 하나라도 걸리면 **fallback 문구**로 대체한다.
- JSON 파싱 실패
- `fortune_text` 길이 > 100자 (여유 포함)
- 금지어 포함: `무조건`, `100%`, `반드시`, `확정`
- 제공하지 않은 숫자 패턴이 포함됨

### 5.5 Fallback 문구
앱 내 상수로 verdict별 10개 이상 준비. 시드 기반으로 하나 선택해 같은 날 같은 문구가 나오게 한다.
```ts
const FALLBACK = {
  GO:   ['오늘은 왠지 느낌이 좋은 날이에요.', ...],
  SOSO: ['나쁘지 않지만 큰 기대는 접어두세요.', ...],
  SKIP: ['오늘은 천장 생각 말고 쉬어가요.', ...],
};
```

---

## 6. 데이터 / 캐시

### 6.1 서버 (Supabase)
`daily_fortunes` 테이블 (PRD §5 그대로 사용, 컬럼 보강):
```sql
alter table daily_fortunes
  add column verdict text not null default 'SOSO',
  add column tip text,
  add column source text not null default 'llm',
  add column algorithm_version int not null default 1;
```
- PK `(user_id, date)` 이므로 **같은 유저·같은 운세 기준일에는 Claude를 1번만 호출**한다.
- `date` 컬럼에는 `fortuneDate`(§4.1)를 저장한다.

### 6.2 클라이언트
- TanStack Query 키: `['fortune', fortuneDate]`
- staleTime: 운세 기준일이 바뀌는 다음 06:00까지
- 로컬 점수는 매번 재계산해도 동일하므로 저장하지 않아도 되지만, 문구는 AsyncStorage에도 캐시해서 **오프라인에서도 오늘 화면이 뜨게** 한다.

---

## 7. API 명세

### `POST /functions/v1/daily-fortune`
**Request**
```json
{
  "user_id": "uuid",
  "nickname": "이삭",
  "birthdate": "1995-03-14",
  "birthtime": null,
  "client_fortune_date": "2026-10-26"
}
```
**Response 200**
```json
{
  "fortune_date": "2026-10-26",
  "slots": [{ "id": "S1", "label": "06-10", "score": 42 }, "..."],
  "best_slot_id": "S3",
  "best_time": "14:30",
  "best_score": 78,
  "verdict": "GO",
  "text": "…",
  "tip": "…",
  "source": "llm",
  "algorithm_version": 1
}
```
**서버 로직**
1. `fortune_date`는 서버가 직접 계산 (클라이언트 값은 참고용, 불일치하면 서버 값 우선)
2. 캐시 조회 → 있으면 반환
3. 점수 계산 (클라이언트와 **동일한 코드**를 쓰도록 `shared/` 로 분리하거나 값을 서버 기준으로 통일)
4. Claude 호출 → 검증 → 실패 시 fallback
5. DB 저장 후 반환

> **중요**: 점수 계산 로직이 클라이언트와 서버에 둘 다 있으면 언젠가 어긋난다.
> 권장: **서버가 점수까지 계산해서 내려주고, 클라이언트는 표시만** 한다. 대신 오프라인 대비로 클라이언트에도 같은 함수를 두되, 서버 응답이 있으면 서버 값을 우선한다.

**에러**
| 상황 | 처리 |
|------|------|
| Claude 타임아웃(8초) / 5xx | fallback 문구로 200 반환 (`source: "fallback"`) |
| user_id 없음 | 400 |
| DB 저장 실패 | 결과는 반환하고 로그만 남김 |

---

## 8. 화면 명세 (메인 상단 영역)

### 8.1 상태별 UI
| 상태 | 표시 |
|------|------|
| 로딩 (점수 계산 전) | 카드/그래프 스켈레톤 |
| 점수 있음, 문구 대기 | 점수·그래프 표시 + 문구 영역만 스켈레톤 |
| 완료 (GO) | 골드 강조 카드, 최고 시간 + %, 카운트다운 |
| 완료 (SOSO) | 카드 톤 다운 (골드 약하게), 카운트다운 표시 |
| 완료 (SKIP) | 카드 대신 "오늘은 쉬어가요" 메시지, 카운트다운 없음, 그래프는 회색 톤으로 표시 |
| 에러 | 로컬 계산 결과 + fallback 문구 (재시도 버튼은 작게) |

### 8.2 카운트다운 규칙
- 현재 시각 < bestTime → "최적 시간까지 X시간 Y분"
- 현재 시각 ≥ bestTime 이고 구간 안 → "지금이 최적 시간대예요"
- 구간 종료 후 → "오늘의 최적 시간이 지났어요" + 다음으로 높은 슬롯 안내
- 1분마다 갱신 (`setInterval`, 앱이 백그라운드로 가면 정지, 복귀 시 즉시 재계산)
- 자정 넘어가는 슬롯(S5)은 날짜 계산에 주의 (§9 테스트 케이스)

### 8.3 SKIP 일 때 문구 톤
"뽑지 마세요"를 강요하지 않는다. "오늘은 쉬어가는 날" 정도의 가벼운 톤. 면책 문구는 항상 하단에 고정:
> 재미로 봐주세요. 가챠는 결국 운입니다.

---

## 9. 테스트

### 9.1 단위 테스트 (jest)
| # | 케이스 | 기대 |
|---|--------|------|
| 1 | 같은 (birthdate, birthtime, date) 두 번 호출 | 결과 완전히 동일 |
| 2 | birthdate만 다름 | 결과 다름 (대부분) |
| 3 | 모든 슬롯 점수 | 1 ≤ score ≤ 95 |
| 4 | 슬롯 개수/순서 | 6개, S1~S6 고정 |
| 5 | bestTime | best 슬롯 구간 안에 있고, 구간 경계(양 끝 30분)가 아님 |
| 6 | 판정 경계 | best 69 → SOSO, 70 → GO, 44 → SKIP, 45 → SOSO |
| 7 | `getFortuneDate` | 2026-10-26 05:59 KST → "2026-10-25", 06:00 → "2026-10-26" |
| 8 | 시간대 | 기기 시간대가 UTC여도 KST 기준으로 계산 |
| 9 | **분포 시뮬레이션** | 랜덤 생년월일 10,000개로 verdict 비율이 §4.6 목표 범위 안 |

### 9.2 수동 확인
- 앱 껐다 켜도 같은 점수
- 비행기 모드에서 앱 열어도 오늘 화면이 뜸 (캐시)
- 날짜 변경(기기 시간 조작) 시 다음 날 점수로 갱신
- 새벽 3시 시뮬레이션 시 전날 운세가 유지되는지

### 9.3 비용 확인
- 같은 유저가 하루 10번 열어도 Anthropic 콘솔 호출이 1회인지 확인

---

## 10. 구현 순서 (Claude Code용, 1기능 = 1세션 권장)

| 순서 | 작업 | 산출물 |
|------|------|--------|
| 1 | 시드/PRNG 유틸 + `getFortuneDate` | `lib/fortune/seededRandom.ts`, `fortuneDate.ts` + 테스트 |
| 2 | `calculateFortune` (슬롯, best, verdict) | `lib/fortune/calculateFortune.ts` + 분포 시뮬레이션 테스트 |
| 3 | fallback 문구 상수 | `constants/fallbackFortune.ts` |
| 4 | 메인 화면 UI (Mock → 계산 결과로 교체) | verdict별 3가지 상태 UI |
| 5 | 카운트다운 훅 | `hooks/useCountdown.ts` |
| 6 | Edge Function + 프롬프트 + 검증 | `supabase/functions/daily-fortune/` |
| 7 | `useFortune()` 훅 + 캐시 + 오프라인 | `lib/api/fortune.ts` |

> 1~5번은 Supabase 없이도 끝낼 수 있다. **6번 전까지는 앱이 완전히 동작해야 한다.**

### Claude Code 첫 프롬프트 예시
```
이 문서(오늘의-운세-기획서.md)의 §4를 구현해줘.
먼저 코드 쓰지 말고 만들 파일 목록과 함수 시그니처만 5줄 이내로 알려줘.
OK 하면 구현하고, §9.1의 테스트 1~9번까지 jest로 같이 작성해줘.
특히 9번(분포 시뮬레이션) 결과를 출력해서 목표 비율과 비교할 수 있게 해줘.
```

---

## 11. 결정이 필요한 항목

| 항목 | 기본안 | 바꿀 수 있는 이유 |
|------|--------|-------------------|
| 하루 경계 | 06:00 | 사용자 패턴이 새벽형이 아니라면 00:00 |
| SKIP 비율 | 약 10% | 너무 높으면 이탈, 너무 낮으면 신뢰 하락 |
| 같은 생일 = 같은 결과 | 허용 | 개인화 느낌을 원하면 시드에 deviceId 추가 (공유/비교 기능은 포기) |
| 출생시간 | 선택 입력 | 입력 허들을 줄이려면 아예 제거해도 됨 |
| 점수 계산 위치 | 서버 우선 | 오프라인 우선이면 클라이언트 우선 |

---

## 12. 범위 밖 (이 문서에서 다루지 않음)
굿 미니게임 부스트 반영, BGM, 가챠 기록/적중률, 푸시 알림 예약, 광고, 분석 이벤트.
이들은 이 기능이 완성된 뒤 PRD 해당 섹션을 따라 별도로 진행한다.
