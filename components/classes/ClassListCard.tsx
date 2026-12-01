import type { ReactNode } from 'react'

export type ListRow = {
  /** 왼쪽 칸 — 비우면 01·02… 순번. 순서가 없는 내용은 «정원»·«일정» 같은 짧은 이름표를 넣는다 */
  n?: string
  /** 굵은 한 줄 */
  h: ReactNode
  /** 굵은 줄 아래 작은 보충 한 줄(없어도 됨) */
  d?: ReactNode
}

/**
 * 수업 페이지 공통 «목록 카드» — 오디션 테크닉 A to Z 카드 모양 (2026-12-01 대표 «텍스트로 가급적 적지 말고 이렇게 보기 좋게»)
 * 이름표(작은 남색) → 제목 → 한 줄 소개 → 구분선 → 왼쪽 번호/이름표 + 오른쪽 굵은 글
 * 긴 문단 대신 이 카드에 한 줄씩 나눠 담는다.
 */
export default function ClassListCard({
  label,
  title,
  lead,
  rows,
  bg = 'var(--bg2)',
  labelWidth = 68,
  children,
}: {
  label?: string
  title?: ReactNode
  lead?: ReactNode
  rows: ListRow[]
  /** 섹션 배경과 같은 색이면 카드가 묻히므로 반대 톤을 넘긴다 */
  bg?: string
  /** 왼쪽 칸 너비(px) — 이름표가 길면 넓힌다 */
  labelWidth?: number
  /** 목록 아래 덧붙일 내용(버튼·작은 안내) */
  children?: ReactNode
}) {
  const hasHeader = Boolean(label || title || lead)
  return (
    <article style={{ background: bg, border: '1px solid var(--border)', borderRadius: '12px', padding: 'clamp(20px, 3.5vw, 28px)', textAlign: 'left' }}>
      {hasHeader && (
        <header style={{ marginBottom: '14px', paddingBottom: '12px', borderBottom: '1px solid var(--border)' }}>
          {label && (
            <p lang="en" style={{ fontFamily: 'var(--font-display)', fontSize: '0.75rem', letterSpacing: '0.12em', color: 'var(--navy)', fontWeight: 700, marginBottom: '6px' }}>
              {label}
            </p>
          )}
          {title && (
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', fontWeight: 700, marginBottom: lead ? '8px' : 0, wordBreak: 'keep-all' }}>{title}</h3>
          )}
          {lead && <p style={{ fontSize: '0.88rem', color: 'var(--gray-light)', lineHeight: 1.75, wordBreak: 'keep-all', margin: 0 }}>{lead}</p>}
        </header>
      )}
      <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {rows.map((r, i) => (
          <li key={i} style={{ display: 'grid', gridTemplateColumns: `${labelWidth}px 1fr`, gap: '12px', alignItems: 'start' }}>
            <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', fontWeight: 700, color: 'var(--navy)', paddingTop: '3px', wordBreak: 'keep-all' }}>
              {r.n ?? String(i + 1).padStart(2, '0')}
            </span>
            <span>
              <strong style={{ display: 'block', fontFamily: 'var(--font-sans)', fontSize: '0.95rem', fontWeight: 700, color: '#111', marginBottom: r.d ? '3px' : 0, wordBreak: 'keep-all' }}>{r.h}</strong>
              {r.d && <span style={{ display: 'block', fontSize: '0.85rem', color: 'var(--gray-light)', lineHeight: 1.7, wordBreak: 'keep-all' }}>{r.d}</span>}
            </span>
          </li>
        ))}
      </ol>
      {children}
    </article>
  )
}
