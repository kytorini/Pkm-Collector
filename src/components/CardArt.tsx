import { useState } from 'react'
import type { ApiCard } from '../types'

/**
 * A card's scan, or a card-shaped stand-in for one that has none — hand-built
 * sets and new promos no feed has pictured yet. The stand-in carries the
 * name, so a grid of them still reads. A picture that fails to load (a site
 * that moved it, no signal) falls back to the stand-in rather than a broken
 * image.
 */
export function CardArt({
  card,
  large = false,
  alt = '',
  width,
  height,
}: {
  card: ApiCard
  large?: boolean
  alt?: string
  width: number
  height: number
}) {
  const src = large ? card.images.large || card.images.small : card.images.small
  const [failed, setFailed] = useState<string | null>(null)
  if (src && failed !== src) {
    return (
      <img src={src} alt={alt} loading="lazy" decoding="async" width={width} height={height} onError={() => setFailed(src)} />
    )
  }
  return (
    <span className="card-art-blank" style={{ width: '100%', maxWidth: width }} role={alt ? 'img' : undefined} aria-label={alt || undefined}>
      {/* Small slots get the bare shape; a name in 6px type helps nobody. */}
      {width >= 60 && (
        <>
          <span className="card-art-blank-name">{card.name}</span>
          <span className="card-art-blank-num">#{card.number}</span>
        </>
      )}
    </span>
  )
}
