import type { Metadata } from 'next'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { CLASSES } from '@/lib/classes'
import PageJsonLd from '@/components/seo/PageJsonLd'
import { LAST_UPDATED } from '@/lib/last-updated'
import JoinCTALink from '@/components/join/JoinCTALink'
import { buildBreadcrumb, buildFaqPage, buildCourseFromClass, buildWebPage } from '@/lib/seo-schemas'
import { SITE_URL } from '@/lib/constants'
import { wonOf } from '@/lib/class-price'
import { BASIC_CURRICULUM, BASIC_FAQ, BASIC_AUDIENCE as AUDIENCE } from '@/lib/class-landing-content'
import ClassSpecCard, { courseText } from '@/components/classes/ClassSpecCard'
import ClassListCard from '@/components/classes/ClassListCard'
import ClassCrossLinks from '@/components/classes/ClassCrossLinks'

const FaqAccordion = dynamic(() => import('@/components/join/FaqAccordion'))
const JoinForm = dynamic(() => import('@/components/contact/JoinForm'))

const PAGE_URL = `${SITE_URL}/basic-acting-class`

/** 데이터 원본은 lib/classes.ts 하나 — 가격·정원·시간을 이 파일에 다시 적지 않는다 */

const BASIC = CLASSES.find((c) => c.nameKo === '베이직 클래스')!
const MEISNER = CLASSES.find((c) => c.nameKo === '마이즈너 테크닉 정규 클래스')!

export const metadata: Metadata = {
  title: '성인 취미 연기 입문 — 베이직 클래스 (연기 경험 없어도 OK)',
  description:
    `연기를 처음 배우는 성인을 위한 취미 연기 입문 클래스. 연기 경험 없어도 OK, 정원 6명 소수정예, 월 4회·회당 3시간, 월 ${wonOf('베이직 클래스')}. 서울 신촌 이대역 도보 3분 KD4 액팅 스튜디오.`,
  keywords: [
    '성인 취미 연기',
    '연기 입문',
    '취미 연기 클래스',
    '연기 배우기',
    '성인 연기학원',
    '연기 초보',
    '직장인 연기 클래스',
    '신촌 연기 입문',
  ],
  robots: { index: true, follow: true },
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: 'website',
    url: PAGE_URL,
    title: '성인 취미 연기 입문 — 베이직 클래스 | KD4 액팅 스튜디오',
    description: `연기 경험 없어도 OK. 정원 6명 소수정예, 월 4회·회당 3시간, 월 ${wonOf('베이직 클래스')}. 서울 신촌 이대역 도보 3분.`,
    images: [{ url: `${SITE_URL}/og-heart.jpg`, width: 1200, height: 630, alt: '성인 취미 연기 입문 베이직 클래스 — KD4 액팅 스튜디오', type: 'image/jpeg' }],
    locale: 'ko_KR',
    siteName: 'KD4 액팅 스튜디오',
  },
  twitter: {
    card: 'summary_large_image',
    title: '성인 취미 연기 입문 — 베이직 클래스 | KD4',
    description: `연기 경험 없어도 OK. 정원 6명 소수정예, 월 4회·회당 3시간, 월 ${wonOf('베이직 클래스')}.`,
    images: [{ url: `${SITE_URL}/og-heart.jpg`, width: 1200, height: 630, alt: '성인 취미 연기 입문 베이직 클래스 — KD4 액팅 스튜디오', type: 'image/jpeg' }],
  },
}



/** 반별 시간·코치 — 2026-12-01 대표 «저녁반은 홍수민 액팅코치» · 시간 정본 = KD4-HUB 클래스_요일_시간표.md (10/5 대표 «3:00-6:00») */
const BASIC_SLOTS = [
  { label: '낮반', time: '12:00–15:00', coach: '박우진 액팅 코치' },
  { label: '저녁반', time: '15:00–18:00', coach: '홍수민 액팅 코치' },
]


/** «1주차 · 어색함 깨기 — 핑거태그 · …» → 왼쪽 «1주차» / 굵게 «어색함 깨기» / 작게 활동 목록. 주차가 없는 줄은 그대로 */
const weekRow = (it: string) => {
  const m = it.match(/^(\d+주차) · (.+?) — (.+)$/)
  return m ? { n: m[1], h: m[2], d: m[3] } : { h: it }
}

export default function BasicActingClassPage() {
  return (
    <div style={{ paddingTop: '80px', background: 'var(--bg)', minHeight: '100vh', color: '#111111' }}>
      <PageJsonLd
        schemas={[
          buildBreadcrumb([
            { name: '홈', url: SITE_URL },
            { name: '클래스', url: `${SITE_URL}/classes` },
            { name: '베이직 클래스', url: PAGE_URL },
          ]),
          buildWebPage({
            type: 'ItemPage',
            idPath: '/basic-acting-class#webpage',
            url: PAGE_URL,
            name: '성인 취미 연기 입문 — 베이직 클래스 | KD4 액팅 스튜디오',
            description: '연기를 처음 배우는 성인을 위한 취미 연기 입문 클래스. 정원 6명 소수정예, 월 4회·회당 3시간.',
            mainEntity: { '@id': `${PAGE_URL}#course-basic-class` },
            dateModified: LAST_UPDATED.basic,
            speakableCssSelectors: ['h1', '.section-desc', '.faq-answer'],
          }),
          buildCourseFromClass(BASIC, { url: PAGE_URL, image: `${SITE_URL}/og-heart.jpg` }),
          buildFaqPage(BASIC_FAQ, PAGE_URL),
        ]}
      />

      {/* HERO */}
      <section aria-label="베이직 클래스 소개" style={{ padding: 'clamp(72px, 12vw, 110px) 24px clamp(48px, 9vw, 80px)', background: 'var(--navy)', color: '#fff', textAlign: 'center' }}>
        <div className="container">
          <p className="section-eyebrow" lang="en" style={{ color: 'rgba(255,255,255,0.75)', marginBottom: '16px' }}>
            STEP 01 · BASIC CLASS
          </p>
          <h1 className="section-title-serif" style={{ color: '#fff', fontSize: 'clamp(1.7rem, 4.5vw, 2.8rem)', lineHeight: 1.35, marginBottom: '16px', maxWidth: '720px', margin: '0 auto 16px', wordBreak: 'keep-all' }}>
            성인 취미 연기 입문 — 베이직 클래스
          </h1>
          <p style={{ fontSize: 'clamp(0.95rem, 2.6vw, 1.05rem)', color: 'rgba(255,255,255,0.86)', lineHeight: 1.7, marginBottom: '8px', maxWidth: '560px', margin: '0 auto 8px', wordBreak: 'keep-all', fontStyle: 'italic' }}>
            &ldquo;{BASIC.quote}&rdquo;
          </p>
          <p style={{ fontSize: 'clamp(0.85rem, 2.2vw, 0.95rem)', color: 'rgba(255,255,255,0.75)', marginBottom: '32px', letterSpacing: '0.03em', wordBreak: 'keep-all' }}>
            {BASIC.note} · 정원 {BASIC.capacity}
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <JoinCTALink href="#form" location="basic-hero" label="무료 상담 신청" className="btn-primary" style={{ background: '#fff', color: 'var(--navy)' }}>
              무료 상담 신청
            </JoinCTALink>
            <JoinCTALink href="https://pf.kakao.com/_ximxdqn" kind="external" channel="kakao" location="basic-hero" label="카카오 채널 문의" className="btn-outline" style={{ borderColor: 'rgba(255,255,255,0.4)', color: 'rgba(255,255,255,0.95)' }}>
              카카오 채널 문의
            </JoinCTALink>
          </div>
        </div>
      </section>

      {/* 한눈에 — 2026-12-01 대표 «텍스트 가독성 떨어져»: 긴 문단 → 정보 카드 한 장(오디션 페이지와 같은 자리). 아래 «수업 방식과 수강료» 섹션은 이 카드로 합침 */}
      <section aria-label="베이직 클래스 한눈에" style={{ padding: 'clamp(48px, 8vw, 72px) 0 clamp(24px, 4vw, 32px)', background: 'var(--bg)' }}>
        <div className="container" style={{ maxWidth: '760px' }}>
          <p className="section-desc" style={{ maxWidth: '720px', margin: '0 auto 24px', textAlign: 'center' }}>
            연기를 처음 배우는 성인을 위한 취미 클래스입니다. 연기 경험이 없어도 시작할 수 있습니다.
          </p>
          <ClassSpecCard
            cls={BASIC}
            options={{
              schedule: '매주 토요일',
              coach: null,
              extra: [
                ...BASIC_SLOTS.map((s) => ({ label: s.label, value: `${s.time} · ${s.coach}` })),
                { label: '장소', value: '이대역 5번 출구 도보 3분', note: '서대문구 이화여대1안길 12 아리움3차 1층 101호' },
                { label: '납부', value: '월납·일시납 · 계좌이체·카드' },
              ],
            }}
          />
        </div>
      </section>

      {/* 01 — WHO — 2026-12-01 대표 «텍스트로 가급적 적지 말고»: 설명 카드 3장 → 목록 카드 한 장 */}
      <section aria-label="누구를 위한 클래스인가" style={{ padding: 'clamp(48px, 9vw, 80px) 0', background: 'var(--bg2)' }}>
        <div className="container" style={{ maxWidth: '860px' }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <p className="section-eyebrow" lang="en">01 — WHO</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>누구를 위한 클래스인가</h2>
            <p className="section-desc">배우 준비가 아닌, 연기를 처음 접하는 성인을 위한 입문 트랙.</p>
          </div>
          <ClassListCard bg="var(--bg)" rows={AUDIENCE.map(({ title, desc }) => ({ h: title, d: desc }))} />
        </div>
      </section>

      {/* 02 — CURRICULUM — 오디션 A to Z 카드 모양으로 월별 카드 */}
      <section aria-label="무엇을 배우나" style={{ padding: 'clamp(48px, 9vw, 80px) 0', background: 'var(--bg)' }}>
        <div className="container" style={{ maxWidth: '860px' }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <p className="section-eyebrow" lang="en">02 — CURRICULUM</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>3개월 동안 무엇을 배우나</h2>
            <p className="section-desc">감정 해방 · 마이즈너 테크닉 기초 · 독백 · 장면연기</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {BASIC_CURRICULUM.map(({ month, theme, lead, items }) => (
              <ClassListCard key={month} label={month} title={theme} lead={lead} rows={items.map(weekRow)} />
            ))}
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--gray-light)', lineHeight: 1.7, textAlign: 'center', marginTop: '16px', wordBreak: 'keep-all' }}>
            첫 달은 대본 연기 없이 — 몸을 쓰고, 표현하고, 상대와 반응하며 놉니다.
          </p>
        </div>
      </section>

      {/* 03 — NEXT STEP */}
      <section aria-label="베이직 다음 단계" style={{ padding: 'clamp(48px, 9vw, 80px) 0', background: 'var(--bg)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 28px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">03 — NEXT STEP</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>베이직 다음 단계</h2>
            <p className="section-desc">더 진지하게 배우고 싶다면 — 마이즈너 테크닉 정규 클래스.</p>
          </div>
          <div style={{ maxWidth: '640px', margin: '0 auto 28px' }}>
            <ClassListCard
              title={MEISNER.nameKo}
              lead="STEP 1 베이직·마이즈너 정규·출연영상·오디션 테크닉 → STEP 2 출연영상 심화 → STEP 3 액터스 리더"
              labelWidth={72}
              rows={[
                { n: '지도', h: `${MEISNER.instructor} 직강` },
                ...(MEISNER.course ? [{ n: '코스', h: courseText(MEISNER.course) }] : []),
                { n: '일정', h: `${MEISNER.schedule} · 회당 ${MEISNER.duration}` },
                { n: '정원', h: MEISNER.capacity },
                { n: '월 수강료', h: `₩${MEISNER.price}` },
              ]}
            />
          </div>
          <nav aria-label="다음 단계 클래스 바로가기" style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/meisner-technique-class" style={{ display: 'inline-block', padding: '11px 22px', background: 'var(--bg2)', border: '1px solid var(--border-strong)', borderRadius: '8px', fontSize: '0.88rem', fontWeight: 600, color: 'var(--navy)', textDecoration: 'none' }}>
              마이즈너 테크닉 정규 클래스 →
            </Link>
            <Link href="/classes" style={{ display: 'inline-block', padding: '11px 22px', background: 'var(--bg2)', border: '1px solid var(--border-strong)', borderRadius: '8px', fontSize: '0.88rem', fontWeight: 600, color: 'var(--navy)', textDecoration: 'none' }}>
              전체 클래스 보기 →
            </Link>
          </nav>
        </div>
      </section>

      {/* FAQ */}
      <section aria-label="자주 묻는 질문" style={{ padding: 'clamp(48px, 9vw, 80px) 0', background: 'var(--bg2)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', margin: '0 auto 32px', textAlign: 'center' }}>
            <p className="section-eyebrow" lang="en">FAQ</p>
            <h2 className="section-title-serif" style={{ marginBottom: '12px' }}>자주 묻는 질문</h2>
          </div>
          <FaqAccordion items={BASIC_FAQ} />
        </div>
      </section>

      {/* FORM */}
      <section id="form" aria-label="무료 상담 신청" style={{ scrollMarginTop: '80px', padding: 'clamp(56px, 9vw, 80px) 0', background: 'var(--bg)' }}>
        <div className="container">
          <div style={{ maxWidth: '520px', margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <p className="section-eyebrow">무료 상담 신청</p>
              <h2 className="section-title-serif" style={{ fontSize: 'clamp(1.4rem, 3.6vw, 1.9rem)', marginBottom: '8px' }}>
                베이직 클래스 상담
              </h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--gray-light)', lineHeight: 1.7 }}>
                이름·연락처만 남기시면 24시간 이내 SMS로 연락드립니다.
              </p>
            </div>
            <JoinForm initialClass="베이직 클래스" />
          </div>
        </div>
      </section>

      {/* 관련 페이지 — 6개 클래스 페이지 공통 모양 */}
      <ClassCrossLinks classes={[{ href: '/meisner-technique-class', label: '마이즈너 테크닉 정규 클래스' }, { href: '/audition-technique-class', label: '오디션 테크닉 클래스' }]} extras={[{ href: '/sinchon-acting-academy', label: '신촌 스튜디오 오시는 길' }, { href: '/faq', label: '자주 묻는 질문' }]} />
    </div>
  )
}
