import type { Metadata } from 'next'
import { LAST_UPDATED } from '@/lib/last-updated'
import Link from 'next/link'
import PageJsonLd from '@/components/seo/PageJsonLd'
import { serializeJsonLd } from '@/lib/seo'
import { SITE_URL } from '@/lib/constants'
import { FAQS as faqs } from '@/lib/faq-data'


export const metadata: Metadata = {
  // layout.tsx 템플릿('%s | KD4 액팅 스튜디오')이 사이트명을 붙이므로 여기엔 페이지명만
  // — 'FAQ | KD4 액팅 스튜디오'로 넣으면 사이트명이 2번 붙음 (7/10 점검 발견·수정)
  title: '연기학원 FAQ — 수업료·직장인 수강·마이즈너',
  description:
    '연기 훈련, 배우 되는 법, KD4 수업에 대해 자주 묻는 질문과 답변입니다. 마이즈너 테크닉, 오디션 준비, 수업료, 무료 상담까지 한 번에 확인하세요.',
  robots: { index: true, follow: true },
  alternates: { canonical: `${SITE_URL}/faq` },
  keywords: [
    'KD4 FAQ', '연기학원 자주묻는질문', '마이즈너 테크닉 설명', '연기 수업료',
    '무료 상담', '배우 되는 법', '오디션 준비', '연기 초보', '카메라 연기',
    '신촌 연기학원 FAQ', '레피티션이란', '출연영상 제작',
  ],
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/faq`,
    title: 'FAQ | KD4 액팅 스튜디오',
    description: '연기 훈련, 배우 되는 법, KD4 수업에 대해 자주 묻는 질문과 답변입니다.',
    locale: 'ko_KR',
    siteName: 'KD4 액팅 스튜디오',
    images: [{ url: `${SITE_URL}/og-heart.jpg`, width: 1200, height: 630, alt: 'KD4 액팅 스튜디오' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FAQ | KD4 액팅 스튜디오',
    description: '연기 훈련, 배우 되는 법, KD4 수업에 대해 자주 묻는 질문과 답변입니다.',
    images: [{ url: `${SITE_URL}/og-heart.jpg`, width: 1200, height: 630, alt: 'KD4 액팅 스튜디오' }],
  },
}


// 최종 수정일 — FAQ 문항·답변 내용을 실제로 고칠 때마다 이 날짜를 갱신할 것.
// (자동 NOW 금지 — 내용 변화 없이 매일 "갱신됨" 거짓 신호를 주면 검색·AI 엔진 신뢰도 하락,
//  sitemap.ts lastModified와 같은 원칙. 2026-07-10 대표 지시로 화면+스키마 동시 표기)
const FAQ_UPDATED = LAST_UPDATED.faq
const [fy, fm, fd] = FAQ_UPDATED.split('-')
const FAQ_UPDATED_LABEL = `${fy}년 ${Number(fm)}월 ${Number(fd)}일`

// Schema.org FAQPage JSON-LD
const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  '@id': `${SITE_URL}/faq#faqpage`,
  url: `${SITE_URL}/faq`,
  name: 'KD4 액팅 스튜디오 자주 묻는 질문',
  inLanguage: 'ko',
  datePublished: '2026-07-10',
  dateModified: FAQ_UPDATED,
  isPartOf: { '@type': 'WebSite', url: SITE_URL },
  mainEntity: faqs.map(item => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.a,
    },
  })),
}

// BreadcrumbList JSON-LD
const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: '홈', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'FAQ', item: `${SITE_URL}/faq` },
  ],
}

export default function FaqPage() {
  return (
    <>
      {/* JSON-LD: FAQPage + BreadcrumbList */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />

      <main id="main-content" style={{ background: 'var(--bg)', minHeight: '100vh' }}>
        {/* 헤더 섹션 */}
        <section
          style={{
            paddingTop: '120px',
            paddingBottom: '64px',
            paddingLeft: '24px',
            paddingRight: '24px',
            textAlign: 'center',
          }}
        >
          {/* 브레드크럼 */}
          <nav aria-label="브레드크럼" style={{ marginBottom: '32px' }}>
            <ol
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '8px',
                listStyle: 'none',
                margin: 0,
                padding: 0,
              }}
            >
              <li>
                <Link
                  href="/"
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.8rem',
                    color: 'var(--gray)',
                    textDecoration: 'none',
                  }}
                >
                  홈
                </Link>
              </li>
              <li aria-hidden="true" style={{ color: 'var(--gray)', fontSize: '0.75rem' }}>›</li>
              <li>
                <span
                  aria-current="page"
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.8rem',
                    color: 'var(--navy)',
                    fontWeight: 600,
                  }}
                >
                  FAQ
                </span>
              </li>
            </ol>
          </nav>

          {/* 타이틀 */}
          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '0.8rem',
              fontWeight: 700,
              letterSpacing: '0.18em',
              color: 'var(--navy)',
              textTransform: 'uppercase',
              marginBottom: '16px',
            }}
          >
            FAQ
          </p>
          <h1
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(2rem, 5vw, 3rem)',
              fontWeight: 700,
              color: 'var(--black)',
              lineHeight: 1.25,
              marginBottom: '20px',
            }}
          >
            자주 묻는 질문
          </h1>
          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '1rem',
              color: 'var(--secondary)',
              lineHeight: 1.75,
              maxWidth: '520px',
              margin: '0 auto',
            }}
          >
            연기 훈련, 배우 되는 법, KD4 수업에 대한 궁금증을 정리했습니다.
            <br />
            더 궁금한 점은 무료 상담으로 직접 물어보세요.
          </p>
          {/* 최종 수정일 — 검색·AI 엔진의 정보 신선도 신호 (2026-07-10 대표 지시) */}
          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '0.78rem',
              color: 'var(--gray)',
              marginTop: '20px',
            }}
          >
            최종 수정일: <time dateTime={FAQ_UPDATED}>{FAQ_UPDATED_LABEL}</time>
          </p>
        </section>

        {/* FAQ 아코디언 — 서버 정적 렌더 (2026-07-23 전환)
            기존 클라이언트 컴포넌트(useState 아코디언)는 답변이 display:none으로 숨겨져
            검색엔진·AI 크롤러 가독성이 낮았음. 네이티브 <details>/<summary>로 전환:
            JS 없이 정적 HTML에 질문·답변 전문이 노출되고, 접기/펼치기는 브라우저 기본 동작.
            디자인(폰트·색·간격·셰브런)은 기존 FaqAccordion과 동일하게 유지. */}
        <section
          style={{
            maxWidth: '860px',
            margin: '0 auto',
            padding: '0 24px 80px',
          }}
        >
          <style>{`
            .faq-item summary { list-style: none; }
            .faq-item summary::-webkit-details-marker { display: none; }
            .faq-item summary::marker { content: ''; }
            .faq-item[open] .faq-q { color: var(--navy); }
            .faq-item[open] .faq-chevron { transform: rotate(180deg); color: var(--navy); }
          `}</style>
          <div style={{ maxWidth: '780px', margin: '0 auto' }}>
            {faqs.map((item, i) => (
              <details
                key={i}
                className="faq-item"
                style={{ borderBottom: '1px solid var(--border)' }}
              >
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
                    style={{
                      flexShrink: 0,
                      color: 'var(--gray)',
                      transition: 'transform 0.25s ease, color 0.2s',
                    }}
                  >
                    <path
                      d="M5 8l5 5 5-5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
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
                      whiteSpace: 'pre-line', // 답변 안의 줄바꿈을 그대로 보여 준다 (2026-12-10)
                    }}
                  >
                    {item.a}
                  </p>
                  {item.href && <Link href={item.href} style={{ textDecoration: 'underline' }}>{item.linkLabel}</Link>}
                </div>
              </details>
            ))}
          </div>
        </section>

        {/* 하단 CTA */}
        <section
          style={{
            background: 'var(--bg2)',
            borderTop: '1px solid var(--border)',
            padding: '64px 24px',
            textAlign: 'center',
          }}
        >
          <h2
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(1.4rem, 3vw, 1.9rem)',
              fontWeight: 700,
              color: 'var(--black)',
              marginBottom: '12px',
            }}
          >
            직접 물어보는 것이 가장 빠릅니다
          </h2>
          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '0.95rem',
              color: 'var(--secondary)',
              marginBottom: '32px',
              lineHeight: 1.7,
            }}
          >
            무료 상담에서 커리큘럼·일정·등록 조건과 체험 수업 가능 여부를 먼저 확인해 보세요.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link
              href="/join"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '14px 32px',
                background: 'var(--navy)',
                color: '#ffffff',
                fontFamily: 'var(--font-sans)',
                fontSize: '0.9rem',
                fontWeight: 700,
                borderRadius: 'var(--radius)',
                letterSpacing: '0.05em',
                textDecoration: 'none',
                transition: 'background 0.2s',
              }}
            >
              무료 상담 신청
            </Link>
            <Link
              href="/classes"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '14px 32px',
                background: 'transparent',
                color: 'var(--navy)',
                border: '1px solid var(--navy)',
                fontFamily: 'var(--font-sans)',
                fontSize: '0.9rem',
                fontWeight: 700,
                borderRadius: 'var(--radius)',
                letterSpacing: '0.05em',
                textDecoration: 'none',
                transition: 'background 0.2s, color 0.2s',
              }}
            >
              클래스 소개 보기
            </Link>
          </div>
        </section>
      </main>
    </>
  )
}
