import type { Metadata } from 'next'
import Image from 'next/image'
import dynamic from 'next/dynamic'
import { CLASSES } from '@/lib/classes'
import { REEL_FAQ } from '@/lib/landing-faqs'
import PageJsonLd from '@/components/seo/PageJsonLd'
import { LAST_UPDATED } from '@/lib/last-updated'
import JoinCTALink from '@/components/join/JoinCTALink'
import { buildBreadcrumb, buildFaqPage, buildCourseFromClass, buildWebPage } from '@/lib/seo-schemas'
import { SITE_URL } from '@/lib/constants'
import { REEL_PROCESS as PROCESS, REEL_INCLUDES as INCLUDES, REEL_CURRICULUM as CURRICULUM_MONTHS, REEL_PORTFOLIO_VIDEOS as PORTFOLIO_VIDEOS, REEL_PORTFOLIO_PLAYLIST as PORTFOLIO_PLAYLIST } from '@/lib/class-landing-content'
import ClassSpecCard from '@/components/classes/ClassSpecCard'
import ClassListCard from '@/components/classes/ClassListCard'
import ClassCrossLinks from '@/components/classes/ClassCrossLinks'

const FaqAccordion = dynamic(() => import('@/components/join/FaqAccordion'))
const JoinForm = dynamic(() => import('@/components/contact/JoinForm'))
const YouTubeFacade = dynamic(() => import('@/components/youtube/YouTubeFacade'))

const PAGE_URL = `${SITE_URL}/reel-production-class`

const FILM_CLASS = CLASSES.find((c) => c.nameKo === '출연영상 클래스')!

const WHY_ROWS = [
  { h: '캐스팅 디렉터의 시선', d: '영상으로 연기·표정·호흡을 한 번에 확인 — 출연영상은 맞춤 시나리오로 찍은 \'작품 속 연기\'' },
  { h: '실제 영화 현장의 퀄리티', d: '영화팀(촬영감독·조명·사운드) 셋업 제작 · 그대로 오디션 제출 가능' },
]

const NOTICE_ROWS = [
  { h: '3개월 코스 · 파트너와 협업 진행' },
  { h: '2회차 이후 중도 하차 원칙적 불가', d: '부득이한 경우 규정에 따라 패널티 부과' },
  { h: '수업 중 촬영 사진·영상은 홍보에 활용될 수 있음', d: '자세한 내용은 아래 동의서 확인' },
]

export const metadata: Metadata = {
  title: '출연영상 클래스 — 배우 프로필 영상·포트폴리오 제작',
  description:
    '전문 영화팀과 함께 만드는 출연영상 포트폴리오. 마이즈너 테크닉 + 맞춤 시나리오 + 현장 촬영. 현직 배우 100여 명이 참여한 시그니처 클래스. 서울 신촌 이대역 도보 3분. 무료 상담 신청.',
  keywords: [
    '출연영상 제작',
    '배우 포트폴리오',
    '연기 포트폴리오',
    '배우 프로필 영상',
    '오디션 영상',
    'KD4 출연영상 클래스',
    '신촌 출연영상',
    '서울 배우 포트폴리오',
  ],
  robots: { index: true, follow: true },
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: 'website',
    url: PAGE_URL,
    title: '출연영상 클래스 — 배우 포트폴리오 제작 | KD4',
    description: '전문 영화팀 + 맞춤 시나리오로 만드는 캐스팅용 출연영상 포트폴리오. 현직 배우 100여 명이 참여한 시그니처 클래스.',
    images: [{ url: `${SITE_URL}/og-heart.jpg`, width: 1200, height: 630, alt: '출연영상 클래스 — 배우 포트폴리오 제작 | KD4', type: 'image/jpeg' }],
    locale: 'ko_KR',
    siteName: 'KD4 액팅 스튜디오',
  },
  twitter: {
    card: 'summary_large_image',
    title: '출연영상 클래스 — KD4',
    description: '전문 영화팀 + 맞춤 시나리오로 만드는 캐스팅용 출연영상 포트폴리오.',
    images: [{ url: `${SITE_URL}/og-heart.jpg`, width: 1200, height: 630, alt: '출연영상 클래스 — KD4', type: 'image/jpeg' }],
  },
}








export default function ReelPage() {
  return (
    <div style={{ paddingTop: '80px', background: 'var(--bg)', minHeight: '100vh', color: '#111111' }}>
      <PageJsonLd
        schemas={[
          buildBreadcrumb([
            { name: '홈', url: SITE_URL },
            { name: '클래스', url: `${SITE_URL}/classes` },
            { name: '출연영상 클래스', url: PAGE_URL },
          ]),
          buildWebPage({
            type: 'ItemPage',
            idPath: '/reel-production-class#webpage',
            url: PAGE_URL,
            name: '출연영상 클래스 — 배우 포트폴리오 제작 | KD4 액팅 스튜디오',
            description: '전문 영화팀과 제작하는 배우 출연영상 포트폴리오 클래스. KD4 액팅 스튜디오.',
            mainEntity: { '@id': `${PAGE_URL}#course-reel-production-class` },
            dateModified: LAST_UPDATED.reel,
            speakableCssSelectors: ['h1', '.section-desc', '.faq-answer'],
          }),
          buildCourseFromClass(FILM_CLASS, { url: PAGE_URL, image: `${SITE_URL}/og-heart.jpg` }),
          buildFaqPage(REEL_FAQ, PAGE_URL),
          ...PORTFOLIO_VIDEOS.map((v) => ({
            '@context': 'https://schema.org',
            '@type': 'VideoObject',
            name: `KD4 출연영상 포트폴리오 — ${v.title}`,
            description: `KD4 액팅 스튜디오 멤버가 제작한 출연영상 포트폴리오. 전문 영화팀이 촬영·편집한 배우 캐스팅용 영상입니다.`,
            thumbnailUrl: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
            // uploadDate = 유튜브 실제 업로드일 실측 (2026-08-30)
            uploadDate: v.uploadDate,
            contentUrl: `https://www.youtube.com/watch?v=${v.id}`,
            embedUrl: `https://www.youtube.com/embed/${v.id}`,
            inLanguage: 'ko',
            publisher: {
              '@type': 'Organization',
              '@id': `${SITE_URL}#org`,
              name: 'KD4 액팅 스튜디오',
              url: SITE_URL,
            },
          })),
        ]}
      />

      {/* HERO */}
      <section aria-label="출연영상 클래스 소개" style={{ padding: 'clamp(72px, 12vw, 110px) 24px clamp(48px, 9vw, 80px)', background: 'linear-gradient(160deg, var(--navy-deep) 0%, var(--navy) 60%, #133f78 100%)', color: '#fff', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div aria-hidden style={{ position: 'absolute', bottom: '-100px', left: '-60px', width: '320px', height: '320px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(199,62,62,0.2), transparent 70%)' }} />
        <div className="container" style={{ position: 'relative' }}>
          <p className="section-eyebrow" lang="en" style={{ color: '#F0A8A8', marginBottom: '16px' }}>
            STEP 01 · REEL PRODUCTION
          </p>
          <h1 className="section-title-serif" style={{ color: '#fff', fontSize: 'clamp(1.7rem, 4.5vw, 2.8rem)', lineHeight: 1.35, marginBottom: '16px', maxWidth: '720px', margin: '0 auto 16px', wordBreak: 'keep-all' }}>
            출연영상 클래스
          </h1>
          <p style={{ fontSize: 'clamp(0.95rem, 2.6vw, 1.05rem)', color: 'rgba(255,255,255,0.86)', lineHeight: 1.7, marginBottom: '8px', maxWidth: '600px', margin: '0 auto 8px', wordBreak: 'keep-all', fontStyle: 'italic' }}>
            &ldquo;{FILM_CLASS.quote}&rdquo;
          </p>
          <p style={{ fontSize: 'clamp(0.85rem, 2.2vw, 0.95rem)', color: 'rgba(255,255,255,0.7)', marginBottom: '32px', letterSpacing: '0.03em' }}>
            {FILM_CLASS.course} · 정원 {FILM_CLASS.capacity} · 전문 영화팀 촬영
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <JoinCTALink href="#form" location="reel-hero" label="무료 상담 신청" className="btn-primary" style={{ background: '#fff', color: 'var(--navy)' }}>
              무료 상담 신청
            </JoinCTALink>
            <JoinCTALink href="https://pf.kakao.com/_ximxdqn" kind="external" channel="kakao" location="reel-hero" label="카카오 채널 문의" className="btn-outline" style={{ borderColor: 'rgba(255,255,255,0.4)', color: 'rgba(255,255,255,0.95)' }}>
              카카오 채널 문의
            </JoinCTALink>
          </div>
        </div>
      </section>

      {/* WHY REEL */}
      <section aria-label="출연영상이 필요한 이유" style={{ padding: 'clamp(64px, 10vw, 96px) 0', background: 'var(--bg)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 32px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">01 — WHY REEL</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>왜 출연영상이 필요한가</h2>
            <p className="section-desc">
              현직 배우 100여 명이 거쳐간 KD4 시그니처 클래스
            </p>
          </div>
          <div style={{ maxWidth: '860px', margin: '0 auto' }}>
            <ClassListCard bg="var(--bg2)" rows={WHY_ROWS} />
          </div>
        </div>
      </section>

      {/* PORTFOLIO */}
      <section id="portfolio" aria-label="포트폴리오" style={{ scrollMarginTop: '80px', padding: 'clamp(64px, 10vw, 96px) 0', background: 'var(--bg2)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 24px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">02 — PORTFOLIO</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>포트폴리오</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px', maxWidth: '1040px', margin: '0 auto' }}>
            {PORTFOLIO_VIDEOS.map((v) => (
              <div key={v.id} style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden' }}>
                <YouTubeFacade videoId={v.id} title={v.title} />
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '28px' }}>
            <a href={PORTFOLIO_PLAYLIST} target="_blank" rel="noopener noreferrer" aria-label="출연영상 클래스 포트폴리오 YouTube 재생목록 (새 탭에서 열림)" className="btn-primary" style={{ background: 'var(--navy)', color: '#fff' }}>
              포트폴리오 더보기 (유튜브 재생목록) <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section aria-label="제작 4단계 프로세스" style={{ padding: 'clamp(64px, 10vw, 96px) 0', background: 'var(--bg)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 32px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">03 — PROCESS</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>제작 4단계</h2>
            <p className="section-desc">코칭에서 준비한 장면을 영화팀과 촬영하고, 후반 편집을 거쳐 출연영상으로 완성합니다. <a href="#portfolio" style={{ textDecoration: 'underline' }}>수강생 완성작 보기</a></p>
          </div>
          <div style={{ maxWidth: '860px', margin: '0 auto' }}>
            <ClassListCard bg="var(--bg2)" rows={PROCESS.map(({ num, title, desc }) => ({ n: num, h: title, d: desc }))} />
          </div>
        </div>
      </section>

      {/* CURRICULUM */}
      <section aria-label="3개월 코스 커리큘럼" style={{ padding: 'clamp(64px, 10vw, 96px) 0', background: 'var(--bg2)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 32px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">04 — CURRICULUM</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>3개월 코스</h2>
            <p className="section-desc">
              월 4회 · 회당 4시간 · 촬영은 후반부 집중
            </p>
          </div>

          <div style={{ maxWidth: '860px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '18px' }}>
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
        </div>
      </section>

      {/* NOTICE — 수강 유의사항 (마이즈너 페이지와 동일 스타일, 2026-07-28 대표 지시) */}
      <section aria-label="수강 유의사항" style={{ padding: '0 0 clamp(64px, 10vw, 96px)', background: 'var(--bg2)' }}>
        <div className="container">
          <div style={{ maxWidth: '860px', margin: '0 auto' }}>
            <ClassListCard
              bg="var(--bg)"
              label="NOTICE"
              title="수강 전 유의사항"
              rows={NOTICE_ROWS}
            >
            <div style={{ marginTop: '16px', paddingTop: '8px', borderTop: '1px solid var(--border)' }}>
            {/* 동의서 다운로드 — 수강 전 확인 서류 */}
            <p style={{ fontSize: '0.86rem', marginBottom: '0' }}>
              <a
                href="/docs/reel-class-consent.docx"
                download="출연영상 클래스 동의서.docx"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', minHeight: 44, color: 'var(--navy)', fontWeight: 600 }}
              >
                <span aria-hidden="true">📄</span> 출연영상 동의서 내려받기 <span aria-hidden="true">↓</span>
              </a>
            </p>
            {/* 문의 — 사이트 공통 카카오 버튼 (2026-07-28 대표 지시: 텍스트 링크 → 버튼) */}
            <JoinCTALink
              href="https://pf.kakao.com/_ximxdqn"
              kind="external"
              channel="kakao"
              location="reel-notice"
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
            </div>
            </ClassListCard>
          </div>
        </div>
      </section>

      {/* CLASS DETAILS */}
      <section aria-label="클래스 상세 정보" style={{ padding: 'clamp(64px, 10vw, 96px) 0', background: 'var(--bg2)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 24px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">05 — DETAILS</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>클래스 정보</h2>
          </div>
          <ClassSpecCard cls={FILM_CLASS} options={{ schedule: `${FILM_CLASS.schedule} · 요일은 기수별 상이`, extra: [{ label: '낮반', value: '12:00–16:00' }, { label: '저녁반', value: '18:00–22:00' }] }}>
            <div style={{ marginBottom: '20px' }}>
              <ClassListCard bg="var(--bg)" rows={FILM_CLASS.bullets.map((b) => ({ h: b }))} />
            </div>
            </ClassSpecCard>
        </div>
      </section>

      {/* INCLUDES */}
      <section aria-label="포함 사항" style={{ padding: 'clamp(64px, 10vw, 96px) 0', background: 'var(--bg)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 24px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">06 — INCLUDES</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>포함 사항</h2>
          </div>
          <div style={{ maxWidth: '860px', margin: '0 auto' }}>
            <ClassListCard bg="var(--bg2)" labelWidth={68} rows={INCLUDES.map((item) => ({ n: item.yes ? '포함' : '미포함', h: item.text }))} />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section aria-label="자주 묻는 질문" style={{ padding: 'clamp(64px, 10vw, 96px) 0', background: 'var(--bg2)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 32px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">FAQ</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>자주 묻는 질문</h2>
          </div>
          <FaqAccordion items={REEL_FAQ} />
        </div>
      </section>

      {/* FORM */}
      <section id="form" aria-label="무료 상담 신청" style={{ scrollMarginTop: '80px', padding: 'clamp(56px, 9vw, 80px) 0', background: 'var(--bg)' }}>
        <div className="container">
          <div style={{ maxWidth: '520px', margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <p className="section-eyebrow">무료 상담 신청</p>
              <h2 className="section-title-serif" style={{ fontSize: 'clamp(1.4rem, 3.6vw, 1.9rem)', marginBottom: '8px' }}>
                출연영상 클래스 상담
              </h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--gray-light)', lineHeight: 1.7 }}>
                이름·연락처만 남기시면 24시간 이내 SMS로 연락드립니다.
              </p>
            </div>
            <JoinForm initialClass={FILM_CLASS.nameKo} />
          </div>
        </div>
      </section>

      {/* 관련 페이지 — 6개 클래스 페이지 공통 모양 */}
      <ClassCrossLinks classes={[{ href: '/meisner-technique-class', label: '마이즈너 테크닉 정규 클래스' }, { href: '/advanced-reel-class', label: '출연영상 심화 클래스' }, { href: '/one-month-reel-class', label: '출연영상 1달 완성 클래스' }, { href: '/audition-technique-class', label: '오디션 테크닉 클래스' }]} extras={[{ href: '/acting-coaches', label: '권동원 액팅 코치' }, { href: '/sinchon-acting-academy', label: '신촌 연기학원 오시는 길' }, { href: '/about', label: 'KD4 소개' }, { href: '/benefits', label: '멤버 혜택' }]} />
    </div>
  )
}
