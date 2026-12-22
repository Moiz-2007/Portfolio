import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { lockScroll, unlockScroll } from '../animations'

/*
 * Isolated modal. Mounts a portal on document.body, outside #root, so no
 * section transform, overflow or stacking context can clip it or bury it
 * under the navbar. The background page is inert while the modal is open.
 */

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

type ModalProps = {
  open: boolean
  onClose: () => void
  labelledBy: string
  panelClassName?: string
  backdropClassName?: string
  children: ReactNode
}

export default function Modal({
  open,
  onClose,
  labelledBy,
  panelClassName = '',
  backdropClassName = '',
  children,
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)
  const pressStartedOnBackdrop = useRef(false)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!open) return

    const panel = panelRef.current
    const root = document.getElementById('root')
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const scrollBefore = window.scrollY

    /* Freeze the page under the modal and take it out of the tab order. */
    lockScroll()
    if (root) {
      root.setAttribute('inert', '')
      root.setAttribute('aria-hidden', 'true')
    }

    const getFocusable = () =>
      panel
        ? Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
            (el) => el.getClientRects().length > 0
          )
        : []

    const initial =
      panel?.querySelector<HTMLElement>('[data-modal-initial-focus]') ?? getFocusable()[0] ?? panel
    initial?.focus({ preventScroll: true })

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        onCloseRef.current()
        return
      }
      if (event.key !== 'Tab') return
      const items = getFocusable()
      if (!items.length) {
        event.preventDefault()
        panel?.focus({ preventScroll: true })
        return
      }
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement
      const inside = !!panel && !!active && panel.contains(active)
      if (event.shiftKey) {
        if (!inside || active === first) {
          event.preventDefault()
          last.focus({ preventScroll: true })
        }
      } else if (!inside || active === last) {
        event.preventDefault()
        first.focus({ preventScroll: true })
      }
    }

    document.addEventListener('keydown', onKeyDown, true)

    return () => {
      document.removeEventListener('keydown', onKeyDown, true)
      unlockScroll()
      if (root) {
        root.removeAttribute('inert')
        root.removeAttribute('aria-hidden')
      }
      if (previous && document.contains(previous)) {
        previous.focus({ preventScroll: true })
      }
      if (Math.abs(window.scrollY - scrollBefore) > 1) {
        window.scrollTo(0, scrollBefore)
      }
    }
  }, [open])

  if (!open) return null

  return createPortal(
    <div
      ref={backdropRef}
      className={`modal-backdrop ${backdropClassName}`.trim()}
      onMouseDown={(event) => {
        pressStartedOnBackdrop.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        if (pressStartedOnBackdrop.current && event.target === event.currentTarget) {
          onCloseRef.current()
        }
        pressStartedOnBackdrop.current = false
      }}
    >
      <div
        ref={panelRef}
        className={`modal-panel ${panelClassName}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        onMouseDown={(event) => event.stopPropagation()}
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>,
    document.body
  )
}
