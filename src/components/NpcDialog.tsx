import { useEffect, useState, type ReactNode } from 'react'

/** 한 글자씩 찍히는 텍스트 */
export function useTypewriter(text: string, speedMs = 28) {
  const [shown, setShown] = useState('')
  useEffect(() => {
    setShown('')
    if (!text) return
    let i = 0
    const id = window.setInterval(() => {
      i++
      setShown(text.slice(0, i))
      if (i >= text.length) window.clearInterval(id)
    }, speedMs)
    return () => window.clearInterval(id)
  }, [text, speedMs])
  return { shown, done: shown.length >= text.length }
}

interface Props {
  speaker?: string
  text: string
  loading?: boolean
  loadingText?: string
  portrait?: ReactNode
  /** false면 타이핑 효과 없이 바로 */
  typing?: boolean
}

/** RPG 대화창 */
export function NpcDialog({ speaker = '소녀 무당', text, loading, loadingText = '별의 흐름을 읽는 중', portrait, typing = true }: Props) {
  const { shown, done } = useTypewriter(loading || !typing ? '' : text)
  const body = loading ? null : typing ? shown : text

  return (
    <div className="px-box !bg-[#0e0a19] p-4">
      <div className="absolute -top-4 left-3 bg-plum px-2 py-0.5 text-xs text-gold shadow-[0_-2px_0_#0a0712,0_2px_0_#0a0712,-2px_0_0_#0a0712,2px_0_0_#0a0712]">
        {speaker}
      </div>
      <div className="flex gap-3">
        {portrait && <div className="shrink-0">{portrait}</div>}
        <p className="min-h-[3.2em] flex-1 pt-1 text-[15px] leading-relaxed">
          {loading ? (
            <span className="text-ink-dim">
              {loadingText}
              <span className="anim-blink">...</span>
            </span>
          ) : (
            <>
              {body}
              {(!typing || done) && <span className="anim-blink ml-1 text-gold">▼</span>}
            </>
          )}
        </p>
      </div>
    </div>
  )
}
