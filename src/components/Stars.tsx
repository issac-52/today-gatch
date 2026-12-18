import { PixelSprite } from './pixel/PixelSprite'
import { STAR_OFF, STAR_ON } from './pixel/sprites'

export function Stars({ value, max = 5 }: { value: number; max?: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${max}점 중 ${value}점`}>
      {Array.from({ length: max }, (_, i) => (
        <PixelSprite key={i} sprite={i < value ? STAR_ON : STAR_OFF} scale={2} />
      ))}
    </span>
  )
}
