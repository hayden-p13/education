import { useEffect, useRef, useState } from 'react'
import { mapSize } from '../logic/mapLayout'

/** Measures the room a map has, and gives the size to draw it. */
export function useWidth() {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(340)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const watch = new ResizeObserver(([e]) => {
      if (e.contentRect.width > 0) setWidth(Math.floor(e.contentRect.width))
    })
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  return { ref, size: mapSize(width) }
}
