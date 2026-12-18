import { memo } from 'react'
import type { SpriteData } from './sprites'

interface Props {
  sprite: SpriteData
  /** 픽셀 1칸의 화면 크기(px) */
  scale?: number
  className?: string
  title?: string
}

/** 문자열 그리드 스프라이트 → SVG (가로로 같은 색 픽셀은 한 rect로 합침) */
export const PixelSprite = memo(function PixelSprite({ sprite, scale = 4, className, title }: Props) {
  const rects: Array<{ x: number; y: number; w: number; c: string }> = []
  sprite.rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const ch = row[x]
      const color = sprite.palette[ch]
      if (ch === '.' || !color) {
        x++
        continue
      }
      let w = 1
      while (row[x + w] === ch) w++
      rects.push({ x, y, w, c: color })
      x += w
    }
  })

  return (
    <svg
      width={sprite.width * scale}
      height={sprite.height * scale}
      viewBox={`0 0 ${sprite.width} ${sprite.height}`}
      shapeRendering="crispEdges"
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={1} fill={r.c} />
      ))}
    </svg>
  )
})
