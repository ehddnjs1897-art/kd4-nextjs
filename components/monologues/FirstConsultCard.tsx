'use client'

import { useEffect, useRef } from 'react'
import JoinCTALink from '@/components/join/JoinCTALink'
import { observeFirstCard, rememberFirstCard } from '@/lib/monologue-consult'

export default function FirstConsultCard() {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    if (ref.current) return observeFirstCard(ref.current)
  }, [])
  return (
    <aside ref={ref} aria-label="오디션 테크닉 수업 안내" style={{
      background: 'var(--cream, #fcfaf2)', color: 'var(--navy)', padding: '20px 16px 10px',
      borderTop: '5px solid var(--navy)', borderRadius: 'var(--radius)', minWidth: 0,
      display: 'flex', flexDirection: 'column', wordBreak: 'keep-all',
    }}>
      <span style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em' }}>KD4 · AUDITION TECHNIQUE</span>
      <strong style={{ fontSize: '1.22rem', lineHeight: 1.4, marginTop: 12 }}>오디션에 어떤 독백을 가져갈까?</strong>
      <p style={{ fontSize: '0.9rem', lineHeight: 1.65, margin: '10px 0 18px', color: 'var(--text-warm)' }}>
        내게 맞는 독백을 고르고 모의 오디션에서 직접 해보는 수업입니다.
      </p>
      {(['direct', 'class'] as const).map(route => {
        const primary = route === 'direct'
        const label = primary ? '무료 수업 상담 신청' : '오디션 테크닉 수업 보기'
        return (
          <JoinCTALink key={route} href={primary ? '/audition-technique-class#form' : '/audition-technique-class'}
            location={`mono_first_${route}`} label={label} fireLead
            onClick={e => {
              if (!e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) rememberFirstCard(route)
            }}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center',
              minHeight: primary ? 50 : 44, padding: '8px 6px', marginTop: primary ? 'auto' : 4,
              background: primary ? 'var(--navy)' : 'transparent', color: primary ? '#fff' : 'var(--navy)',
              fontSize: primary ? '0.95rem' : '0.85rem', fontWeight: 700, borderRadius: 'var(--radius)',
              textDecoration: primary ? 'none' : 'underline', textUnderlineOffset: 3,
            }}>
            {label}
          </JoinCTALink>
        )
      })}
    </aside>
  )
}
