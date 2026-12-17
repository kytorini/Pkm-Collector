/**
 * Paints the "Edition 1" stamp out of a vintage scan.
 *
 * The stamp is black ink on a plain stretch of card — the coloured body under
 * the artwork, a Trainer's grey panel, an Energy's top bar — so it can be
 * filled from what surrounds it. The ink is picked out as what is much darker
 * than the card around it, keeping only the marks that sit on the stamp
 * itself: a Trainer's rules text runs a line above it and the coin symbol
 * sits beside it, and neither may be touched. The hole is then filled by
 * repeatedly averaging each pixel with its neighbours, so the colour from the
 * edge flows in, and given a little of the card's own grain so the patch is
 * no smoother than what is around it.
 *
 * Pure: works on raw RGBA pixels, so it runs the same in the browser and in
 * a test. Sizes are shares of the card's width, so it works on the small
 * grid scans and the large ones alike.
 */

/** How far around the stamp's centre to look (≈30px on a 600px scan). */
const WINDOW = 0.05
/** A mark is the stamp's when its middle lies this close to the centre (≈24px). */
const OWN = 0.04
/** How much darker than the card a pixel must be to count as ink. */
const INK_DROP = 40
/** The stamp's furthest ink from its centre (≈27px on a 600px scan). */
const REACH = 0.046
/** How far from the card's colour the stamp's soft edge may be (RGB distance). */
const EDGE_DROP = 14

export function eraseStamp(px: Uint8ClampedArray, width: number, height: number, cx: number, cy: number): boolean {
  const r = Math.max(4, Math.round(WINDOW * width))
  const own = OWN * width
  const x0 = Math.round(cx * width)
  const y0 = Math.round(cy * height)
  const size = r * 2 + 1
  const lum = (i: number) => 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]
  const at = (x: number, y: number) => ((y0 - r + y) * width + (x0 - r + x)) * 4
  if (x0 - r - 2 < 0 || y0 - r - 2 < 0 || x0 + r + 2 >= width || y0 + r + 2 >= height) return false

  // The card's brightness here: the middle value across the window, which
  // the ink (a fraction of it) can't drag down.
  const lums: number[] = []
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) lums.push(lum(at(x, y)))
  const bgLum = [...lums].sort((a, b) => a - b)[lums.length >> 1]

  // Ink, then grouped into separate marks.
  const ink = new Uint8Array(size * size)
  for (let k = 0; k < ink.length; k++) ink[k] = lums[k] < bgLum - INK_DROP ? 1 : 0
  const mask = new Uint8Array(size * size)
  const seen = new Uint8Array(size * size)
  let inked = 0
  for (let start = 0; start < ink.length; start++) {
    if (!ink[start] || seen[start]) continue
    const group: number[] = []
    const stack = [start]
    seen[start] = 1
    while (stack.length) {
      const k = stack.pop()!
      group.push(k)
      const x = k % size
      const y = (k / size) | 0
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx
          const ny = y + dy
          if (nx < 0 || ny < 0 || nx >= size || ny >= size) continue
          const n = ny * size + nx
          if (ink[n] && !seen[n]) {
            seen[n] = 1
            stack.push(n)
          }
        }
      }
    }
    let sx = 0
    let sy = 0
    for (const k of group) {
      sx += k % size
      sy += (k / size) | 0
    }
    // Only the marks centred on the stamp; text and symbols nearby stay.
    if (Math.hypot(sx / group.length - r, sy / group.length - r) > own) continue
    for (const k of group) mask[k] = 1
    inked += group.length
  }
  // Too little ink means there's no stamp here after all; leave the card be.
  if (inked < r) return false

  // The card's colour: the middle value of each channel across the window.
  const chan = [0, 1, 2].map((c) => {
    const v: number[] = []
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) v.push(px[at(x, y) + c])
    return v.sort((a, b) => a - b)[v.length >> 1]
  })
  const offCard = (k: number) => {
    const i = at(k % size, (k / size) | 0)
    return Math.hypot(px[i] - chan[0], px[i + 1] - chan[1], px[i + 2] - chan[2]) > EDGE_DROP
  }

  // The stamp's soft edge: anti-aliasing and print bleed, only a little off
  // the card's colour. Left behind, it is filled into a grey ghost of the
  // stamp (or pink specks on a red Energy), so the ink spreads outward through
  // anything noticeably off-colour, for a few pixels.
  const spread = Math.max(2, Math.round(width * 0.012))
  const reach = REACH * width
  for (let pass = 0; pass < spread; pass++) {
    const prev = mask.slice()
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const k = y * size + x
        if (prev[k] || !(prev[k - 1] || prev[k + 1] || prev[k - size] || prev[k + size])) continue
        // Never past the stamp's own reach: the name stripe sits just beyond.
        if (Math.hypot(x - r, y - r) <= reach && offCard(k)) mask[k] = 1
      }
    }
  }
  // And one pixel more all round, for the last of the fringe.
  const grow = Math.max(1, Math.round(width * 0.003))
  for (let pass = 0; pass < grow; pass++) {
    const prev = mask.slice()
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const k = y * size + x
        if (prev[k]) continue
        if ((x > 0 && prev[k - 1]) || (x < size - 1 && prev[k + 1]) || (y > 0 && prev[k - size]) || (y < size - 1 && prev[k + size])) {
          mask[k] = 1
        }
      }
    }
  }

  // The card's colour and grain, from what is left unmasked in the window.
  const keep: number[][] = [[], [], []]
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (mask[y * size + x] || ink[y * size + x]) continue
      const i = at(x, y)
      for (let c = 0; c < 3; c++) keep[c].push(px[i + c])
    }
  }
  if (keep[0].length < 8) return false
  const bg = keep.map((v) => [...v].sort((a, b) => a - b)[v.length >> 1])
  const keptLum = keep[0].map((_, k) => 0.299 * keep[0][k] + 0.587 * keep[1][k] + 0.114 * keep[2][k])
  const meanLum = keptLum.reduce((s, n) => s + n, 0) / keptLum.length
  const grain = Math.max(2, Math.min(10, Math.sqrt(keptLum.reduce((s, n) => s + (n - meanLum) ** 2, 0) / keptLum.length)))

  // Fill: start from the card's colour, then let the edge flow in.
  const holes: number[] = []
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!mask[y * size + x]) continue
      const i = at(x, y)
      px[i] = bg[0]
      px[i + 1] = bg[1]
      px[i + 2] = bg[2]
      holes.push(i)
    }
  }
  const row = width * 4
  for (let iter = 0; iter < r * 3; iter++) {
    for (const i of holes) {
      for (let c = 0; c < 3; c++) px[i + c] = (px[i - 4 + c] + px[i + 4 + c] + px[i - row + c] + px[i + row + c]) / 4
    }
  }

  // Texture: the card's own grain, borrowed from a clean patch of the same
  // card beside the stamp. Only its fine detail is taken (each pixel less the
  // average around it), laid over the smooth fill, so the patch keeps the
  // colour of its edges and gains the print's speckle and paper grain.
  const away = size + 2
  const offsets: Array<[number, number]> = [
    [away, 0], [-away, 0], [0, away], [0, -away], [away, away], [-away, away], [away, -away], [-away, -away],
  ]
  let best: [number, number] | null = null
  let bestScore = Infinity
  for (const [ox, oy] of offsets) {
    if (x0 - r + ox - 3 < 0 || y0 - r + oy - 3 < 0 || x0 + r + ox + 3 >= width || y0 + r + oy + 3 >= height) continue
    // The plainest neighbour wins: closest to the card's colour throughout.
    let score = 0
    for (const i of holes) {
      const d = i + (oy * width + ox) * 4
      score += Math.abs(px[d] - bg[0]) + Math.abs(px[d + 1] - bg[1]) + Math.abs(px[d + 2] - bg[2])
    }
    score /= holes.length
    if (score < bestScore) {
      bestScore = score
      best = [ox, oy]
    }
  }
  if (best && bestScore < 45) {
    const shift = (best[1] * width + best[0]) * 4
    const detail = new Float32Array(holes.length * 3)
    holes.forEach((i, h) => {
      const d = i + shift
      for (let c = 0; c < 3; c++) {
        let sum = 0
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) sum += px[d + (dy * width + dx) * 4 + c]
        // Clamped: a stray dark fleck in the donor shouldn't print through.
        detail[h * 3 + c] = Math.max(-grain * 3, Math.min(grain * 3, px[d + c] - sum / 25))
      }
    })
    holes.forEach((i, h) => {
      for (let c = 0; c < 3; c++) px[i + c] = px[i + c] + detail[h * 3 + c]
    })
  } else {
    // No clean neighbour (the stamp is hemmed in): plain grain, lighter and
    // darker only, never a tint, from a fixed seed so it never changes.
    let seed = (x0 * 7919 + y0 * 104729) >>> 0
    for (const i of holes) {
      seed = (seed * 1664525 + 1013904223) >>> 0
      const n = (seed / 2 ** 32 - 0.5) * 2 * grain
      for (let c = 0; c < 3; c++) px[i + c] = px[i + c] + n
    }
  }
  return true
}
