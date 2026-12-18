/** API 실패/로컬 개발 시 보여줄 로컬 풀이 */
import type { Fortune } from '../lib/fortune'
import type { Element, Saju } from '../lib/saju'
import type { DailyReading, SajuReading } from './reading'

const ELEMENT_TRAITS: Record<Element, { title: string; personality: string; gacha: string; color: string; item: string }> = {
  목: {
    title: '새싹 성장형 용사',
    personality: '나무처럼 위로 쭉쭉 뻗어가는 성장형이에요. 새 콘텐츠가 나오면 제일 먼저 달려가는 개척자 기질!',
    gacha: '신캐 출시 첫날 바로 지르는 얼리어답터형',
    color: '초록',
    item: '화분',
  },
  화: {
    title: '불꽃의 돌격대장',
    personality: '불처럼 뜨겁고 화끈해요. 분위기를 띄우는 파티의 중심이지만 가끔은 너무 빨리 타오르기도 해요.',
    gacha: '필이 오면 10연차 연타! 기세로 밀어붙이는 직감형',
    color: '빨강',
    item: '캔들',
  },
  토: {
    title: '든든한 성벽 수호자',
    personality: '흙처럼 묵직하고 믿음직해요. 한 번 정한 건 끝까지 가는 끈기의 아이콘이에요.',
    gacha: '천장까지 묵묵히 모으는 저축형 버티기 장인',
    color: '노랑',
    item: '돌멩이 부적',
  },
  금: {
    title: '예리한 검의 기사',
    personality: '쇠처럼 단단하고 깔끔해요. 계획과 원칙이 분명해서 정리정돈의 달인이에요.',
    gacha: '확률표와 픽업 일정을 분석하는 전략형',
    color: '흰색',
    item: '은반지',
  },
  수: {
    title: '물결의 현자',
    personality: '물처럼 유연하고 지혜로워요. 흐름을 읽는 눈이 좋아서 타이밍을 잘 잡아요.',
    gacha: '흐름 보다가 최적의 순간에 한 번 지르는 타이밍형',
    color: '파랑',
    item: '유리구슬',
  },
}

export function ELEMENT_FALLBACK(saju: Saju, nickname: string): SajuReading {
  const t = ELEMENT_TRAITS[saju.dayMaster.element]
  return {
    title: t.title,
    summary: `${nickname}님은 ${saju.dayMaster.element}의 기운을 타고난 ${saju.animal}띠예요.`,
    personality: t.personality,
    strength: `${saju.strongest}의 기운이 넉넉해서 그 기운이 주는 힘을 잘 쓰는 편이에요.`,
    caution: `${saju.weakest}의 기운이 적은 편이라, 그 부분은 주변의 도움을 받으면 좋아요.`,
    gachaStyle: t.gacha,
    luckyColor: t.color,
    luckyItem: t.item,
  }
}

const LUCK_LINES = {
  money: ['지갑은 오늘 쉬게 해줘요.', '작은 지출만 조심하면 괜찮아요.', '평범한 금전 흐름이에요.', '의외의 보너스 기운이 있어요.', '재물 기운이 반짝반짝해요!'],
  love: ['오늘은 혼자만의 시간이 좋아요.', '말 한마디를 조심하면 좋아요.', '잔잔하고 편안한 하루예요.', '반가운 연락이 올지도 몰라요.', '호감도 게이지가 쭉쭉 올라요!'],
  work: ['무리하지 말고 쉬어가요.', '실수 체크를 한 번 더 해요.', '무난하게 흘러가는 하루예요.', '집중력이 좋은 날이에요.', '퀘스트 클리어 각이에요!'],
}

export function DAILY_FALLBACK(f: Fortune): DailyReading {
  const headline = f.verdict === 'GO' ? '오늘은 운이 반짝이는 날' : f.verdict === 'SOSO' ? '잔잔하게 흘러가는 날' : '오늘은 쉬어가는 날'
  return {
    headline,
    fortune: f.text,
    money: LUCK_LINES.money[f.luck.money - 1],
    love: LUCK_LINES.love[f.luck.love - 1],
    work: LUCK_LINES.work[f.luck.work - 1],
    gacha:
      f.verdict === 'SKIP'
        ? '오늘은 뽑기보다 재화를 모아두는 게 좋아요.'
        : `뽑는다면 ${f.bestTime} 즈음을 노려보세요.`,
    tip: f.tip,
  }
}
