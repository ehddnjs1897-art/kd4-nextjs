import Link from 'next/link'
import { HIDDEN_CLASS_PATHS } from '@/lib/classes'

type CrossLink = { href: string; label: string }

const linkStyle: React.CSSProperties = {
  fontSize: '0.9rem',
  color: 'var(--navy)',
  textDecoration: 'none',
  fontWeight: 600,
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: 44,
}

/**
 * 클래스 페이지 맨 아래 «관련 페이지» 링크 — 6개 클래스 페이지 공통 모양 (2026-12-01 대표 «링크 모양 통일»)
 * 순서: ← 전체 클래스 보기 → 다른 클래스(→ 표시) → 그 밖의 페이지
 */
export default function ClassCrossLinks({ classes, extras = [] }: { classes: CrossLink[]; extras?: CrossLink[] }) {
  return (
    <section aria-label="관련 페이지 바로가기" style={{ padding: '32px 24px', background: 'var(--bg2)', borderTop: '1px solid var(--border)', textAlign: 'center' }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'center', gap: '0 24px', flexWrap: 'wrap' }}>
        <Link href="/classes" style={linkStyle}>
          <span aria-hidden="true">← </span>전체 클래스 보기
        </Link>
        {classes.filter((l) => !HIDDEN_CLASS_PATHS.includes(l.href)).map((l) => (
          <Link key={l.href} href={l.href} style={linkStyle}>
            {l.label} <span aria-hidden="true">→</span>
          </Link>
        ))}
        {extras.map((l) => (
          <Link key={l.href} href={l.href} style={linkStyle}>
            {l.label}
          </Link>
        ))}
      </div>
    </section>
  )
}
