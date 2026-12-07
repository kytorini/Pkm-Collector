import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { moveSet, placeSets, type TrackedSet } from '../lib/trackedSets'

export interface ReorderRow {
  set: TrackedSet
  /** "155/161 · 2026" — what the row says under the name. */
  detail: string
}

type SortId = 'custom' | 'oldest' | 'newest' | 'name'

const byName = (a: TrackedSet, b: TrackedSet) => a.name.localeCompare(b.name)
const ORDERS: Record<Exclude<SortId, 'custom'>, (a: TrackedSet, b: TrackedSet) => number> = {
  oldest: (a, b) => a.year - b.year || byName(a, b),
  newest: (a, b) => b.year - a.year || byName(a, b),
  name: byName,
}

/** Which preset the list is in right now, or "custom" when it's your own. */
function currentSort(sets: TrackedSet[]): SortId {
  const ids = sets.map((s) => s.id).join()
  for (const id of ['oldest', 'newest', 'name'] as const) {
    if ([...sets].sort(ORDERS[id]).map((s) => s.id).join() === ids) return id
  }
  return 'custom'
}

/**
 * The set list in reorder mode: drag a row by its handle, or pick an order.
 *
 * The drag follows the finger and the rows part around it; nothing is saved
 * until it is let go, so a drag that changes its mind costs nothing. Near the
 * top or bottom of the screen the page scrolls, so a set can travel the whole
 * list in one go. The handle also takes the arrow keys, for a keyboard.
 */
export function ReorderSets({ rows, onDone }: { rows: ReorderRow[]; onDone: () => void }) {
  const sets = rows.map((r) => r.set)
  const sort = currentSort(sets)
  const [drag, setDrag] = useState<{ id: string; order: string[]; offset: number } | null>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const byId = new Map(rows.map((r) => [r.set.id, r]))
  const shown = drag ? drag.order.map((id) => byId.get(id)!).filter(Boolean) : rows

  const choose = (next: SortId) => {
    if (next === 'custom') return
    placeSets([...sets].sort(ORDERS[next]).map((s) => s.id))
  }

  // The drag lives in a ref and listens on the window: the row under the
  // finger is re-rendered into a new place as it travels, and a listener on
  // the handle alone loses the pointer the moment that happens.
  const live = useRef<{ id: string; order: string[]; y: number; scroll: number; index: number; pitch: number } | null>(null)
  const rowsRef = useRef(rows)
  rowsRef.current = rows

  const begin = (e: PointerEvent<HTMLButtonElement>, id: string) => {
    if (e.button !== 0) return
    e.preventDefault()
    const items = listRef.current?.children
    // One row's height plus the gap: how far a drag goes to pass a neighbour.
    const pitch =
      items && items.length > 1
        ? items[1].getBoundingClientRect().top - items[0].getBoundingClientRect().top
        : 60
    const ids = rows.map((r) => r.set.id)
    live.current = { id, order: ids, y: e.clientY, scroll: window.scrollY, index: ids.indexOf(id), pitch }
    setDrag({ id, order: ids, offset: 0 })

    const move = (ev: globalThis.PointerEvent) => {
      const d = live.current
      if (!d) return
      ev.preventDefault()
      // Near an edge, carry the page along.
      const edge = 72
      if (ev.clientY > window.innerHeight - edge) window.scrollBy(0, 14)
      else if (ev.clientY < edge + 60) window.scrollBy(0, -14)
      const travelled = ev.clientY + window.scrollY - (d.y + d.scroll)
      const all = rowsRef.current.map((r) => r.set.id)
      const target = Math.max(0, Math.min(all.length - 1, d.index + Math.round(travelled / d.pitch)))
      const order = all.filter((x) => x !== d.id)
      order.splice(target, 0, d.id)
      d.order = order
      // The dragged row sits under the finger; its slot has moved `target - index` rows.
      setDrag({ id: d.id, order, offset: travelled - (target - d.index) * d.pitch })
    }
    const stop = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', stop)
      window.removeEventListener('pointercancel', stop)
      const d = live.current
      live.current = null
      if (d && d.order.join() !== rowsRef.current.map((r) => r.set.id).join()) placeSets(d.order)
      setDrag(null)
    }
    window.addEventListener('pointermove', move, { passive: false })
    window.addEventListener('pointerup', stop)
    window.addEventListener('pointercancel', stop)
  }

  const nudge = (e: KeyboardEvent<HTMLButtonElement>, id: string) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
    e.preventDefault()
    moveSet(id, e.key === 'ArrowUp' ? -1 : 1, rows.map((r) => r.set.id))
  }

  return (
    <>
      <div className="reorder-bar">
        <label className="labelled-select">
          <span>Order</span>
          <select className="select" value={sort} onChange={(e) => choose(e.target.value as SortId)}>
            {sort === 'custom' && <option value="custom">Your order</option>}
            <option value="oldest">Release date, oldest first</option>
            <option value="newest">Release date, newest first</option>
            <option value="name">Name, A to Z</option>
          </select>
        </label>
        <button className="btn small" onClick={onDone}>Done</button>
      </div>
      <p className="muted small reorder-hint">Drag a set by its handle to put it where you want it.</p>
      <ul className="reorder-list" ref={listRef}>
        {shown.map(({ set, detail }) => {
          const dragging = drag?.id === set.id
          return (
            <li
              key={set.id}
              className={`reorder-row ${dragging ? 'is-dragging' : ''}`}
              style={dragging ? { transform: `translateY(${drag.offset}px)` } : undefined}
            >
              <span className="reorder-name" title={set.name}>
                <strong>{set.name}</strong>
                <span className="muted small">{detail}</span>
              </span>
              <button
                type="button"
                className="reorder-handle"
                aria-label={`Move ${set.name} — drag, or use the arrow keys`}
                onPointerDown={(e) => begin(e, set.id)}
                onKeyDown={(e) => nudge(e, set.id)}
              >
                <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden>
                  <path d="M5 8h14M5 12h14M5 16h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
            </li>
          )
        })}
      </ul>
    </>
  )
}
