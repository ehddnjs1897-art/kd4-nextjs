import Link from 'next/link'

// 자주 묻는 질문 목록 — 네이티브 <details>/<summary> (JS 없음, 답변 전문이 정적 HTML에 그대로 노출)
// /faq 페이지의 2026-07-23 전환 방식과 같은 마크업·디자인. useState 아코디언(FaqAccordion)은 답변을
// 숨겨 검색엔진·AI 크롤러 가독성이 낮으므로, FAQPage 스키마와 짝을 이루는 화면에는 이 컴포넌트를 쓴다 (2026-12-07 홈 FAQ)
export type FaqDetailsItem = { q: string; a: string; href?: string; linkLabel?: string }

export default function FaqDetails({ items }: { items: FaqDetailsItem[] }) {
  return (
    <div>
      <style>{`
        .faq-item summary { list-style: none; }
        .faq-item summary::-webkit-details-marker { display: none; }
        .faq-item summary::marker { content: ''; }
        .faq-item[open] .faq-q { color: var(--navy); }
        .faq-item[open] .faq-chevron { transform: rotate(180deg); color: var(--navy); }
      `}</style>
      {items.map((item, i) => (
        <details key={i} className="faq-item" style={{ borderBottom: '1px solid var(--border)' }}>
          <summary
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              width: '100%',
              padding: '22px 0',
              cursor: 'pointer',
              textAlign: 'left',
              gap: '16px',
            }}
          >
            <span
              className="faq-q"
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '1rem',
                fontWeight: 600,
                color: 'var(--black)',
                lineHeight: 1.55,
                transition: 'color 0.2s',
              }}
            >
              {item.q}
            </span>
            <svg
              aria-hidden="true"
              className="faq-chevron"
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              style={{ flexShrink: 0, color: 'var(--gray)', transition: 'transform 0.25s ease, color 0.2s' }}
            >
              <path d="M5 8l5 5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </summary>
          <div style={{ paddingBottom: '20px' }}>
            <p
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '0.95rem',
                color: 'var(--secondary)',
                lineHeight: 1.8,
                margin: 0,
              }}
            >
              {item.a}
            </p>
            {item.href && <Link href={item.href} style={{ textDecoration: 'underline' }}>{item.linkLabel}</Link>}
          </div>
        </details>
      ))}
    </div>
  )
}
