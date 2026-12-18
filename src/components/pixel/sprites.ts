/**
 * 코드로 그린 도트 스프라이트.
 * 각 행은 문자열, 문자 하나 = 픽셀 하나, '.' = 투명.
 * 좌우 대칭 부분은 왼쪽 절반만 적고 mirror()로 펼친다.
 */

export type Palette = Record<string, string>
export interface SpriteData {
  width: number
  height: number
  rows: string[]
  palette: Palette
}

const mirror = (half: string[]) => half.map((r) => r + [...r].reverse().join(''))

function place(base: string[], overlay: Array<[x: number, y: number, ch: string]>): string[] {
  const grid = base.map((r) => [...r])
  for (const [x, y, ch] of overlay) {
    if (grid[y] && x >= 0 && x < grid[y].length) grid[y][x] = ch
  }
  return grid.map((r) => r.join(''))
}

function pad(rows: string[], width: number, height: number, offX: number, offY: number): string[] {
  const out: string[] = []
  for (let y = 0; y < height; y++) {
    const src = rows[y - offY]
    if (!src) {
      out.push('.'.repeat(width))
      continue
    }
    out.push(('.'.repeat(offX) + src).padEnd(width, '.').slice(0, width))
  }
  return out
}

function line(x0: number, y0: number, x1: number, y1: number, ch: string): Array<[number, number, string]> {
  const pts: Array<[number, number, string]> = []
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))
  for (let i = 0; i <= steps; i++) {
    pts.push([Math.round(x0 + ((x1 - x0) * i) / steps), Math.round(y0 + ((y1 - y0) * i) / steps), ch])
  }
  return pts
}

/* ───────────── 가챠 기계 ───────────── */

const MACHINE_PALETTE: Palette = {
  K: '#140b1f',
  G: '#bfe3ff',
  g: '#8cc8f0',
  W: '#ffffff',
  R: '#ff4d6d',
  r: '#b8304a',
  Y: '#ffcf4a',
  P: '#ff8fd1',
  B: '#5ab8ff',
  L: '#4ee6c8',
  D: '#2a1640',
  S: '#c9bfe0',
}

export const GACHA_MACHINE: SpriteData = {
  width: 24,
  height: 26,
  palette: MACHINE_PALETTE,
  rows: place(
    mirror([
      '.....KKKKKKK',
      '...KKGGGGGGG',
      '..KGWWGGGGGG',
      '.KGWGGPPGGGG',
      '.KGWGPPPPGYY',
      'KGGGGPPPGYYY',
      'KGBBGGGGGYYY',
      'KBBBBGLLGGGG',
      'KBBBBLLLLGPP',
      'KGBBGLLLLPPP',
      'KGGGGGLLGPPP',
      '.KgGYYGGGBBG',
      '.KggYYYGBBBB',
      '..KKKKKKKKKK',
      '..KSSSSSSSSS',
      '..KRRRRRRRRR',
      '..KRWRRRRRRR',
      '..KRRRRKKKKK',
      '..KRRRKYYYYY',
      '..KRRRRKKKKK',
      '..KRRRRRRRRR',
      '..KRRRRKKDDD',
      '..KRRRRKDDDD',
      '..KrrrrrrrrR',
      '..KKKKKKKKKK',
      '...KKK......',
    ]),
    [],
  ),
}

/* ───────────── 캡슐 ───────────── */

export function capsule(top: string): SpriteData {
  return {
    width: 12,
    height: 12,
    palette: { K: '#140b1f', T: top, t: '#00000033', W: '#ffffff', w: '#e8e2f4', s: '#c9bfe0' },
    rows: mirror([
      '...KKK',
      '.KKTTT',
      '.KTWTT',
      'KTWTTT',
      'KTTTTT',
      'KKKKKK',
      'KwwwWW',
      'Kwwwww',
      'Kswwww',
      '.Kssww',
      '.KKsss',
      '...KKK',
    ]),
  }
}

/* ───────────── 무당 (2프레임) ───────────── */

const MUDANG_PALETTE: Palette = {
  K: '#1a1220',
  H: '#2b2233',
  S: '#ffd8b5',
  s: '#f0b894',
  P: '#ff8fa3',
  E: '#1a1220',
  R: '#e0394b',
  r: '#a3233a',
  B: '#3b6be0',
  b: '#24458f',
  Y: '#ffcf4a',
  W: '#ffffff',
  w: '#d9d6ea',
  T: '#8b5a2b',
  G: '#4ee6c8',
}

// 24폭 몸통 (왼쪽 절반 12칸)
const MUDANG_BODY = mirror([
  '.......KKKKK',
  '......KRRRRR',
  '......KRYYYY',
  '..KKKKKKKKKK',
  '...KHHHHHHHH',
  '..KHHSSSSSSS',
  '..KHSSSSSSSS',
  '..KSSSEESSSS',
  '..KSSSEWSSSS',
  '..KSPPSSSSSS',
  '..KSSSSSSSSK',
  '...KSSSSSSSS',
  '....KKKKKKKK',
  '....KRRRRRRW',
  '...KBBRRRRRW',
  '..KBBBRRRRRR',
  '..KSSBRRRYYY',
  '...KKBRRRRRR',
  '....KRRRRRRR',
  '....KRRrRRRR',
  '...KRRRrRRRR',
  '...KRRRRRRRR',
  '...KKKKKKKKK',
  '......KHHK..',
  '......KKKK..',
])

const W_ = 32
const H_ = 32
const OX = 2
const OY = 6

const body = pad(MUDANG_BODY, W_, H_, OX, OY)

// 신장대를 쥔 오른손 (몸 바깥쪽으로 팔을 뻗은 위치)
const HAND_X = OX + 23
const HAND_Y = OY + 16
const hand: Array<[number, number, string]> = [
  [HAND_X - 2, HAND_Y, 'B'],
  [HAND_X - 1, HAND_Y, 'S'],
  [HAND_X + 1, HAND_Y, 'S'],
  [HAND_X, HAND_Y + 1, 'K'],
]

/** 프레임 A: 신장대를 위로 곧게, 종이술이 아래로 늘어짐 */
const frameA = place(body, [
  ...line(HAND_X, HAND_Y, HAND_X, 2, 'T'),
  [HAND_X, 1, 'K'],
  // 흰 종이를 겹겹이 단 종이술
  ...line(HAND_X - 1, 2, HAND_X - 3, 8, 'W'),
  ...line(HAND_X - 1, 3, HAND_X - 2, 9, 'w'),
  ...line(HAND_X + 1, 2, HAND_X + 3, 9, 'W'),
  ...line(HAND_X + 1, 3, HAND_X + 2, 10, 'w'),
  ...line(HAND_X + 2, 2, HAND_X + 5, 7, 'W'),
  ...line(HAND_X - 2, 2, HAND_X - 4, 6, 'w'),
  [HAND_X, 2, 'Y'],
  ...hand,
])

/** 프레임 B: 신장대를 오른쪽으로 휙 — 종이술이 펄럭 */
const tipX = HAND_X + 5
const tipY = 5
const frameB = place(body, [
  ...line(HAND_X, HAND_Y, tipX, tipY, 'T'),
  [tipX + 1, tipY - 1, 'K'],
  ...line(tipX, tipY, tipX - 6, tipY + 1, 'W'),
  ...line(tipX, tipY + 1, tipX - 5, tipY + 4, 'w'),
  ...line(tipX + 1, tipY, tipX - 4, tipY - 3, 'W'),
  ...line(tipX, tipY - 1, tipX - 6, tipY - 2, 'w'),
  ...line(tipX + 1, tipY + 1, tipX - 3, tipY + 6, 'W'),
  [tipX, tipY, 'Y'],
  ...hand,
  // 눈 감고 신명 나는 표정
  [OX + 6, OY + 7, 'S'],
  [OX + 7, OY + 7, 'S'],
  [OX + 16, OY + 7, 'S'],
  [OX + 17, OY + 7, 'S'],
  [OX + 6, OY + 8, 'K'],
  [OX + 7, OY + 8, 'K'],
  [OX + 16, OY + 8, 'K'],
  [OX + 17, OY + 8, 'K'],
])

export const MUDANG_FRAMES: SpriteData[] = [
  { width: W_, height: H_, palette: MUDANG_PALETTE, rows: frameA },
  { width: W_, height: H_, palette: MUDANG_PALETTE, rows: frameB },
]

/* ───────────── 작은 아이콘 ───────────── */

export const STAR_ON: SpriteData = {
  width: 8,
  height: 8,
  palette: { K: '#140b1f', Y: '#ffcf4a', W: '#fff6c2' },
  rows: ['...KK...', '...YY...', '..KYYK..', 'KYYWYYYK', '.KYYYYK.', '..YYYY..', '.KY..YK.', '.K....K.'],
}

export const STAR_OFF: SpriteData = {
  ...STAR_ON,
  palette: { K: '#140b1f', Y: '#3a2f55', W: '#4a3f66' },
}
