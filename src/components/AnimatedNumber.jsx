import { useState, useEffect, useRef } from 'react'

export default function AnimatedNumber({ value, format }) {
  const [display, setDisplay] = useState(value)
  const frameRef = useRef(null)
  useEffect(() => {
    const start = display
    const diff = value - start
    const duration = 200
    const startTime = performance.now()
    const animate = (now) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(start + diff * eased)
      if (progress < 1) frameRef.current = requestAnimationFrame(animate)
    }
    frameRef.current = requestAnimationFrame(animate)
    return () => { if (frameRef.current) cancelAnimationFrame(frameRef.current) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])
  return <span>{format ? format(display) : display.toFixed(2)}</span>
}
