import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { CLASSES, DIRECTOR } from '@/lib/classes'
import { MEISNER_FAQ } from '@/lib/landing-faqs'
import PageJsonLd from '@/components/seo/PageJsonLd'
import { LAST_UPDATED } from '@/lib/last-updated'
import JoinCTALink from '@/components/join/JoinCTALink'
import { buildBreadcrumb, buildFaqPage, buildCourseFromClass, buildWebPage } from '@/lib/seo-schemas'
import { SITE_URL } from '@/lib/constants'
import { MEISNER_CURRICULUM as CURRICULUM_MONTHS, MEISNER_QUOTES as OPEN_CLASS_QUOTES } from '@/lib/class-landing-content'
import ClassListCard from '@/components/classes/ClassListCard'
import ClassSpecCard from '@/components/classes/ClassSpecCard'
import ClassCrossLinks from '@/components/classes/ClassCrossLinks'

const FaqAccordion = dynamic(() => import('@/components/join/FaqAccordion'))
const JoinForm = dynamic(() => import('@/components/contact/JoinForm'))
const YouTubeFacade = dynamic(() => import('@/components/youtube/YouTubeFacade'))

const PAGE_URL = `${SITE_URL}/meisner-technique-class`

const MAIN_CLASS = CLASSES.find((c) => c.nameKo === '마이즈너 테크닉 정규 클래스')!

export const metadata: Metadata = {
  title: '마이즈너 테크닉 정규 클래스 — 4개월·정원 8명',
  description:
    '마이즈너 Repetition 훈련으로 억지 감정 없이 살아있는 연기를 만듭니다. 권동원 대표 직강, 4개월 코스, 정원 8명 소수정예. 감정 해방·독백. 서울 신촌 이대역 도보 3분.',
  keywords: [
    '마이즈너 테크닉',
    '마이즈너 테크닉 정규 클래스',
    'KD4 마이즈너 클래스',
    '신촌 마이즈너 테크닉',
    '연기 입문',
    '연기학원 신촌',
    '연기하지 않는 연기',
  ],
  robots: { index: true, follow: true },
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: 'website',
    url: PAGE_URL,
    title: '마이즈너 테크닉 정규 클래스 — KD4 액팅 스튜디오',
    description: '권동원 대표 직강, 4개월 코스, 정원 8명 소수정예. Repetition 훈련으로 억지 감정 없는 살아있는 연기를 만듭니다.',
    images: [{ url: `${SITE_URL}/og-heart.jpg`, width: 1200, height: 630, alt: '마이즈너 테크닉 정규 클래스 — KD4 액팅 스튜디오', type: 'image/jpeg' }],
    locale: 'ko_KR',
    siteName: 'KD4 액팅 스튜디오',
  },
  twitter: {
    card: 'summary_large_image',
    title: '마이즈너 테크닉 정규 클래스 — KD4',
    description: '권동원 대표 직강, 4개월 코스, 정원 8명. Repetition 훈련으로 억지 감정 없는 살아있는 연기.',
    images: [{ url: `${SITE_URL}/og-heart.jpg`, width: 1200, height: 630, alt: '마이즈너 테크닉 정규 클래스 — KD4 액팅 스튜디오', type: 'image/jpeg' }],
  },
}


/** 비교표 — 출처 없는 «일반 학원 평균» 대신 KD4 안의 두 입문 경로를 실제 조건으로 비교 (2026-10-11 AEO F03).
 *  정원·시간·코치는 lib/classes.ts, «이런 분께»는 /classes·홈 카드와 같은 문장 */
const BASIC_CLASS = CLASSES.find((c) => c.nameKo === '베이직 클래스')!
const COMPARISON_ROWS = [
  { label: '이런 분께', basic: '취미로 연기를 시작하고 싶은 분', meisner: '제대로 배우 훈련을 받고 싶은 분' },
  { label: '정원', basic: BASIC_CLASS.capacity, meisner: MAIN_CLASS.capacity },
  { label: '회당 수업 시간', basic: BASIC_CLASS.duration, meisner: MAIN_CLASS.duration },
  { label: '지도', basic: BASIC_CLASS.instructor ?? '', meisner: MAIN_CLASS.instructor ?? '' },
]






export default function MeisnerPage() {
  return (
    <div style={{ paddingTop: '80px', background: 'var(--bg)', minHeight: '100vh', color: '#111111' }}>
      <PageJsonLd
        schemas={[
          buildBreadcrumb([
            { name: '홈', url: SITE_URL },
            { name: '클래스', url: `${SITE_URL}/classes` },
            { name: '마이즈너 테크닉 정규 클래스', url: PAGE_URL },
          ]),
          buildWebPage({
            type: 'ItemPage',
            idPath: '/meisner-technique-class#webpage',
            url: PAGE_URL,
            name: '마이즈너 테크닉 정규 클래스 — KD4 액팅 스튜디오',
            description: '마이즈너 테크닉으로 훈련하는 소수정예 연기 클래스. 권동원 대표 직강.',
            mainEntity: { '@id': `${PAGE_URL}#course-meisner-technique-class` },
            dateModified: LAST_UPDATED.meisner,
            speakableCssSelectors: ['h1', '.section-desc', '.faq-answer'],
          }),
          buildCourseFromClass(MAIN_CLASS, { url: PAGE_URL, image: `${SITE_URL}/og-heart.jpg` }),
          buildFaqPage(MEISNER_FAQ, PAGE_URL),
          {
            '@context': 'https://schema.org',
            '@type': 'VideoObject',
            '@id': `${PAGE_URL}#video-meisner-intro`,
            // KD4가 만든 영상이 아니라 방송사 클립(참고 영상) — 소유권 오인 방지로 publisher 미기재.
            // uploadDate는 유튜브 공개 페이지의 실제 업로드일 실측값 (2026-08-30 GSC 'uploadDate 누락' 해소)
            name: '[MBC 라디오스타] 김재화 마이즈너 레피티션 특강 (참고 영상)',
            uploadDate: '2025-03-05T07:28:04-08:00',
            description: '배우 김재화가 방송에서 소개한 마이즈너 레피티션 훈련 장면. 연기하지 않는 연기, 진짜 반응을 훈련하는 방식을 보여주는 참고 영상입니다.',
            thumbnailUrl: 'https://i.ytimg.com/vi/6crvxRnBerk/hqdefault.jpg',
            contentUrl: 'https://www.youtube.com/watch?v=6crvxRnBerk',
            embedUrl: 'https://www.youtube.com/embed/6crvxRnBerk',
            inLanguage: 'ko',
          },
          {
            '@context': 'https://schema.org',
            '@type': 'DefinedTerm',
            '@id': `${PAGE_URL}#term-meisner`,
            name: '마이즈너 테크닉',
            alternateName: 'Meisner Technique',
            description: 'Sandy Meisner가 개발한 배우 훈련 방법론. "상대방이 하는 것 위에서 살아있는 것"을 핵심 원리로 하며, Repetition·Activity & Door·Emotional Preparation 세 가지 훈련으로 억지 감정 없이 진짜 반응하는 연기를 만든다.',
            url: PAGE_URL,
            sameAs: 'https://en.wikipedia.org/wiki/Meisner_technique',
          },
        ]}
      />

      {/* HERO */}
      <section aria-label="마이즈너 테크닉 정규 클래스 소개" style={{ padding: 'clamp(72px, 12vw, 110px) 24px clamp(48px, 9vw, 80px)', background: 'var(--navy)', color: '#fff', textAlign: 'center' }}>
        <div className="container">
          <p className="section-eyebrow" lang="en" style={{ color: 'rgba(255,255,255,0.75)', marginBottom: '16px' }}>
            STEP 01 · MEISNER TECHNIQUE
          </p>
          <h1 className="section-title-serif" style={{ color: '#fff', fontSize: 'clamp(1.7rem, 4.5vw, 2.8rem)', lineHeight: 1.35, marginBottom: '16px', maxWidth: '720px', margin: '0 auto 16px', wordBreak: 'keep-all' }}>
            마이즈너 테크닉 정규 클래스
          </h1>
          <p style={{ fontSize: 'clamp(0.95rem, 2.6vw, 1.05rem)', color: 'rgba(255,255,255,0.86)', lineHeight: 1.7, marginBottom: '8px', maxWidth: '560px', margin: '0 auto 8px', wordBreak: 'keep-all', fontStyle: 'italic' }}>
            &ldquo;{MAIN_CLASS.quote}&rdquo;
          </p>
          <p style={{ fontSize: 'clamp(0.85rem, 2.2vw, 0.95rem)', color: 'rgba(255,255,255,0.75)', marginBottom: '32px', letterSpacing: '0.03em' }}>
            정원 {MAIN_CLASS.capacity} · {MAIN_CLASS.course} · {MAIN_CLASS.instructor ?? '권동원 대표'} 직강
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <JoinCTALink href="#form" location="meisner-hero" label="무료 상담 신청" className="btn-primary" style={{ background: '#fff', color: 'var(--navy)' }}>
              무료 상담 신청
            </JoinCTALink>
            <JoinCTALink href="https://pf.kakao.com/_ximxdqn" kind="external" channel="kakao" location="meisner-hero" label="카카오 채널 문의" className="btn-outline" style={{ borderColor: 'rgba(255,255,255,0.4)', color: 'rgba(255,255,255,0.95)' }}>
              카카오 채널 문의
            </JoinCTALink>
          </div>
        </div>
      </section>

      {/* GOALS — 수업 목표 */}
      <section aria-label="수업 목표" style={{ padding: 'clamp(64px, 10vw, 96px) 0', background: 'var(--bg2)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 32px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">01 — GOALS</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>수업 목표</h2>
          </div>
          <div style={{ maxWidth: '860px', margin: '0 auto' }}>
            <ClassListCard
              bg="var(--bg)"
              rows={[
                { h: '자의식을 넘어 상대에게 온전히 집중', d: '“연기는 하는 것이 아니라 반응하는 것이다”' },
                { h: '가상의 상황 속에서도 ‘실제로 존재하는’ 감각 체득', d: '레피티션 3단계 · Activity & Door 훈련' },
                { h: '분석이 아닌 충동으로 움직이는 장면 연기 완성', d: '4개월 과정' },
              ]}
            />
          </div>
        </div>
      </section>

      {/* METHOD */}
      <section aria-label="마이즈너 테크닉이란" style={{ padding: 'clamp(64px, 10vw, 96px) 0', background: 'var(--bg)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 32px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">02 — METHOD</p>
            <h2 className="section-title-serif" style={{ marginBottom: '16px' }}>마이즈너 테크닉이란</h2>
            <p className="section-desc">샌포드 마이즈너의 훈련법 · 핵심은 &ldquo;연기하지 않는 연기&rdquo;</p>
            <p style={{ fontSize: '0.9rem', marginTop: '12px' }}>
              더 깊이: <Link href="/meisner-technique" style={{ color: 'var(--navy)', fontWeight: 600 }}>마이즈너 테크닉 완전 정리 <span aria-hidden="true">→</span></Link>
              <span aria-hidden="true" style={{ margin: '0 10px', color: 'var(--border)' }}>|</span>
              <Link href="/meisner-technique/repetition-emotion-words" style={{ color: 'var(--navy)', fontWeight: 600 }}>레피티션 감정 어휘표 <span aria-hidden="true">→</span></Link>
            </p>
          </div>
          <div style={{ maxWidth: '860px', margin: '0 auto' }}>
            <ClassListCard
              bg="var(--bg2)"
              label="3 CORE TRAININGS"
              title="세 가지 핵심 훈련"
              lead="상대에 정직하게 반응해 가짜 감정과 습관을 해체하고 본능을 회복합니다."
              rows={[
                { h: 'Repetition', d: '두 명이 짧은 대사를 반복하며 상대의 미세한 변화에 반응 · 레피티션 3단계로 시작해 Activity & Door로 확장' },
                { h: 'Activity & Door', d: '활동에 몰입한 상태에서 상대의 갑작스러운 등장에 반응' },
                { h: 'Emotional Preparation', d: '장면 직전 상상력으로 필요한 감정을 미리 준비' },
              ]}
            />
          </div>
        </div>
      </section>

      {/* CURRICULUM */}
      <section aria-label="4개월 정규 코스 커리큘럼" style={{ padding: 'clamp(64px, 10vw, 96px) 0', background: 'var(--bg2)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 32px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">03 — CURRICULUM</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>4개월 정규 코스</h2>
          </div>

          {/* 월별 커리큘럼 */}
          <div style={{ maxWidth: '860px', margin: '0 auto 40px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {CURRICULUM_MONTHS.map((m, mi) => (
              <ClassListCard
                key={m.month}
                bg="var(--bg)"
                label={`MONTH ${mi + 1}`}
                title={m.month}
                lead={m.goal ?? undefined}
                rows={m.sessions.map((s, si) => ({ n: `${si + 1}회차`, h: s.title, d: s.detail ?? undefined }))}
              />
            ))}
          </div>

          {/* 클래스 기본 정보 */}
          <ClassSpecCard cls={MAIN_CLASS} options={{ schedule: `${MAIN_CLASS.schedule} · 요일은 기수별 상이`, extra: [{ label: '낮반', value: '12:00–16:00' }, { label: '저녁반', value: '18:00–22:00' }] }} />
        </div>
      </section>

      {/* NOTICE — 수강 유의사항 (커리큘럼 밴드 연장선상) */}
      <section aria-label="수강 유의사항" style={{ padding: '0 0 clamp(64px, 10vw, 96px)', background: 'var(--bg2)' }}>
        <div className="container">
          <div style={{ maxWidth: '860px', margin: '0 auto' }}>
          <ClassListCard
            bg="var(--bg)"
            label="NOTICE"
            title="수강 전 유의사항"
            labelWidth={84}
            rows={[
              { n: '원팀', h: '4개월간 원팀으로 진행' },
              { n: '중도 하차', h: '협의 없는 중도 하차는 원칙적으로 불가', d: '불가피한 경우 규정에 따라 패널티 부과' },
              { n: '불참 연락', h: '수업일 5일 전까지 카카오채널로 연락', d: '일정이 생겨 참여가 어려울 때' },
              { n: '보강', h: '스케줄표에 있는 다른 클래스에서 보강 가능' },
            ]}
          >
            {/* 동의서 다운로드 — 수강 전 확인 서류 (2026-07-28 대표 지시) */}
            <p style={{ fontSize: '0.86rem', marginTop: '16px', paddingTop: '14px', borderTop: '1px solid var(--border)', marginBottom: '10px' }}>
              <a
                href="/docs/meisner-class-consent.docx"
                download="마이즈너 정규 클래스 동의서.docx"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--navy)', fontWeight: 600 }}
              >
                <span aria-hidden="true">📄</span> 마이즈너 정규 동의서 내려받기 <span aria-hidden="true">↓</span>
              </a>
            </p>
            {/* 문의 — 사이트 공통 카카오 버튼 (2026-07-28 대표 지시: 텍스트 링크 → 버튼) */}
            <JoinCTALink
              href="https://pf.kakao.com/_ximxdqn"
              kind="external"
              channel="kakao"
              location="meisner-notice"
              label="카카오채널 문의"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                minHeight: 48,
                padding: '12px 20px',
                background: '#FEE500',
                color: '#3C1E1E',
                fontFamily: 'var(--font-sans)',
                fontSize: '0.9rem',
                fontWeight: 700,
                borderRadius: 10,
                textDecoration: 'none',
                letterSpacing: '0.01em',
              }}
            >
              <Image src="/icons/kakao.png" alt="" aria-hidden="true" width={18} height={18} style={{ objectFit: 'contain' }} />
              카카오채널로 문의하기
            </JoinCTALink>
          </ClassListCard>
          </div>
        </div>
      </section>

      {/* INSTRUCTOR */}
      <section aria-label="액팅 코치 소개" style={{ padding: 'clamp(64px, 10vw, 96px) 0', background: 'var(--bg)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 32px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">04 — INSTRUCTOR</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>액팅 코치 — 권동원 (KD4 대표)</h2>
          </div>
          <div className="meisner-director-grid" style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '32px', alignItems: 'start', maxWidth: '780px', margin: '0 auto' }}>
            <div style={{ position: 'relative', width: '200px', height: '266px', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border)' }}>
              <Image src={DIRECTOR.photo} alt={`${DIRECTOR.name} 대표`} fill loading="lazy" sizes="200px" style={{ objectFit: 'cover' }} />
            </div>
            <div>
              <p style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', color: 'var(--navy)', fontSize: '0.95rem', marginBottom: '16px', lineHeight: 1.7, wordBreak: 'keep-all' }}>
                &ldquo;{DIRECTOR.quote}&rdquo;
              </p>
              <ul role="list" style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
                {DIRECTOR.highlights.map((line, i) => (
                  <li key={i} style={{ fontSize: '0.88rem', color: 'var(--gray-light)', lineHeight: 1.6, paddingLeft: '14px', position: 'relative' }}>
                    <span style={{ position: 'absolute', left: 0, top: '0.6em', width: '6px', height: '1px', background: 'var(--navy)' }} />
                    {line}
                  </li>
                ))}
              </ul>
              <Link href="/acting-coaches" style={{ fontSize: '0.88rem', color: 'var(--navy)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', minHeight: 44 }}>
                액팅 코치 프로필 자세히 보기 <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* COMPARISON */}
      <section aria-label="베이직 클래스와 마이즈너 정규 클래스 비교" style={{ padding: 'clamp(64px, 10vw, 96px) 0', background: 'var(--bg2)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 24px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">05 — DIFFERENCE</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>베이직 클래스와 무엇이 다른가요</h2>
          </div>
          <div role="table" aria-label="베이직 클래스 vs 마이즈너 정규 클래스 비교" style={{ maxWidth: '720px', margin: '0 auto', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden' }}>
            <div role="rowgroup">
              <div role="row" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', background: 'var(--navy-tint-1)', fontFamily: 'var(--font-display)', fontSize: '0.78rem', letterSpacing: '0.1em', fontWeight: 700, color: 'var(--navy)' }}>
                <div role="columnheader" style={{ padding: '14px 16px' }}>항목</div>
                <div role="columnheader" style={{ padding: '14px 16px', textAlign: 'center' }}>베이직 클래스</div>
                <div role="columnheader" style={{ padding: '14px 16px', textAlign: 'center', background: 'var(--navy)', color: '#fff' }}>마이즈너 정규</div>
              </div>
            </div>
            <div role="rowgroup">
              {COMPARISON_ROWS.map((row, i) => (
                <div role="row" key={row.label} style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', borderTop: i === 0 ? 'none' : '1px solid var(--border)', fontSize: '0.88rem' }}>
                  <div role="rowheader" style={{ padding: '14px 16px', fontWeight: 600 }}>{row.label}</div>
                  <div role="cell" style={{ padding: '14px 16px', textAlign: 'center', color: 'var(--gray)' }}>{row.basic}</div>
                  <div role="cell" style={{ padding: '14px 16px', textAlign: 'center', color: 'var(--navy)', fontWeight: 700, background: 'var(--navy-tint-1)' }}>{row.meisner}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* YOUTUBE */}
      <section aria-label="마이즈너 테크닉 소개 영상" style={{ padding: 'clamp(56px, 9vw, 80px) 0', background: 'var(--bg)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 24px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">06 — VIDEO</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>마이즈너 테크닉 소개</h2>
          </div>
          <div style={{ maxWidth: '780px', margin: '0 auto' }}>
            <YouTubeFacade videoId="6crvxRnBerk" title="[MBC 라디오스타] 김재화 마이즈너 레피티션 특강 (참고 영상)" />
          </div>
        </div>
      </section>

      {/* REVIEWS — 오픈클래스 후기 인용 (출처 정직 표기 · Review 스키마 금지) */}
      <section aria-label="오픈클래스 멤버 후기" style={{ padding: 'clamp(64px, 10vw, 96px) 0 0', background: 'var(--bg2)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 32px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">07 — REVIEWS</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>오픈클래스에 다녀간 멤버들의 말</h2>
            <p className="section-desc">오픈클래스(마이즈너 테크닉 맛보기 수업) 참여 멤버 후기 · 정규 클래스 후기 아님</p>
          </div>
          <div className="meisner-quote-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', maxWidth: '1080px', margin: '0 auto' }}>
            {OPEN_CLASS_QUOTES.map((quote) => (
              <figure key={quote.author + quote.text.slice(0, 12)} style={{ margin: 0, background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '12px', padding: '24px' }}>
                <blockquote style={{ margin: 0, fontSize: '0.88rem', color: 'var(--gray-light)', lineHeight: 1.75, wordBreak: 'keep-all' }}>
                  &ldquo;{quote.text}&rdquo;
                </blockquote>
                <figcaption style={{ fontSize: '0.82rem', color: 'var(--gray-light)', marginTop: '12px' }}>
                  — {quote.author} · 오픈클래스
                </figcaption>
              </figure>
            ))}
          </div>
          <p style={{ textAlign: 'center', marginTop: '20px' }}>
            <Link href="/reviews" style={{ fontSize: '0.88rem', color: 'var(--navy)', fontWeight: 600 }}>
              후기 전체 보기 <span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section aria-label="자주 묻는 질문" style={{ padding: 'clamp(64px, 10vw, 96px) 0', background: 'var(--bg2)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 32px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">FAQ</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>자주 묻는 질문</h2>
          </div>
          <FaqAccordion items={MEISNER_FAQ} />
        </div>
      </section>

      {/* FORM */}
      <section id="form" aria-label="무료 상담 신청" style={{ scrollMarginTop: '80px', padding: 'clamp(56px, 9vw, 80px) 0', background: 'var(--bg)' }}>
        <div className="container">
          <div style={{ maxWidth: '520px', margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <p className="section-eyebrow">무료 상담 신청</p>
              <h2 className="section-title-serif" style={{ fontSize: 'clamp(1.4rem, 3.6vw, 1.9rem)', marginBottom: '8px' }}>
                마이즈너 테크닉 정규 클래스 상담
              </h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--gray-light)', lineHeight: 1.7 }}>
                이름·연락처만 남기시면 24시간 이내 SMS로 연락드립니다.
              </p>
            </div>
            <JoinForm initialClass={MAIN_CLASS.nameKo} />
          </div>
        </div>
      </section>

      {/* 관련 페이지 — 6개 클래스 페이지 공통 모양 */}
      <ClassCrossLinks classes={[{ href: '/reel-production-class', label: '출연영상 클래스' }, { href: '/audition-technique-class', label: '오디션 테크닉 클래스' }]} extras={[{ href: '/sinchon-acting-academy', label: '신촌 스튜디오 오시는 길' }, { href: '/about', label: 'KD4 소개' }, { href: '/benefits', label: '멤버 혜택' }]} />

      <style>{`
        @media (max-width: 720px) {
          .meisner-director-grid {
            grid-template-columns: 1fr !important;
            justify-items: center;
            text-align: center;
          }
          .meisner-quote-grid { grid-template-columns: 1fr !important; }
        }
        /* 모바일: 비교표 셀 좌우 여백 축소 — 좁은 칸 글자 세로깨짐 완화 (데스크톱 무영향) */
        @media (max-width: 480px) {
          [role="table"] [role="row"] > div { padding: 12px 8px !important; }
        }
      `}</style>
    </div>
  )
}
