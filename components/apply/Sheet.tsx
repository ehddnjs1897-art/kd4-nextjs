'use client'

/**
 * /apply 팝업 — 휴대폰에서는 아래에서 튀어 올라오고, 넓은 화면에서는 가운데에서 살짝 커지며 뜬다.
 * 닫을 때도 내려가며 사라진다. 휴대폰에서는 위쪽 손잡이를 아래로 끌어내려도 닫힌다.
 * Esc·바깥 누르기·닫기 버튼으로 닫힘. 열린 동안 뒤 화면 스크롤 잠금, 닫으면 누른 버튼으로 초점 복귀.
 * 움직임 줄이기 설정이면 움직임 없이 바로 열고 닫는다.
 */
import { useCallback, useEffect, useId, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { gsap } from 'gsap'
import s from './apply.module.css'

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const wide = () => window.matchMedia('(min-width: 640px)').matches
/** 브라우저가 움직임을 멈춰도(뒤쪽 탭 등) 정해진 시간 안에 끝 상태로 — 내용이 숨은 채로 남지 않게 */
const ensure = (anims: { progress: (v: number) => unknown }[], ms: number) => window.setTimeout(() => anims.forEach((a) => a.progress(1)), ms)

export default function Sheet({ open, title, onClose, children }: {
  open: boolean
  title: string
  onClose: () => void
  children: React.ReactNode
}) {
  const titleId = useId()
  const overlayRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)
  const closingRef = useRef(false)
  const firstBodyRef = useRef(true)
  useEffect(() => { onCloseRef.current = onClose }, [onClose])

  /** 닫는 움직임 뒤에 진짜로 닫는다 */
  const requestClose = useCallback(() => {
    const panel = panelRef.current
    const overlay = overlayRef.current
    if (closingRef.current) return
    if (!panel || !overlay || reduced()) { onCloseRef.current(); return }
    closingRef.current = true
    const tl = gsap.timeline({ onComplete: () => { closingRef.current = false; onCloseRef.current() } })
      .to(panel, wide()
        ? { y: 18, scale: 0.96, opacity: 0, duration: 0.2, ease: 'power2.in' }
        : { yPercent: 100, duration: 0.3, ease: 'power3.in' })
      .to(overlay, { opacity: 0, duration: 0.22, ease: 'power1.in' }, '<0.04')
    ensure([tl], 700)
  }, [])

  // 열 때: 바탕 어둡게 + 팝업 튀어 오르기 (그려지기 전에 시작 — 깜빡임 방지)
  useLayoutEffect(() => {
    if (!open) return
    const opener = document.activeElement as HTMLElement | null
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus({ preventScroll: true })
    firstBodyRef.current = true

    const panel = panelRef.current
    const overlay = overlayRef.current
    let safety = 0
    if (panel && overlay && !reduced()) {
      const a = gsap.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.28, ease: 'power1.out' })
      const b = wide()
        ? gsap.fromTo(panel, { y: 36, scale: 0.94, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.5)', clearProps: 'transform,opacity' })
        : gsap.fromTo(panel, { yPercent: 100 }, { yPercent: 0, duration: 0.55, ease: 'expo.out', clearProps: 'transform' })
      safety = ensure([a, b], 1000)
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        requestClose()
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
      window.clearTimeout(safety)
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      opener?.focus?.({ preventScroll: true })
    }
  }, [open, requestClose])

  // 안의 내용: 한 줄씩 차례로 올라오기 (팝업 안에서 내용이 바뀔 때도)
  useLayoutEffect(() => {
    const body = bodyRef.current
    if (!open || !body || reduced()) return
    const items = Array.from(body.children)
    const tw = gsap.fromTo(items, { y: 14, opacity: 0 }, {
      y: 0, opacity: 1, duration: 0.42, stagger: 0.045, ease: 'power2.out',
      delay: firstBodyRef.current ? 0.12 : 0, clearProps: 'transform,opacity',
    })
    firstBodyRef.current = false
    const safety = ensure([tw], 1400)
    return () => window.clearTimeout(safety)
  }, [open, title])

  // 휴대폰: 손잡이를 아래로 끌어 닫기
  function onGrabDown(e: React.PointerEvent<HTMLDivElement>) {
    const panel = panelRef.current
    if (!panel || wide()) return
    const startY = e.clientY
    let dy = 0
    const target = e.currentTarget
    target.setPointerCapture(e.pointerId)
    const move = (ev: PointerEvent) => {
      dy = Math.max(0, ev.clientY - startY)
      gsap.set(panel, { y: dy })
    }
    const up = () => {
      target.removeEventListener('pointermove', move)
      target.removeEventListener('pointerup', up)
      target.removeEventListener('pointercancel', up)
      if (dy > 110) {
        gsap.set(panel, { y: 0, yPercent: (dy / panel.offsetHeight) * 100 })
        requestClose()
      } else {
        gsap.to(panel, { y: 0, duration: 0.35, ease: 'back.out(2)', clearProps: 'transform' })
      }
    }
    target.addEventListener('pointermove', move)
    target.addEventListener('pointerup', up)
    target.addEventListener('pointercancel', up)
  }

  if (!open || typeof document === 'undefined') return null

  return createPortal(
    <div ref={overlayRef} className={s.overlay} onClick={(e) => { if (e.target === e.currentTarget) requestClose() }}>
      <div ref={panelRef} className={s.panel} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className={s.grabZone} onPointerDown={onGrabDown} aria-hidden="true">
          <div className={s.grab} />
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
          <h2 id={titleId} style={{ flex: 1, fontFamily: 'var(--font-serif)', fontSize: 21, fontWeight: 700, color: 'var(--white)', margin: '8px 0 0', lineHeight: 1.35, wordBreak: 'keep-all' }}>
            {title}
          </h2>
          <button ref={closeRef} type="button" onClick={requestClose} aria-label="닫기" className={s.focusable}
            style={{ flexShrink: 0, width: 44, height: 44, borderRadius: 22, border: 'none', background: '#E6E4DA', color: 'var(--white)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div ref={bodyRef}>{children}</div>
      </div>
    </div>,
    document.body,
  )
}
