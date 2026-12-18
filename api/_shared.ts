/**
 * Vercel 함수 공통 유틸 (파일명이 _ 로 시작하면 라우트가 되지 않음)
 * - Claude 호출, JSON 파싱, 금지어 검증, 응답 헬퍼
 * 환경변수: ANTHROPIC_API_KEY (필수), ANTHROPIC_MODEL (선택, 기본 claude-haiku-4-5)
 */

const API_URL = 'https://api.anthropic.com/v1/messages'
const DEFAULT_MODEL = 'claude-haiku-4-5'
const TIMEOUT_MS = 20_000

const BANNED = ['무조건', '반드시', '100%', '확정', '100퍼']

export class ReadingError extends Error {
  status: number
  constructor(message: string, status = 500) {
    super(message)
    this.status = status
  }
}

export async function callClaudeJson(system: string, user: string, maxTokens: number): Promise<Record<string, unknown>> {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key) throw new ReadingError('no_key', 503)

  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      signal: ctrl.signal,
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || DEFAULT_MODEL,
        max_tokens: maxTokens,
        system,
        messages: [{ role: 'user', content: user }],
      }),
    })
    if (!res.ok) {
      const body = await res.text()
      console.error('claude_error', res.status, body.slice(0, 500))
      throw new ReadingError('upstream', 502)
    }
    const data = (await res.json()) as { content?: Array<{ type: string; text?: string }> }
    const text = data.content?.find((c) => c.type === 'text')?.text ?? ''
    const start = text.indexOf('{')
    const end = text.lastIndexOf('}')
    if (start < 0 || end <= start) throw new ReadingError('bad_json', 502)
    return JSON.parse(text.slice(start, end + 1)) as Record<string, unknown>
  } catch (e) {
    if (e instanceof ReadingError) throw e
    console.error('claude_call_failed', e)
    throw new ReadingError('upstream', 502)
  } finally {
    clearTimeout(timer)
  }
}

/** 문자열 필드 검증: 타입·길이·금지어. 통과 못 하면 null */
export function cleanText(v: unknown, maxLen: number): string | null {
  if (typeof v !== 'string') return null
  const s = v.replace(/\s+/g, ' ').trim()
  if (!s || s.length > maxLen * 1.3) return null
  if (BANNED.some((w) => s.includes(w))) return null
  return s
}

export function json(body: unknown, init: { status?: number; cacheSeconds?: number } = {}) {
  const headers: Record<string, string> = { 'content-type': 'application/json; charset=utf-8' }
  headers['cache-control'] = init.cacheSeconds
    ? `public, max-age=0, s-maxage=${init.cacheSeconds}, stale-while-revalidate=60`
    : 'no-store'
  return new Response(JSON.stringify(body), { status: init.status ?? 200, headers })
}

/** 브라우저에서 같은 사이트가 부른 요청만 허용 (curl 등 직접 호출로 토큰 낭비 방지용 간이 장치) */
export function isAllowedCaller(req: Request): boolean {
  const site = req.headers.get('sec-fetch-site')
  return site === 'same-origin' || site === 'same-site'
}

export const YMD = /^\d{4}-\d{2}-\d{2}$/
export const HM = /^\d{2}:\d{2}$/

export function readProfileParams(url: URL) {
  const birthdate = url.searchParams.get('b') ?? ''
  const birthtimeRaw = url.searchParams.get('t')
  const nickname = (url.searchParams.get('n') ?? '').trim().slice(0, 12)
  if (!YMD.test(birthdate) || birthdate < '1900-01-01') throw new ReadingError('bad_birthdate', 400)
  const birthtime = birthtimeRaw && HM.test(birthtimeRaw) ? birthtimeRaw : null
  return { birthdate, birthtime, nickname: nickname || '여행자' }
}

export function handleError(e: unknown) {
  if (e instanceof ReadingError) return json({ error: e.message }, { status: e.status })
  console.error(e)
  return json({ error: 'internal' }, { status: 500 })
}
