import { useEffect, useRef } from 'react'

/*
 * Subtle magnetic pull for selected large links and buttons.
 * The element moves a few pixels toward the pointer through two CSS
 * variables, so hover and active styles stay in the stylesheet.
 * Off for touch devices and reduced motion.
 */
export function useMagnetic<T extends HTMLElement>(strength = 0.18, max = 8) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    let frame = 0
    let tx = 0
    let ty = 0

    const apply = () => {
      frame = 0
      el.style.setProperty('--mx', `${tx.toFixed(2)}px`)
      el.style.setProperty('--my', `${ty.toFixed(2)}px`)
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply)
    }

    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect()
      const dx = event.clientX - (rect.left + rect.width / 2)
      const dy = event.clientY - (rect.top + rect.height / 2)
      tx = Math.max(-max, Math.min(max, dx * strength))
      ty = Math.max(-max, Math.min(max, dy * strength))
      schedule()
    }

    const reset = () => {
      tx = 0
      ty = 0
      schedule()
    }

    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', reset)
    el.addEventListener('pointercancel', reset)
    el.addEventListener('blur', reset)

    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', reset)
      el.removeEventListener('pointercancel', reset)
      el.removeEventListener('blur', reset)
      if (frame) cancelAnimationFrame(frame)
      el.style.removeProperty('--mx')
      el.style.removeProperty('--my')
    }
  }, [strength, max])

  return ref
}
