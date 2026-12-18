/**
 * GET /api/saju?b=YYYY-MM-DD&t=HH:mm&n=닉네임
 * 사주 글자는 서버가 직접 계산하고, Claude는 풀이 문장만 쓴다.
 * 같은 URL은 Vercel CDN이 30일 캐시 → 같은 사람은 Claude를 한 번만 호출.
 */
import { calculateSaju, ELEMENTS } from '../src/lib/saju/index.js'
import { callClaudeJson, cleanText, handleError, isAllowedCaller, json, readProfileParams } from './_shared.js'

const SYSTEM = `당신은 MZ 감성의 장난기 많은 도트 게임 속 점쟁이 NPC "소녀 무당"입니다.
주어진 사주팔자 정보를 바탕으로 재미있고 다정하게 풀이합니다.
규칙:
- 한국어 해요체. 너무 진지하거나 무섭게 말하지 않기. 게임 비유 환영.
- 건강·수명·사고·죽음·이별 등 불안을 주는 단정적 예언 금지.
- "무조건", "반드시", "100%", "확정" 금지. 도박 권유 금지.
- 사주 글자와 오행 개수는 주어진 값만 사용하고 새로 계산하지 않기.
- 출력은 JSON 객체 하나만. 다른 텍스트 금지.`

export async function GET(req: Request) {
  try {
    if (!isAllowedCaller(req)) return json({ error: 'forbidden' }, { status: 403 })
    const { birthdate, birthtime, nickname } = readProfileParams(new URL(req.url))
    const s = calculateSaju(birthdate, birthtime)

    const pillars = [
      `년주 ${s.year.name}(${s.year.hanja})`,
      `월주 ${s.month.name}(${s.month.hanja})`,
      `일주 ${s.day.name}(${s.day.hanja})`,
      s.hour ? `시주 ${s.hour.name}(${s.hour.hanja})` : '시주 모름',
    ].join(', ')
    const elements = ELEMENTS.map((e) => `${e} ${s.elementCounts[e]}`).join(', ')

    const user = `닉네임: ${nickname}
사주: ${pillars}
일간(나): ${s.dayMaster.stem} (${s.dayMaster.element})
띠: ${s.animal}띠
오행 개수: ${elements} (가장 강함: ${s.strongest}, 가장 약함: ${s.weakest})

아래 형식으로 출력:
{
  "title": "이 사람을 게임 칭호처럼 표현 (12자 이내, 예: 불꽃의 탐험가)",
  "summary": "사주 한 줄 요약 (60자 이내)",
  "personality": "성격과 기질 (120자 이내)",
  "strength": "타고난 강점 (70자 이내)",
  "caution": "조심하면 좋은 점, 부드럽게 (70자 이내)",
  "gachaStyle": "이 사주의 가챠 성향을 재미있게 (80자 이내, 예: 천장까지 버티는 인내형)",
  "luckyColor": "행운의 색 (6자 이내)",
  "luckyItem": "행운의 아이템 (10자 이내)"
}`

    const raw = await callClaudeJson(SYSTEM, user, 900)
    const limits = { title: 12, summary: 60, personality: 120, strength: 70, caution: 70, gachaStyle: 80, luckyColor: 6, luckyItem: 10 }
    const reading: Record<string, string> = {}
    for (const [k, max] of Object.entries(limits)) {
      const v = cleanText(raw[k], max)
      if (!v) return json({ error: 'invalid_output', field: k }, { status: 502 })
      reading[k] = v
    }

    return json({ source: 'llm', reading }, { cacheSeconds: 60 * 60 * 24 * 30 })
  } catch (e) {
    return handleError(e)
  }
}
