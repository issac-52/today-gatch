export type Element = '목' | '화' | '토' | '금' | '수'

export const STEMS = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'] as const
export const STEMS_HANJA = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const
export const STEM_ELEMENTS: Element[] = ['목', '목', '화', '화', '토', '토', '금', '금', '수', '수']

export const BRANCHES = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'] as const
export const BRANCHES_HANJA = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const
export const BRANCH_ELEMENTS: Element[] = ['수', '토', '목', '목', '토', '화', '화', '토', '금', '금', '토', '수']
export const BRANCH_ANIMALS = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'] as const

export const ELEMENTS: Element[] = ['목', '화', '토', '금', '수']
export const ELEMENT_HANJA: Record<Element, string> = { 목: '木', 화: '火', 토: '土', 금: '金', 수: '水' }

/**
 * 월 경계(절입일) 근사값 — 양력 [월, 일]. 실제 절입은 해마다 ±1일 차이가 난다.
 * index 0 = 인월(寅, 입춘) … 11 = 축월(丑, 소한)
 */
export const MONTH_STARTS: ReadonlyArray<readonly [number, number]> = [
  [2, 4], // 인 입춘
  [3, 6], // 묘 경칩
  [4, 5], // 진 청명
  [5, 6], // 사 입하
  [6, 6], // 오 망종
  [7, 7], // 미 소서
  [8, 8], // 신 입추
  [9, 8], // 유 백로
  [10, 8], // 술 한로
  [11, 7], // 해 입동
  [12, 7], // 자 대설
  [1, 6], // 축 소한
]
