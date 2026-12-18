import { useEffect, useState } from 'react'
const sheetUrl = '/sprites/mudang-sheet.png'

/**
 * Pixellab으로 만든 소녀 무당 스프라이트 시트 (public/sprites/mudang-sheet.png)
 * - 프레임 0~8: 신장대를 흔드는 굿 춤 애니메이션
 * - 프레임 9: 기본(대기) 포즈
 */
const FRAME_W = 107
const FRAME_H = 113
const DANCE_FRAMES = 9
const IDLE_FRAME = 9
const TOTAL_FRAMES = 10

interface Props {
  /** 수동으로 프레임 지정 (연타할 때마다 한 칸씩) */
  frame?: number
  /** true면 스스로 춤 애니메이션 재생 */
  playing?: boolean
  /** 춤 대신 대기 포즈 */
  idle?: boolean
  scale?: number
  fps?: number
}

export function MudangSprite({ frame, playing = false, idle = false, scale = 2, fps = 9 }: Props) {
  const [auto, setAuto] = useState(0)

  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => setAuto((f) => (f + 1) % DANCE_FRAMES), 1000 / fps)
    return () => window.clearInterval(id)
  }, [playing, fps])

  const index = idle ? IDLE_FRAME : playing ? auto : (frame ?? 0) % DANCE_FRAMES

  return (
    <div
      role="img"
      aria-label="굿하는 소녀 무당"
      className="pixelated"
      style={{
        width: FRAME_W * scale,
        height: FRAME_H * scale,
        backgroundImage: `url(${sheetUrl})`,
        backgroundRepeat: 'no-repeat',
        backgroundSize: `${FRAME_W * TOTAL_FRAMES * scale}px ${FRAME_H * scale}px`,
        backgroundPosition: `-${index * FRAME_W * scale}px 0`,
        imageRendering: 'pixelated',
      }}
    />
  )
}
