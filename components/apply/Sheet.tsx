'use client'

/**
 * /apply 팝업 — 휴대폰에서는 아래에서 올라오고, 넓은 화면에서는 가운데에 뜬다.
 * Esc·바깥 누르기·닫기 버튼으로 닫힘. 열린 동안 뒤 화면 스크롤 잠금, 닫으면 누른 버튼으로 초점 복귀.
 */
import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import s from './apply.module.css'

export default function Sheet({ open, title, onClose, children }: {
  open: boolean
  title: string
  onClose: () => void
  children: React.ReactNode
}) {
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)
  useEffect(() => { onCloseRef.current = onClose }, [onClose])

  useEffect(() => {
    if (!open) return
    const opener = document.activeElement as HTMLElement | null
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onCloseRef.current()
        return
      }
      if (e.key !== 'Tab' || !panelRef.current) return
      const items = panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, textarea, [tabindex]:not([tabindex="-1"])')
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      opener?.focus?.()
    }
  }, [open])

  if (!open || typeof document === 'undefined') return null

  return createPortal(
    <div className={s.overlay} onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div ref={panelRef} className={s.panel} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className={s.grab} aria-hidden="true" />
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
          <h2 id={titleId} style={{ flex: 1, fontFamily: 'var(--font-serif)', fontSize: 21, fontWeight: 700, color: 'var(--white)', margin: '8px 0 0', lineHeight: 1.35, wordBreak: 'keep-all' }}>
            {title}
          </h2>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="닫기" className={s.focusable}
            style={{ flexShrink: 0, width: 44, height: 44, borderRadius: 22, border: 'none', background: '#E6E4DA', color: 'var(--white)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}
