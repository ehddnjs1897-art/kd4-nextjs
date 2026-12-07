import type { Metadata } from 'next'
import type { CSSProperties } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { CLASSES } from '@/lib/classes'
import type { FaqItem } from '@/lib/landing-faqs'
import PageJsonLd from '@/components/seo/PageJsonLd'
import { LAST_UPDATED } from '@/lib/last-updated'
import JoinCTALink from '@/components/join/JoinCTALink'
import { buildBreadcrumb, buildFaqPage, buildCourseFromClass, buildWebPage } from '@/lib/seo-schemas'
import { SITE_URL } from '@/lib/constants'
import { wonOf } from '@/lib/class-price'
import ClassSpecCard from '@/components/classes/ClassSpecCard'
import ClassCrossLinks from '@/components/classes/ClassCrossLinks'
import ClassListCard, { type ListRow } from '@/components/classes/ClassListCard'

const FaqAccordion = dynamic(() => import('@/components/join/FaqAccordion'))
const YouTubeFacade = dynamic(() => import('@/components/youtube/YouTubeFacade'))

const PAGE_URL = `${SITE_URL}/one-month-reel-class`
const KAKAO_URL = 'https://pf.kakao.com/_ximxdqn'

/** 데이터 원본은 lib/classes.ts 하나 — 가격·정원을 이 파일에 다시 적지 않는다 */
const ONE_MONTH = CLASSES.find((c) => c.nameKo === '출연영상 1달 완성 클래스')!

/** 신청 자격 — 2026-10-06 대표: «마이즈너 테크닉 정규 및 출연영상 클래스 수료한 배우들만 신청가능, *훈련된 배우들의 포트폴리오 만들기 프로젝트» */
const TAGLINE = '훈련된 배우들의 포트폴리오 만들기 프로젝트'

export const metadata: Metadata = {
  title: '출연영상 1달 완성 클래스 — 수업 없이 포트폴리오 촬영만, 1개월',
  description:
    `훈련된 배우들의 포트폴리오 만들기 프로젝트. 마이즈너 테크닉 정규·출연영상 클래스 수료자를 위한 1개월 촬영 전용 워크숍. 별도 수업 없이 레퍼런스 취합 → 맞춤형 시나리오 → 테스트 촬영 → 본 촬영. 컷 편집 / 롱테이크 택 1. 클래스 비용 ${wonOf('출연영상 1달 완성 클래스')}. 서울 신촌 KD4 액팅 스튜디오.`,
  keywords: [
    '출연영상 1달',
    '출연영상 1달 완성',
    '배우 포트폴리오 촬영',
    '출연영상 제작',
    '연기 포트폴리오 영상',
    'KD4 출연영상 1달 완성 클래스',
    '신촌 출연영상',
  ],
  robots: { index: true, follow: true },
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: 'website',
    url: PAGE_URL,
    title: '출연영상 1달 완성 클래스 — 훈련된 배우들의 포트폴리오 만들기 | KD4',
    description: '마이즈너 테크닉 정규·출연영상 클래스 수료자를 위한 1개월 촬영 전용 워크숍. 레퍼런스 → 맞춤 시나리오 → 테스트 촬영 → 본 촬영.',
    images: [{ url: `${SITE_URL}/og-heart.jpg`, width: 1200, height: 630, alt: '출연영상 1달 완성 클래스 — 훈련된 배우들의 포트폴리오 만들기 | KD4', type: 'image/jpeg' }],
    locale: 'ko_KR',
    siteName: 'KD4 액팅 스튜디오',
  },
  twitter: {
    card: 'summary_large_image',
    title: '출연영상 1달 완성 클래스 — KD4',
    description: '마이즈너 테크닉 정규·출연영상 클래스 수료자를 위한 1개월 촬영 전용 워크숍. 레퍼런스 → 맞춤 시나리오 → 테스트 촬영 → 본 촬영.',
    images: [{ url: `${SITE_URL}/og-heart.jpg`, width: 1200, height: 630, alt: '출연영상 1달 완성 클래스 — KD4', type: 'image/jpeg' }],
  },
}

/** 노션 원본 「출연영상 1달」·단톡방 안내 공지 기준 */
const WHAT_IS: ListRow[] = [
  { n: '수업', h: '수업 없이 촬영만', d: '마이즈너 테크닉 정규·출연영상 클래스 수료 배우 대상' },
  { n: '형식', h: '컷 편집 / 롱테이크 택 1', d: '둘 중 하나를 골라 촬영' },
  { n: '파트너', h: '레퍼런스로 파트너 결정', d: '시너지가 맞는 파트너와 한 편 완성' },
]

/** 진행 순서 — 노션 「과정 안내」·「테스트 촬영 안내」·「레퍼런스 제출」 기준 */
const PROCESS: ListRow[] = [
  { n: '01', h: '레퍼런스 취합', d: '구글독스로 전달 · 공유 권한은 「링크가 있는 모든 사용자 · 편집자」' },
  { n: '02', h: '맞춤형 시나리오 전달 · 파트너 결정', d: '레퍼런스 기반 본인 전용 시나리오' },
  { n: '03', h: '테스트 촬영 1회', d: '스튜디오 진행 · 일정은 대본이 나온 뒤 안내' },
  { n: '04', h: '본 촬영', d: '컷 편집 또는 롱테이크 중 선택한 방식' },
]

const INCLUDES: ListRow[] = [
  { h: '본인 레퍼런스 기반 맞춤형 시나리오' },
  { h: '레퍼런스에 맞춘 파트너 매칭' },
  { h: '스튜디오 테스트 촬영 1회' },
  { h: '본 촬영 (컷 편집 스타일 / 롱테이크 형식 택 1)' },
  { h: '한 달 안에 완성하는 출연영상 한 편' },
]

/** 유의사항 — 노션 원본·단톡방 공지 기준, 신청 자격은 2026-10-06 대표 지시 */
const NOTICE_ROWS: ListRow[] = [
  { n: '자격', h: '마이즈너 테크닉 정규·출연영상 클래스 수료 배우만 신청 가능', d: `*${TAGLINE}` },
  { n: '진행', h: '1개월 집중 과정 · 중간 드랍이 어렵습니다', d: '파트너와 호흡을 맞추는 촬영 특성상' },
  { n: '레퍼런스', h: '구글독스로 취합해 전달', d: '공유 권한이 「링크가 있는 모든 사용자 · 편집자」가 아니면 검토가 어렵습니다' },
]

const ONE_MONTH_FAQ: FaqItem[] = [
  {
    q: '누가 신청할 수 있나요?',
    a: `${TAGLINE}라서, 마이즈너 테크닉 정규 클래스 및 출연영상 클래스를 수료한 배우만 신청할 수 있습니다. 신청은 카카오채널로 받습니다. 처음이라면 마이즈너 테크닉 정규 클래스나 출연영상 클래스부터 시작해 주세요.`,
  },
  {
    q: '수업이 없다는 건 무슨 뜻인가요?',
    a: '매주 모이는 정규 수업 없이 촬영 준비와 촬영만 진행합니다. 레퍼런스 취합 → 맞춤형 시나리오 전달 → 테스트 촬영 1회 → 본 촬영 순서로, 한 달 안에 출연영상 한 편을 완성합니다.',
  },
  {
    q: '촬영 형식은 무엇이 있나요?',
    a: '컷 편집 스타일과 롱테이크 형식 두 가지입니다. 이 중 하나를 골라 촬영합니다.',
  },
  {
    q: '할인이 있나요?',
    a: '다른 수업과 동시에 수강하거나, 수강 기간을 합쳐 1년 이상이거나, 파트너와 2인이 함께 신청하면 조건마다 3만 원씩 할인됩니다. 겹쳐서 받을 수 있고 합계는 최대 5만 원입니다. KD4 매니아 할인(15%)과 그 밖의 할인(재수강·일시납·지인 소개·컴백 등)은 적용되지 않습니다.',
  },
]

/** 1달 클래스 결과물 — 2026-10-06 대표 추가 2편 + /join 표기 1편. 제목·uploadDate는 유튜브 실측 */
const PORTFOLIO_VIDEOS = [
  { id: 'AMcMn4UgJp4', title: '저 혼자 뒤집어쓸 줄 아셨어요?', uploadDate: '2026-10-05T03:00:13-07:00' },
  { id: 'lYdllWYftG0', title: '테토녀와 사내연애', uploadDate: '2026-07-29T22:00:08-07:00' },
  { id: 'tLAZZOGd3FA', title: '단편 「백만 원에 난리난 현실남매」', uploadDate: '2026-05-29T01:00:29-07:00' },
]

const KAKAO_BUTTON: CSSProperties = {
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
}

export default function OneMonthReelPage() {
  return (
    <div style={{ paddingTop: '80px', background: 'var(--bg)', minHeight: '100vh', color: '#111111' }}>
      <PageJsonLd
        schemas={[
          buildBreadcrumb([
            { name: '홈', url: SITE_URL },
            { name: '클래스', url: `${SITE_URL}/classes` },
            { name: '출연영상 1달 완성 클래스', url: PAGE_URL },
          ]),
          buildWebPage({
            type: 'ItemPage',
            idPath: '/one-month-reel-class#webpage',
            url: PAGE_URL,
            name: '출연영상 1달 완성 클래스 — 훈련된 배우들의 포트폴리오 만들기 | KD4 액팅 스튜디오',
            description: '마이즈너 테크닉 정규·출연영상 클래스 수료자를 위한 1개월 촬영 전용 워크숍. 레퍼런스 취합 → 맞춤형 시나리오 → 테스트 촬영 → 본 촬영.',
            mainEntity: { '@id': `${PAGE_URL}#course-1-month-film-class` },
            dateModified: LAST_UPDATED.oneMonthReel,
            speakableCssSelectors: ['h1', '.section-desc', '.faq-answer'],
          }),
          buildCourseFromClass(ONE_MONTH, { url: PAGE_URL, image: `${SITE_URL}/og-heart.jpg` }),
          buildFaqPage(ONE_MONTH_FAQ, PAGE_URL),
          ...PORTFOLIO_VIDEOS.map((v) => ({
            '@context': 'https://schema.org',
            '@type': 'VideoObject',
            name: `KD4 출연영상 포트폴리오 — ${v.title}`,
            description: 'KD4 액팅 스튜디오 출연영상 1달 완성 클래스 멤버가 촬영한 배우 캐스팅용 출연영상입니다.',
            thumbnailUrl: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
            uploadDate: v.uploadDate,
            contentUrl: `https://www.youtube.com/watch?v=${v.id}`,
            embedUrl: `https://www.youtube.com/embed/${v.id}`,
            inLanguage: 'ko',
            publisher: { '@type': 'Organization', '@id': `${SITE_URL}#org`, name: 'KD4 액팅 스튜디오', url: SITE_URL },
          })),
        ]}
      />

      {/* HERO */}
      <section aria-label="출연영상 1달 완성 클래스 소개" style={{ padding: 'clamp(72px, 12vw, 110px) 24px clamp(48px, 9vw, 80px)', background: 'linear-gradient(160deg, var(--navy-deep) 0%, var(--navy) 60%, #133f78 100%)', color: '#fff', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div aria-hidden style={{ position: 'absolute', bottom: '-100px', left: '-60px', width: '320px', height: '320px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(199,62,62,0.2), transparent 70%)' }} />
        <div className="container" style={{ position: 'relative' }}>
          <p className="section-eyebrow" lang="en" style={{ color: '#F0A8A8', marginBottom: '16px' }}>
            STEP 02 · 1 MONTH REEL
          </p>
          <h1 className="section-title-serif" style={{ color: '#fff', fontSize: 'clamp(1.7rem, 4.5vw, 2.8rem)', lineHeight: 1.35, marginBottom: '16px', maxWidth: '720px', margin: '0 auto 16px', wordBreak: 'keep-all' }}>
            출연영상 1달 완성 클래스
          </h1>
          <p style={{ fontSize: 'clamp(0.95rem, 2.6vw, 1.05rem)', color: 'rgba(255,255,255,0.86)', lineHeight: 1.7, maxWidth: '600px', margin: '0 auto 8px', wordBreak: 'keep-all', fontStyle: 'italic' }}>
            &ldquo;{ONE_MONTH.quote}&rdquo;
          </p>
          <p style={{ fontSize: 'clamp(0.9rem, 2.4vw, 1rem)', color: 'rgba(255,255,255,0.86)', fontWeight: 600, lineHeight: 1.6, maxWidth: '600px', margin: '0 auto 6px', wordBreak: 'keep-all' }}>
            {TAGLINE}
          </p>
          <p style={{ fontSize: 'clamp(0.82rem, 2.1vw, 0.92rem)', color: 'rgba(255,255,255,0.7)', marginBottom: '32px', letterSpacing: '0.02em', wordBreak: 'keep-all' }}>
            마이즈너 테크닉 정규·출연영상 클래스 수료자 전용 · 클래스 비용 ₩{ONE_MONTH.price}
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <JoinCTALink href={KAKAO_URL} kind="external" channel="kakao" location="one-month-reel-hero" label="카카오채널로 신청" className="btn-primary" style={{ background: '#fff', color: 'var(--navy)' }}>
              카카오채널로 신청
            </JoinCTALink>
            <JoinCTALink href="#apply" location="one-month-reel-hero" label="신청 방법" className="btn-outline" style={{ borderColor: 'rgba(255,255,255,0.4)', color: 'rgba(255,255,255,0.95)' }}>
              신청 방법
            </JoinCTALink>
          </div>
        </div>
      </section>

      {/* WHAT IS */}
      <section aria-label="1달 완성 클래스란" style={{ padding: 'clamp(64px, 10vw, 96px) 0', background: 'var(--bg)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 32px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">01 — WHAT IS</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>수업 없이, 영상 한 편만</h2>
            <p className="section-desc">{TAGLINE}</p>
          </div>
          <div style={{ maxWidth: '860px', margin: '0 auto' }}>
            <ClassListCard rows={WHAT_IS} bg="var(--bg2)" />
          </div>
        </div>
      </section>

      {/* PORTFOLIO */}
      <section aria-label="1달 완성 클래스 결과물" style={{ padding: 'clamp(64px, 10vw, 96px) 0', background: 'var(--bg2)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 24px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">02 — PORTFOLIO</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>1달 완성 클래스 결과물</h2>
            <p className="section-desc">1달 완성 클래스 멤버의 출연영상</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px', maxWidth: '1040px', margin: '0 auto' }}>
            {PORTFOLIO_VIDEOS.map((v) => (
              <div key={v.id} style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden' }}>
                <YouTubeFacade videoId={v.id} title={v.title} />
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '28px' }}>
            <Link href="/reel-production-class#portfolio" className="btn-outline" style={{ borderColor: 'var(--navy)', color: 'var(--navy)' }}>
              출연영상 클래스 커리큘럼·포트폴리오 보기 <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section aria-label="진행 순서" style={{ padding: 'clamp(64px, 10vw, 96px) 0', background: 'var(--bg)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 32px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">03 — PROCESS</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>한 달, 4단계</h2>
            <p className="section-desc">레퍼런스 취합에서 본 촬영까지 · 중간 테스트 촬영 1회</p>
          </div>
          <div style={{ maxWidth: '860px', margin: '0 auto' }}>
            <ClassListCard rows={PROCESS} bg="var(--bg2)" />
          </div>
        </div>
      </section>

      {/* NOTICE */}
      <section aria-label="신청 전 유의사항" style={{ padding: '0 0 clamp(64px, 10vw, 96px)', background: 'var(--bg)' }}>
        <div className="container">
          <div style={{ maxWidth: '860px', margin: '0 auto' }}>
            <ClassListCard label="NOTICE" title="신청 전 유의사항" rows={NOTICE_ROWS} bg="var(--bg2)" labelWidth={72}>
              <div style={{ marginTop: '16px' }}>
                <JoinCTALink href={KAKAO_URL} kind="external" channel="kakao" location="one-month-reel-notice" label="카카오채널 문의" style={KAKAO_BUTTON}>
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
            <p className="section-eyebrow" lang="en">04 — DETAILS</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>클래스 정보</h2>
          </div>
          <ClassSpecCard cls={ONE_MONTH} options={{ course: '1개월', extra: [{ label: '촬영 형식', value: '컷 편집 / 롱테이크 택 1' }, { label: '신청 자격', value: '마이즈너 정규·출연영상 수료자' }] }}>
            <div style={{ marginBottom: '20px' }}>
              <ClassListCard rows={ONE_MONTH.bullets.map((b) => ({ h: b }))} bg="var(--bg2)" />
            </div>
            </ClassSpecCard>
        </div>
      </section>

      {/* INCLUDES */}
      <section aria-label="포함 사항" style={{ padding: 'clamp(64px, 10vw, 96px) 0', background: 'var(--bg)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 24px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">05 — INCLUDES</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>포함 사항</h2>
          </div>
          <div style={{ maxWidth: '860px', margin: '0 auto' }}>
            <ClassListCard rows={INCLUDES} bg="var(--bg2)" />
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
          <FaqAccordion items={ONE_MONTH_FAQ} />
        </div>
      </section>

      {/* APPLY — 수료자 전용이라 상담 폼(신규 멤버용: 베이직·출연영상·마이즈너 정규만) 대신 카카오채널 신청 (2026-10-06 대표) */}
      <section id="apply" aria-label="신청 방법" style={{ scrollMarginTop: '80px', padding: 'clamp(56px, 9vw, 80px) 0', background: 'var(--bg)' }}>
        <div className="container">
          <div style={{ maxWidth: '560px', margin: '0 auto', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">HOW TO APPLY</p>
            <h2 className="section-title-serif" style={{ fontSize: 'clamp(1.4rem, 3.6vw, 1.9rem)', marginBottom: '12px' }}>
              신청은 카카오채널로
            </h2>
            <p className="section-desc" style={{ marginBottom: '24px' }}>
              수료 배우 전용 · 상담 폼 대신 카카오채널로 신청
            </p>
            <JoinCTALink href={KAKAO_URL} kind="external" channel="kakao" location="one-month-reel-apply" label="카카오채널로 신청하기" style={KAKAO_BUTTON}>
              <Image src="/icons/kakao.png" alt="" aria-hidden="true" width={18} height={18} style={{ objectFit: 'contain' }} />
              카카오채널로 신청하기
            </JoinCTALink>
            <p style={{ fontSize: '0.92rem', color: 'var(--gray-light)', lineHeight: 1.75, marginTop: '32px', wordBreak: 'keep-all' }}>
              배우님의 최고의 결과물을 위해 함께 고민하고 달리겠습니다.
            </p>
            <p style={{ fontFamily: 'var(--font-serif)', fontSize: '0.92rem', fontWeight: 700, color: '#111', marginTop: '6px' }}>
              KD4 액팅 스튜디오 대표 권동원 드림
            </p>
            <div style={{ marginTop: '32px', paddingTop: '20px', borderTop: '1px solid var(--border)' }}>
              <p style={{ fontSize: '0.86rem', color: 'var(--gray)', marginBottom: '0' }}>아직 수료 전이라면</p>
              <div style={{ display: 'flex', gap: '0 20px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link href="/meisner-technique-class#form" style={{ color: 'var(--navy)', fontWeight: 700, fontSize: '0.92rem', display: 'inline-flex', alignItems: 'center', minHeight: 44 }}>
                  마이즈너 테크닉 정규 클래스 상담 <span aria-hidden="true">→</span>
                </Link>
                <Link href="/reel-production-class#form" style={{ color: 'var(--navy)', fontWeight: 700, fontSize: '0.92rem', display: 'inline-flex', alignItems: 'center', minHeight: 44 }}>
                  출연영상 클래스 상담 <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 관련 페이지 — 6개 클래스 페이지 공통 모양 */}
      <ClassCrossLinks classes={[{ href: '/reel-production-class', label: '출연영상 클래스' }, { href: '/meisner-technique-class', label: '마이즈너 테크닉 정규 클래스' }, { href: '/advanced-reel-class', label: '출연영상 심화 클래스' }]} extras={[{ href: '/acting-coaches', label: '권동원 액팅 코치' }, { href: '/benefits', label: '멤버 혜택' }]} />
    </div>
  )
}
