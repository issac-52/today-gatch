/**
 * GET /api/daily?b=YYYY-MM-DD&t=HH:mm&n=닉네임&d=YYYY-MM-DD
 * 점수·별점·판정·시간은 서버가 calculateFortune으로 다시 계산하고, Claude는 문장만 쓴다.
 * 같은 URL은 CDN이 2일 캐시 → 같은 사람·같은 날은 Claude 1회 호출.
 */
import { calculateFortune, getFortuneDate, LUCK_LABELS } from '../src/lib/fortune/index.js'
import { calculateSaju, getDayPillar } from '../src/lib/saju/index.js'
import {
  callClaudeJson,
  cleanText,
  handleError,
  isAllowedCaller,
  json,
  readProfileParams,
  ReadingError,
  YMD,
} from './_shared.js'

const SYSTEM = `당신은 도트 게임 속 장난기 많은 점쟁이 NPC "꼬마 도사"입니다.
가챠 게임을 즐기는 사람에게 오늘 하루 운세를 재미있게 알려줍니다.
규칙:
- 한국어 해요체. 가볍고 재미있게, 게임 비유 환영.
- 별점·점수·판정·시간은 주어진 값만 쓰고 새 숫자를 만들지 않기.
- 판정이 SKIP이면 오늘은 뽑지 말고 쉬어가자는 분위기, GO면 기대감 있게.
- "무조건", "반드시", "100%", "확정" 금지. 결과 보장 금지. 도박 권유 금지.
- 건강·사고 등 불안을 주는 예언 금지.
- 출력은 JSON 객체 하나만.`

function shiftDate(ymd: string, days: number) {
  const [y, m, d] = ymd.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10)
}

export async function GET(req: Request) {
  try {
    if (!isAllowedCaller(req)) return json({ error: 'forbidden' }, { status: 403 })
    const url = new URL(req.url)
    const { birthdate, birthtime, nickname } = readProfileParams(url)
    const fortuneDate = url.searchParams.get('d') ?? ''
    const today = getFortuneDate()
    if (!YMD.test(fortuneDate) || ![shiftDate(today, -1), today, shiftDate(today, 1)].includes(fortuneDate)) {
      throw new ReadingError('bad_date', 400)
    }

    const f = calculateFortune({ birthdate, birthtime, fortuneDate })
    const saju = calculateSaju(birthdate, birthtime)
    const iljin = getDayPillar(fortuneDate)
    const stars = (Object.keys(LUCK_LABELS) as Array<keyof typeof LUCK_LABELS>)
      .map((k) => `${LUCK_LABELS[k]} ${f.luck[k]}/5`)
      .join(', ')

    const user = `닉네임: ${nickname}
일간(나): ${saju.dayMaster.stem} (${saju.dayMaster.element}), ${saju.animal}띠
오늘(${fortuneDate})의 일진: ${iljin.name}(${iljin.hanja})
오늘 가챠 판정: ${f.verdict}
가챠 최적 시간: ${f.bestTime}${f.bestMinutes >= 24 * 60 ? ' (다음날 새벽)' : ''} (점수 ${f.bestScore}%)
별점: ${stars}

아래 형식으로 출력:
{
  "headline": "오늘을 한마디로 (20자 이내)",
  "fortune": "오늘의 총평, 일진과 내 일간의 관계를 가볍게 엮어서 (100자 이내)",
  "money": "금전운 한 줄 (45자 이내)",
  "love": "애정운 한 줄 (45자 이내)",
  "work": "일·공부운 한 줄 (45자 이내)",
  "gacha": "오늘의 가챠 조언, 최적 시간 언급 가능 (70자 이내)",
  "tip": "행운 행동 한 가지 (25자 이내)"
}`

    const raw = await callClaudeJson(SYSTEM, user, 800)
    const limits = { headline: 20, fortune: 100, money: 45, love: 45, work: 45, gacha: 70, tip: 25 }
    const reading: Record<string, string> = {}
    for (const [k, max] of Object.entries(limits)) {
      const v = cleanText(raw[k], max)
      if (!v) return json({ error: 'invalid_output', field: k }, { status: 502 })
      reading[k] = v
    }

    return json({ source: 'llm', fortuneDate, reading }, { cacheSeconds: 60 * 60 * 48 })
  } catch (e) {
    return handleError(e)
  }
}
