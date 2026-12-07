import type { Metadata } from 'next'
import { LAST_UPDATED } from '@/lib/last-updated'
import Link from 'next/link'
import PageJsonLd from '@/components/seo/PageJsonLd'
import { serializeJsonLd } from '@/lib/seo'
import { SITE_URL } from '@/lib/constants'
import { wonOf } from '@/lib/class-price'
import { CLASSES } from '@/lib/classes'

/** 정원·회당 시간은 lib/classes.ts에서 읽는다 — 손으로 옮겨 적지 않는다 (2026-10-11 AEO F03) */
const classOf = (nameKo: string) => {
  const c = CLASSES.find((x) => x.nameKo === nameKo)
  if (!c) throw new Error(`faq: lib/classes.ts에 «${nameKo}» 없음`)
  return c
}
const FAQ_BASIC = classOf('베이직 클래스')
const FAQ_MEISNER = classOf('마이즈너 테크닉 정규 클래스')
const FAQ_REEL = classOf('출연영상 클래스')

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

const faqs = [
  {
    q: '진짜 생초보인데 배우가 될 수 있나요?',
    a: '연기 경험이 없어도 괜찮습니다. 마이즈너 테크닉은 \'반응\'을 훈련하는 방식이라, 기존에 배운 습관이 없는 분이 오히려 더 빠르게 체화되는 경우가 많습니다. 취미로 가볍게 시작하고 싶은 분을 위해 베이직 클래스도 별도로 운영하고 있습니다. 상담에서 본인 상황에 맞는 트랙을 함께 찾아드립니다.',
  },
  {
    q: '다른 연기학원과 KD4의 차이는 무엇인가요?',
    // 근거 없는 «일반 학원 평균» 비교는 뺐다 — KD4 실제 조건만 (2026-10-11 AEO F03)
    a: `KD4는 수강 목적에 따라 과정을 나누고 소수정예로 운영합니다. 베이직 클래스는 정원 ${FAQ_BASIC.capacity}·회당 ${FAQ_BASIC.duration}, 마이즈너 테크닉 정규 클래스는 정원 ${FAQ_MEISNER.capacity}·회당 ${FAQ_MEISNER.duration}, 출연영상 클래스는 정원 ${FAQ_REEL.capacity}·회당 ${FAQ_REEL.duration}입니다. 현역 배우·전문 액팅 코치가 직접 지도하며, 수업 외에도 출연영상 제작과 캐스팅 연계까지 하나의 시스템으로 운영합니다.`,
  },
  {
    q: '마이즈너 테크닉이 카메라 연기에 왜 유리한가요?',
    href: '/meisner-technique-class', linkLabel: '마이즈너 정규반 훈련 과정',
    a: '마이즈너 테크닉은 과장 없이 미세한 반응으로 진실을 담는 방식입니다. 무대 연기와 달리 클로즈업 카메라 앞에서 오히려 더 강력합니다. 상대에게 정직하게 반응하는 훈련을 통해 가짜 감정 습관을 해체하고, 억지로 짜내는 감정 없이 살아있는 연기를 만들어냅니다.',
  },
  {
    q: '수업료는 얼마인가요?',
    a: `클래스별로 다릅니다. 베이직 클래스 월 ${wonOf('베이직 클래스')}, 마이즈너 테크닉 정규 클래스 월 ${wonOf('마이즈너 테크닉 정규 클래스')}(4개월 코스), 출연영상 클래스 월 ${wonOf('출연영상 클래스')}(3개월 코스)입니다. 일시납 패키지 선택 시 10만원 추가 할인이 있으며, 재수강·앰배서더 등 다양한 할인 혜택도 운영합니다. 상담 시 자세히 안내드립니다.`,
  },
  {
    q: '체험할 수 있는 방법이 있나요?',
    // 체험(오픈클래스)은 현재 운영 근거가 확인될 때까지 약속하지 않는다 — 확정된 무료 상담만 (2026-10-11 AEO F04)
    a: '현재 수업 내용·일정·등록 조건은 무료 상담으로 안내받으실 수 있습니다. 상담만 받고 돌아가셔도 괜찮습니다. 별도 체험 수업(오픈클래스)의 모집 여부와 참여 조건은 상담 때 안내해 드립니다.',
  },
  {
    q: '오디션 준비를 도와주나요?',
    href: '/audition-technique-class#practice-example', linkLabel: '오디션 독백 연습 예시',
    a: '네. 오디션 테크닉 클래스를 별도로 운영하며, 독백 만들기·오디션 테크닉 코칭과 함께 독백 영상 촬영도 제공합니다. 이상원 캐스팅 디렉터와의 공식 협업을 통한 정기 오디션 연계도 진행합니다.',
  },
  {
    q: '출연영상 제작도 해주나요?',
    href: '/reel-production-class#portfolio', linkLabel: '출연영상 클래스 완성작 보기',
    a: '네. 장면 코칭을 받고 배우에게 맞춘 시나리오로 영화팀과 촬영합니다. 촬영한 장면은 후반 편집을 거쳐 한 편의 출연영상으로 완성됩니다.',
  },
  {
    q: '나이 제한이 있나요?',
    a: '성인 취미 연기부터 입시·경력 배우까지 연령 제한은 없습니다. 지망생부터 직장인, 경력 배우까지 다양한 연령대가 함께 훈련합니다.',
  },
  {
    q: '직장인도 수강 가능한가요?',
    a: '가능합니다. 평일 저녁·주말 클래스 중심으로 운영하며(월~토 10:00–22:00, 일요일 휴무), 마이즈너 정규·출연영상은 회당 4시간, 베이직은 매주 토요일 회당 3시간입니다. 기수별 정확한 요일은 상담 시 안내드립니다.',
  },
  {
    q: '레피티션이란 무엇인가요?',
    a: '마이즈너 테크닉의 핵심 훈련법입니다. 두 명이 짧은 대사를 반복하며 상대의 미세한 변화에 반응하는 훈련으로, 머리로 연기하는 습관을 벗고 본능을 회복하는 훈련입니다. 레피티션 3단계로 시작해 Activity & Door 훈련으로 확장됩니다. 감정을 혼자 만들지 않고 상대에게서 촉발된 충동에 반응하는 것이 핵심입니다.',
  },
  {
    q: '배우 DB 등록은 어떻게 하나요?',
    a: 'KD4 멤버는 프로필을 등록하면 바로 배우 DB에 공개됩니다. 사진·필모그래피·출연영상을 포함한 프로필이 kd4.club 배우 DB에 올라가며, 캐스팅 관계자가 실제로 조회합니다.',
  },
  {
    q: '촬영 경험이 없어도 되나요?',
    a: '물론입니다. 카메라 앞에서 자연스러운 연기를 만들어가는 것 자체가 KD4 훈련의 목적입니다. 연기 경험 없이 처음부터 함께 시작합니다.',
  },
  {
    q: '독백은 어떤 것을 준비해야 하나요?',
    a: '오디션 목적에 따라 달라집니다. KD4에서는 개인 분석 후 적합한 독백 선택을 함께 도와드립니다. 억지로 감정을 짜내는 독백보다 상황에 집중하는 방식이 카메라에 더 잘 담깁니다.',
  },
  {
    q: '감정 연기를 잘하려면 어떻게 해야 하나요?',
    a: '마이즈너 테크닉의 핵심은 감정을 혼자 만들어내는 것이 아니라 상대방에게 집중하여 순간의 충동에 반응하는 것입니다. 억지로 짜내는 감정이 아니라 상대방과의 관계 속에서 살아나는 연기를 훈련합니다.',
  },
  {
    q: '캐스팅 디렉터와 연결해주나요?',
    a: '네. 이상원 캐스팅 디렉터와 공식 협업하며 정기 오디션 및 캐스팅을 연계합니다. 누적 캐스팅 연계 100건 이상이 이뤄졌습니다. kd4.club 배우 DB를 통해 캐스팅팀이 직접 배우를 조회합니다.',
  },
  {
    q: '입시 준비생도 다닐 수 있나요?',
    a: 'KD4는 입시 전문 학원이 아닙니다. 배우로서의 장기적 성장을 원하는 분, 실제 현장에서 통하는 연기를 배우고 싶은 분에게 맞습니다.',
  },
  {
    q: '마이즈너 테크닉 훈련은 어떻게 구성되나요?',
    a: '마이즈너 테크닉은 레피티션(반복 훈련) 3단계를 기반으로 시작합니다. KD4 클래스 구조는 STEP 1(베이직·마이즈너 정규·출연영상·오디션 테크닉) → STEP 2(수료 멤버 클래스) → STEP 3(액터스 리더)으로 이어지며, 오디션 테크닉 클래스는 이수 조건 없이 바로 신청할 수 있습니다. 레피티션 외에도 Activity & Door, Emotional Preparation 등을 단계별로 훈련합니다.',
  },
  {
    q: 'KD4에 다닌 배우들이 실제로 캐스팅된 사례가 있나요?',
    a: '네. KD4 멤버들이 Disney+ 무빙, Netflix 중증외상센터, tvN 금쪽같은 내 스타 등 드라마·영화·CF에 실제 출연했습니다. 누적 100건 이상의 캐스팅 연계 실적이 있으며, kd4.club 배우 DB에서 필모그래피를 직접 확인할 수 있습니다.',
  },
  {
    q: '수업은 몇 명이 함께 하나요?',
    a: `클래스별로 다르지만 소수정예로 운영합니다. 마이즈너 테크닉 정규 클래스는 정원 ${FAQ_MEISNER.capacity}, 출연영상 클래스는 정원 ${FAQ_REEL.capacity}, 베이직 클래스는 정원 ${FAQ_BASIC.capacity}입니다. 인원이 적어 회차마다 한 사람이 직접 해 보고 피드백을 받는 시간이 충분합니다.`,
  },
  {
    q: '등록하려면 어떻게 하면 되나요?',
    a: 'kd4.club/join에서 클래스를 선택하고 연락처를 남기면 24시간 이내 SMS로 연락드립니다. 카카오 채널(pf.kakao.com/_ximxdqn) 또는 인스타그램(@kd4actingstudio) DM으로 문의하셔도 됩니다.',
  },
]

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
