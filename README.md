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

- 온보딩: 닉네임 → 생년월일(필수) + 태어난 시간(선택), localStorage에 저장
- 오늘의 운세: 6개 시간대 점수, 최적 시간, GO / SOSO / SKIP 판정, 카운트다운
- 운세 하루는 KST 06:00 기준으로 바뀜
- 문구는 로컬 문구에서 결정론적으로 선택 (LLM 연동 전)

## 로드맵

1. ✅ 오늘의 운세 (로컬 계산)
2. ⬜ Claude API로 운세 문구 생성 (Vercel Function + 캐시)
3. ⬜ 굿 미니게임
4. ⬜ 행운의 BGM
5. ⬜ 가챠 기록 / 적중률
6. ⬜ Expo 모바일 앱 (`src/lib/fortune` 재사용)

자세한 기획은 `docs/` 참고.
