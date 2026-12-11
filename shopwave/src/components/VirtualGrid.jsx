import { useEffect, useRef, useState } from 'react'

export default function VirtualGrid({
  items,
  rowHeight,
  minColWidth = 220,
  gap = 16,
  overscan = 2,
  getKey,
  renderItem,
  label,
}) {
  const ref = useRef(null)
  const [width, setWidth] = useState(0)
  const [view, setView] = useState({ top: 0, height: window.innerHeight })

  useEffect(() => {
    const el = ref.current
    const measure = () => setWidth(el.clientWidth)
    measure()

    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const top = window.scrollY - (el.getBoundingClientRect().top + window.scrollY)
        setView({ top, height: window.innerHeight })
      })
    }
    onScroll()

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', measure)
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', measure)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const cols = Math.max(1, Math.floor((width + gap) / (minColWidth + gap)))
  const itemWidth = width ? (width - gap * (cols - 1)) / cols : minColWidth
  const rowSize = rowHeight + gap
  const totalRows = Math.ceil(items.length / cols)

  const firstRow = Math.max(0, Math.floor(view.top / rowSize) - overscan)
  const lastRow = Math.min(totalRows, Math.ceil((view.top + view.height) / rowSize) + overscan)
  const visible = items.slice(firstRow * cols, lastRow * cols)

  return (
    <div ref={ref} role="list" aria-label={label} style={{ position: 'relative', height: totalRows * rowSize }}>
      {visible.map((item, i) => {
        const index = firstRow * cols + i
        const row = Math.floor(index / cols)
        const col = index % cols
        return (
          <div
            key={getKey(item)}
            role="listitem"
            aria-posinset={index + 1}
            aria-setsize={items.length}
            style={{
              position: 'absolute',
              top: row * rowSize,
              left: col * (itemWidth + gap),
              width: itemWidth,
              height: rowHeight,
            }}
          >
            {renderItem(item)}
          </div>
        )
      })}
    </div>
  )
}
