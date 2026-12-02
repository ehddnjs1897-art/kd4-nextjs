import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { redirect } from 'next/navigation'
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
import ClassListCard from '@/components/classes/ClassListCard'

const FaqAccordion = dynamic(() => import('@/components/join/FaqAccordion'))
const YouTubeFacade = dynamic(() => import('@/components/youtube/YouTubeFacade'))

const PAGE_URL = `${SITE_URL}/advanced-reel-class`

/** 데이터 원본은 lib/classes.ts 하나 — 가격·정원·시간을 이 파일에 다시 적지 않는다 */
const ADVANCED = CLASSES.find((c) => c.nameKo === '출연영상 심화 클래스')!

export const metadata: Metadata = {
  title: '출연영상 심화 클래스 — 롱테이크 출연영상 제작 2개월',
  description:
    `출연영상 클래스 수료자를 위한 2개월 심화 코스. 마이즈너 테크닉 심화 훈련으로 밀도 높은 롱테이크 출연영상을 제작합니다. 정원 6명 소수정예, 월 4회·회당 4시간, 월 ${wonOf('출연영상 심화 클래스')}. 서울 신촌 이대역 도보 3분 KD4 액팅 스튜디오.`,
  keywords: [
    '출연영상 심화',
    '롱테이크 출연영상',
    '배우 포트폴리오 심화',
    '마이즈너 테크닉 심화',
    '출연영상 제작',
    'KD4 출연영상 심화 클래스',
    '신촌 출연영상',
  ],
  robots: { index: true, follow: true },
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: 'website',
    url: PAGE_URL,
    title: '출연영상 심화 클래스 — 롱테이크 출연영상 제작 | KD4',
    description: '출연영상 클래스 수료자를 위한 2개월 심화 코스. 마이즈너 테크닉 심화 훈련 + 롱테이크 촬영.',
    images: [{ url: `${SITE_URL}/og-heart.jpg`, width: 1200, height: 630, alt: '출연영상 심화 클래스 — 롱테이크 출연영상 제작 | KD4', type: 'image/jpeg' }],
    locale: 'ko_KR',
    siteName: 'KD4 액팅 스튜디오',
  },
  twitter: {
    card: 'summary_large_image',
    title: '출연영상 심화 클래스 — KD4',
    description: '출연영상 클래스 수료자를 위한 2개월 심화 코스. 마이즈너 테크닉 심화 훈련 + 롱테이크 촬영.',
    images: [{ url: `${SITE_URL}/og-heart.jpg`, width: 1200, height: 630, alt: '출연영상 심화 클래스 — KD4', type: 'image/jpeg' }],
  },
}

/** 노션 원본 「출연영상 심화 클래스 안내」 안내 callout 기준 */
const WHY_ADVANCED = [
  { h: '롱테이크 촬영', d: '컷을 나누지 않고 긴 호흡으로 촬영 · 마이즈너 테크닉과 가장 잘 어울리는 기법' },
  { h: '마이즈너 테크닉 심화 훈련', d: 'DEEP · Perspective · Text Repetition' },
  { h: 'AI가 모방할 수 없는 영상', d: '롱테이크 연기는 AI가 흉내 낼 수 없습니다' },
]

/** 사전준비 — 노션 원본 기준 */
const PREP_ITEMS = [
  { h: '원하는 대본의 방향성·소재·키워드·레퍼런스', d: '첫 수업 전까지 구글독스로 전달' },
  { h: '독백(자유연기) 선정 및 개인 서사 분석', d: '첫 수업 전까지 구글독스로 전달' },
]

type CurriculumSession = { title: string; detail: string | null }
type CurriculumMonth = { month: string; theme: string; lead: string; sessions: CurriculumSession[] }

/** 8회차 커리큘럼 — 노션 원본("출연영상 심화 클래스 안내") 그대로. 2개월 코스 월 4회. 8회차 = 촬영 */
const CURRICULUM_MONTHS: CurriculumMonth[] = [
  {
    month: '첫째 달',
    theme: '심화 훈련 · 장면 연기',
    lead: '마이즈너 심화 훈련과 장면 연기',
    sessions: [
      { title: 'DEEP Repetition', detail: '레퍼런스 · 독백 서사 점검' },
      { title: 'DEEP Repetition with Monologue', detail: '파트너 선정' },
      { title: 'Scene Acting', detail: null },
      { title: 'Scene Acting', detail: null },
    ],
  },
  {
    month: '둘째 달',
    theme: '대본 분석 · 장면 만들기 · 촬영',
    lead: '대본 분석과 장면 만들기, 마지막 회차에 촬영',
    sessions: [
      { title: '대본 전달 · 대본 분석', detail: 'Perspective Repetition' },
      { title: 'Perspective Repetition · Text Repetition', detail: '장면 만들기' },
      { title: '장면 만들기', detail: null },
      { title: '촬영', detail: '로케이션 — 파주 인근' },
    ],
  },
]

const INCLUDES = [
  '본인 레퍼런스 기반 맞춤형 시나리오',
  '전문 영화팀 촬영 (카메라·조명·사운드)',
  '로케이션 촬영 (파주 인근)',
  '편집 완료 롱테이크 출연영상 납품',
]

/** 수강 유의사항 — 노션 Step4 안내 + 수강료 할인규정(04-ops/playbooks) 기준 */
const NOTICE_ITEMS = [
  { h: '출연영상 클래스를 1회 이상 수료한 멤버만 신청 가능' },
  { h: '정원(6명)이 모이면 개설', d: '신청 인원이 적으면 개강이 미뤄질 수 있습니다.' },
  { h: '재수강 할인·일시납 할인은 적용되지 않습니다' },
  { h: '제작된 영상은 KD4 액팅 스튜디오의 홍보·광고에 사용될 수 있습니다' },
]

const ADVANCED_FAQ: FaqItem[] = [
  {
    q: '누가 신청할 수 있나요?',
    a: '출연영상 클래스를 1회 이상 수료한 KD4 멤버만 신청할 수 있습니다. 신청은 카카오채널로 받습니다. 처음이라면 출연영상 클래스(3개월)부터 시작해 주세요.',
  },
  {
    q: '출연영상 클래스와 무엇이 다른가요?',
    a: '출연영상 클래스가 마이즈너 기초 훈련과 2인 장면 촬영이라면, 심화는 DEEP Repetition·Perspective Repetition 등 마이즈너 심화 훈련을 거쳐 컷을 나누지 않는 롱테이크로 촬영합니다. 2개월 집중 코스입니다.',
  },
  {
    q: '촬영은 어디서 하나요?',
    a: '8회차에 파주 인근 로케이션에서 전문 영화팀과 촬영합니다. 시나리오는 첫 수업 전 전달해 주신 레퍼런스와 독백 서사를 바탕으로 만듭니다.',
  },
  {
    q: '첫 수업 전에 무엇을 준비하나요?',
    a: '두 가지입니다. ① 원하는 대본의 방향성·소재·키워드·레퍼런스 ② 독백(자유연기) 선정과 개인 서사 분석. 둘 다 첫 수업 전까지 구글독스로 전달해 주세요.',
  },
]

/** 심화 클래스 결과물 — 기수·작품명은 /join 포트폴리오 표기, uploadDate는 유튜브 실측 */
const PORTFOLIO_VIDEOS = [
  { id: 'Cr4-qwVDkBc', title: '각자의 이유', uploadDate: '2026-02-25T02:16:13-08:00' }, // 2026-10-06 대표 (기수 미확인 — 유튜브 제목 그대로)
  { id: '7Q62XeyVLbc', title: '심화 1기 — 단편 「여배우들」', uploadDate: '2026-08-08T06:48:27-07:00' }, // 2026-10-06 대표
  { id: 'zoDJtGT3aQM', title: '심화 2기 — 단편 「그 사람이 떠나기 전날 밤」', uploadDate: '2026-05-25T05:00:30-07:00' },
  { id: 's_AE-Vy0Ka0', title: '심화 1기 — 단편 「우리들의 로맨스」', uploadDate: '2026-05-21T00:17:11-07:00' },
]

export default function AdvancedReelPage() {
  // lib/classes.ts hidden: true -> /classes (temporary, 307)
  if (ADVANCED.hidden) redirect('/classes')
  return (
    <div style={{ paddingTop: '80px', background: 'var(--bg)', minHeight: '100vh', color: '#111111' }}>
      <PageJsonLd
        schemas={[
          buildBreadcrumb([
            { name: '홈', url: SITE_URL },
            { name: '클래스', url: `${SITE_URL}/classes` },
            { name: '출연영상 심화 클래스', url: PAGE_URL },
          ]),
          buildWebPage({
            type: 'ItemPage',
            idPath: '/advanced-reel-class#webpage',
            url: PAGE_URL,
            name: '출연영상 심화 클래스 — 롱테이크 출연영상 제작 | KD4 액팅 스튜디오',
            description: '출연영상 클래스 수료자를 위한 2개월 심화 코스. 마이즈너 테크닉 심화 훈련으로 롱테이크 출연영상을 제작합니다.',
            mainEntity: { '@id': `${PAGE_URL}#course-advanced-class` },
            dateModified: LAST_UPDATED.advancedReel,
            speakableCssSelectors: ['h1', '.section-desc', '.faq-answer'],
          }),
          buildCourseFromClass(ADVANCED, { url: PAGE_URL, image: `${SITE_URL}/og-heart.jpg` }),
          buildFaqPage(ADVANCED_FAQ, PAGE_URL),
          ...PORTFOLIO_VIDEOS.map((v) => ({
            '@context': 'https://schema.org',
            '@type': 'VideoObject',
            name: `KD4 출연영상 포트폴리오 — ${v.title}`,
            description: 'KD4 액팅 스튜디오 출연영상 심화 클래스 멤버가 제작한 롱테이크 출연영상. 전문 영화팀이 촬영·편집한 배우 캐스팅용 영상입니다.',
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
      <section aria-label="출연영상 심화 클래스 소개" style={{ padding: 'clamp(72px, 12vw, 110px) 24px clamp(48px, 9vw, 80px)', background: 'linear-gradient(160deg, var(--navy-deep) 0%, var(--navy) 60%, #133f78 100%)', color: '#fff', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div aria-hidden style={{ position: 'absolute', bottom: '-100px', left: '-60px', width: '320px', height: '320px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(199,62,62,0.2), transparent 70%)' }} />
        <div className="container" style={{ position: 'relative' }}>
          <p className="section-eyebrow" lang="en" style={{ color: '#F0A8A8', marginBottom: '16px' }}>
            STEP 02 · ADVANCED REEL
          </p>
          <h1 className="section-title-serif" style={{ color: '#fff', fontSize: 'clamp(1.7rem, 4.5vw, 2.8rem)', lineHeight: 1.35, marginBottom: '16px', maxWidth: '720px', margin: '0 auto 16px', wordBreak: 'keep-all' }}>
            출연영상 심화 클래스
          </h1>
          <p style={{ fontSize: 'clamp(0.95rem, 2.6vw, 1.05rem)', color: 'rgba(255,255,255,0.86)', lineHeight: 1.7, marginBottom: '8px', maxWidth: '600px', margin: '0 auto 8px', wordBreak: 'keep-all', fontStyle: 'italic' }}>
            &ldquo;마이즈너 테크닉 심화 훈련으로 만드는 밀도 높은 롱테이크 출연영상&rdquo;
          </p>
          <p style={{ fontSize: 'clamp(0.85rem, 2.2vw, 0.95rem)', color: 'rgba(255,255,255,0.7)', marginBottom: '32px', letterSpacing: '0.03em' }}>
            {ADVANCED.course} 집중 코스 · 정원 {ADVANCED.capacity} · 출연영상 클래스 수료자 전용
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <JoinCTALink href="https://pf.kakao.com/_ximxdqn" kind="external" channel="kakao" location="advanced-reel-hero" label="카카오채널로 신청" className="btn-primary" style={{ background: '#fff', color: 'var(--navy)' }}>
              카카오채널로 신청
            </JoinCTALink>
            <JoinCTALink href="#apply" location="advanced-reel-hero" label="신청 방법" className="btn-outline" style={{ borderColor: 'rgba(255,255,255,0.4)', color: 'rgba(255,255,255,0.95)' }}>
              신청 방법
            </JoinCTALink>
          </div>
        </div>
      </section>

      {/* WHY ADVANCED */}
      <section aria-label="심화 클래스의 특징" style={{ padding: 'clamp(64px, 10vw, 96px) 0', background: 'var(--bg)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 32px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">01 — WHY ADVANCED</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>연기의 꽃, 롱테이크</h2>
            <p className="section-desc">긴 호흡 · 살아있는 연기 · 그대로 촬영</p>
          </div>
          <div style={{ maxWidth: '860px', margin: '0 auto' }}>
            <ClassListCard label="WHY ADVANCED" title="심화 클래스의 3가지 특징" rows={WHY_ADVANCED} bg="var(--bg2)" />
          </div>
        </div>
      </section>

      {/* PORTFOLIO */}
      <section aria-label="심화 클래스 결과물" style={{ padding: 'clamp(64px, 10vw, 96px) 0', background: 'var(--bg2)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 24px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">02 — PORTFOLIO</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>심화 클래스 결과물</h2>
            <p className="section-desc">출연영상 심화 클래스 멤버가 롱테이크로 촬영한 출연영상입니다.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '12px', maxWidth: '820px', margin: '0 auto' }}>
            {PORTFOLIO_VIDEOS.map((v) => (
              <div key={v.id} style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden' }}>
                <YouTubeFacade videoId={v.id} title={v.title} />
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '28px' }}>
            <Link href="/reel-production-class#portfolio" className="btn-outline" style={{ borderColor: 'var(--navy)', color: 'var(--navy)' }}>
              출연영상 클래스 포트폴리오 더보기 <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* PREP */}
      <section aria-label="사전 준비" style={{ padding: 'clamp(64px, 10vw, 96px) 0', background: 'var(--bg)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 24px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">03 — PREPARATION</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>첫 수업 전 준비</h2>
            <p className="section-desc">첫 수업 전까지 구글독스로 전달 · 본인 전용 시나리오의 출발점</p>
          </div>
          <div style={{ maxWidth: '860px', margin: '0 auto' }}>
            <ClassListCard label="CHECKLIST" title="구글독스로 전달할 2가지" rows={PREP_ITEMS} bg="var(--bg2)" />
          </div>
        </div>
      </section>

      {/* CURRICULUM */}
      <section aria-label="2개월 코스 커리큘럼" style={{ padding: 'clamp(64px, 10vw, 96px) 0', background: 'var(--bg2)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 32px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">04 — CURRICULUM</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>2개월 · 8회차</h2>
            <p className="section-desc">월 4회 · 회당 {ADVANCED.duration} · 마지막 회차에 촬영</p>
          </div>
          <div style={{ maxWidth: '860px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {CURRICULUM_MONTHS.map((m, mi) => (
              <ClassListCard
                key={m.month}
                label={`MONTH ${mi + 1}`}
                title={`${m.month} — ${m.theme}`}
                lead={m.lead}
                rows={m.sessions.map((s, si) => ({ n: `${mi * 4 + si + 1}회차`, h: s.title, d: s.detail ?? undefined }))}
                bg="var(--bg)"
              />
            ))}
          </div>
        </div>
      </section>

      {/* NOTICE */}
      <section aria-label="수강 유의사항" style={{ padding: '0 0 clamp(64px, 10vw, 96px)', background: 'var(--bg2)' }}>
        <div className="container">
          <div style={{ maxWidth: '860px', margin: '0 auto' }}>
            <ClassListCard label="NOTICE" title="신청 전 유의사항" rows={NOTICE_ITEMS} bg="var(--bg)">
              <div style={{ marginTop: '18px' }}>
                <JoinCTALink
                  href="https://pf.kakao.com/_ximxdqn"
                  kind="external"
                  channel="kakao"
                  location="advanced-reel-notice"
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
      <section aria-label="클래스 상세 정보" style={{ padding: 'clamp(64px, 10vw, 96px) 0', background: 'var(--bg)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 24px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">05 — DETAILS</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>클래스 정보</h2>
          </div>
          <ClassSpecCard cls={ADVANCED} cardBg="var(--bg2)" options={{ extra: [{ label: '신청 자격', value: '출연영상 클래스 수료자' }] }}>
            <div style={{ marginBottom: '20px' }}>
              <ClassListCard rows={ADVANCED.bullets.map((h) => ({ h }))} bg="var(--bg)" />
            </div>
            </ClassSpecCard>
        </div>
      </section>

      {/* INCLUDES */}
      <section aria-label="포함 사항" style={{ padding: 'clamp(64px, 10vw, 96px) 0', background: 'var(--bg2)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 24px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">06 — INCLUDES</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>포함 사항</h2>
            <p className="section-desc">영상 소유권은 KD4 보유 · 캐스팅 활동엔 멤버가 자유롭게 사용</p>
          </div>
          <div style={{ maxWidth: '860px', margin: '0 auto' }}>
            <ClassListCard label="INCLUDES" rows={INCLUDES.map((h) => ({ h }))} bg="var(--bg)" />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section aria-label="자주 묻는 질문" style={{ padding: 'clamp(64px, 10vw, 96px) 0', background: 'var(--bg)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 32px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">FAQ</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>자주 묻는 질문</h2>
          </div>
          <FaqAccordion items={ADVANCED_FAQ} />
        </div>
      </section>

      {/* APPLY — 수료자 전용이라 상담 폼(신규 멤버용: 베이직·출연영상·마이즈너 정규만) 대신 카카오채널 신청 (2026-10-06 대표) */}
      <section id="apply" aria-label="신청 방법" style={{ scrollMarginTop: '80px', padding: 'clamp(56px, 9vw, 80px) 0', background: 'var(--bg2)' }}>
        <div className="container">
          <div style={{ maxWidth: '560px', margin: '0 auto', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">HOW TO APPLY</p>
            <h2 className="section-title-serif" style={{ fontSize: 'clamp(1.4rem, 3.6vw, 1.9rem)', marginBottom: '12px' }}>
              신청은 카카오채널로
            </h2>
            <p className="section-desc" style={{ marginBottom: '24px' }}>
              수료 멤버 전용이라 상담 폼 대신 카카오채널로 신청받습니다.
            </p>
            <JoinCTALink
              href="https://pf.kakao.com/_ximxdqn"
              kind="external"
              channel="kakao"
              location="advanced-reel-apply"
              label="카카오채널로 신청하기"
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
              카카오채널로 신청하기
            </JoinCTALink>
            {/* 노션 「출연영상 심화 클래스 안내」 맺음말 그대로 */}
            <p style={{ fontSize: '0.92rem', color: 'var(--gray-light)', lineHeight: 1.75, marginTop: '32px', wordBreak: 'keep-all' }}>
              문의사항은 언제든 유무선으로 연락주세요.<br />
              언제나 배우분들의 성장과 동행하겠습니다.
            </p>
            <p style={{ fontFamily: 'var(--font-serif)', fontSize: '0.92rem', fontWeight: 700, color: '#111', marginTop: '6px' }}>
              KD4 액팅 스튜디오 · 유익액터스 대표 권동원 드림
            </p>
            <div style={{ marginTop: '32px', paddingTop: '20px', borderTop: '1px solid var(--border)' }}>
              <p style={{ fontSize: '0.86rem', color: 'var(--gray)', marginBottom: '0' }}>아직 출연영상 클래스를 수료하지 않았다면</p>
              <Link href="/reel-production-class#form" style={{ color: 'var(--navy)', fontWeight: 700, fontSize: '0.92rem', display: 'inline-flex', alignItems: 'center', minHeight: 44 }}>
                출연영상 클래스 상담 <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 관련 페이지 — 6개 클래스 페이지 공통 모양 */}
      <ClassCrossLinks classes={[{ href: '/reel-production-class', label: '출연영상 클래스' }, { href: '/meisner-technique-class', label: '마이즈너 테크닉 정규 클래스' }, { href: '/one-month-reel-class', label: '출연영상 1달 완성 클래스' }]} extras={[{ href: '/acting-coaches', label: '권동원 액팅 코치' }, { href: '/benefits', label: '멤버 혜택' }]} />
    </div>
  )
}
