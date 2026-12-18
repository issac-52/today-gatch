import { PixelSprite } from './pixel/PixelSprite'
import { MUDANG_FRAMES } from './pixel/sprites'

/**
 * 굿하는 무당 스프라이트.
 * public/sprites/mudang-0.png, mudang-1.png 가 있으면 그 이미지(Pixellab 생성본)를 쓰고,
 * 없으면 코드로 그린 기본 도트를 쓴다.
 */
const HAS_IMAGE_SPRITES = import.meta.env.VITE_MUDANG_IMAGES === '1'

export function MudangSprite({ frame, scale = 6 }: { frame: number; scale?: number }) {
  if (HAS_IMAGE_SPRITES) {
    return (
      <img
        src={`/sprites/mudang-${frame % 2}.png`}
        alt="굿하는 꼬마 무당"
        width={32 * scale}
        height={32 * scale}
        className="pixelated"
        draggable={false}
      />
    )
  }
  return <PixelSprite sprite={MUDANG_FRAMES[frame % 2]} scale={scale} title="굿하는 꼬마 무당" />
}
