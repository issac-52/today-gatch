# 오늘의 뽑기 (today-gatch)

가챠 게이머를 위한 오늘의 뽑기 운. 생년월일만 넣으면 오늘 몇 시에 뽑으면 좋을지, 오늘은 쉬어야 할지 알려줘요.

> 재미로 봐주세요. 가챠는 결국 운입니다.

## 실행

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # 로직 테스트 + 판정 분포 시뮬레이션
npm run build
```

## 현재 구현 (1단계: 웹)

- **오늘의 운**: 가챠 기계로 하루 한 번 운세 캡슐 뽑기 → SSR(대길)/SR(중길)/R(휴식) 카드, 픽업 타임·확률, 총운·금전·애정·일 별점, 시간대 그래프
- **사주팔자**: 년·월·일·시주 8글자와 오행 스탯, Claude가 쓴 칭호·성격·강점·가챠 성향·행운 아이템
- **굿 하기**: 화면을 연타해 신명 게이지를 채우면 꼬마 무당(Pixellab 도트)이 신장대를 흔들며 굿 → 오늘 최고 확률 +5~10% (하루 1회, 기분용)
- 도트 게임풍 UI (갈무리 폰트), WebAudio 효과음·진동
- 운세 하루는 KST 06:00 기준으로 바뀜

## Claude 연동 설정

Vercel 프로젝트 → Settings → Environment Variables 에 추가 후 재배포:

| 이름 | 값 |
|------|----|
| `ANTHROPIC_API_KEY` | Anthropic 콘솔에서 발급한 키 (필수) |
| `ANTHROPIC_MODEL` | 선택. 기본 `claude-haiku-4-5` |

키가 없거나 호출이 실패하면 앱은 로컬 풀이로 자동 대체돼요.
로컬 `npm run dev`에서는 `/api`가 없어서 항상 로컬 풀이가 나와요 (`vercel dev`로 실행하면 API까지 동작).

## 로드맵

1. ✅ 오늘의 운세 (로컬 계산)
2. ✅ Claude API로 사주·운세 풀이 (Vercel Function + CDN 캐시)
3. ✅ 굿 미니게임 (Pixellab 무당)
4. ⬜ 행운의 BGM
5. ⬜ 가챠 기록 / 적중률
6. ⬜ Expo 모바일 앱 (`src/lib/fortune` 재사용)

자세한 기획은 `docs/` 참고.
