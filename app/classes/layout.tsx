/**
 * /classes 페이지는 'use client' 컴포넌트라 metadata를 직접 export 못 함.
 * 이 layout이 metadata 전담 — children은 그대로 패스스루.
 */
import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/constants'
import PageJsonLd from '@/components/seo/PageJsonLd'
import { LAST_UPDATED } from '@/lib/last-updated'
import { buildBreadcrumb, buildCourseFromClass, buildWebPage } from '@/lib/seo-schemas'
import { VISIBLE_CLASSES } from '@/lib/classes'

const PAGE_URL = `${SITE_URL}/classes`

// 전용 랜딩 페이지가 있는 클래스는 해당 URL 사용 (나머지는 /classes 기본)
const CLASS_PAGE_URLS: Record<string, string> = {
  '마이즈너 테크닉 정규 클래스': `${SITE_URL}/meisner-technique-class`,
  '출연영상 클래스': `${SITE_URL}/reel-production-class`,
  '베이직 클래스': `${SITE_URL}/basic-acting-class`,
  '오디션 테크닉 클래스': `${SITE_URL}/audition-technique-class`,
  '출연영상 심화 클래스': `${SITE_URL}/advanced-reel-class`,
  '출연영상 1달 완성 클래스': `${SITE_URL}/one-month-reel-class`,
}

export const metadata: Metadata = {
  title: '연기 클래스 8개 — 베이직·마이즈너·출연영상·1:1 연기 레슨',
  description:
    '베이직·마이즈너 테크닉 정규·출연영상·오디션 테크닉·개인 레슨까지 마이즈너 테크닉 기반 8개 연기 클래스. 현역 배우가 직접 지도하는 소수정예 수업의 수강료·일정·커리큘럼을 한눈에 비교하세요. 서울 신촌 이대역 도보 3분.',
  keywords: [
    '연기 클래스',
    '마이즈너 클래스',
    '출연영상 클래스',
    '오디션 클래스',
    '연기 입문',
    '연기학원',
    '신촌 연기학원',
  ],
  robots: { index: true, follow: true },
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: 'website',
    url: PAGE_URL,
    title: '연기 클래스 전체 보기 — KD4 액팅 스튜디오',
    description:
      '베이직부터 액터스 리더까지 8개 클래스. 마이즈너 테크닉 기반 연기 훈련 · 출연영상 · 캐스팅 연계.',
    images: [{ url: `${SITE_URL}/og-heart.jpg`, width: 1200, height: 630, alt: 'KD4 액팅 스튜디오 — 연기 클래스', type: 'image/jpeg' }],
    locale: 'ko_KR',
    siteName: 'KD4 액팅 스튜디오',
  },
  twitter: {
    card: 'summary_large_image',
    title: '연기 클래스 전체 보기 — KD4',
    description: '베이직부터 출연영상·오디션까지 8개 클래스. 마이즈너 테크닉 기반 소수정예 연기 훈련.',
    images: [{ url: `${SITE_URL}/og-heart.jpg`, width: 1200, height: 630, alt: 'KD4 액팅 스튜디오 — 연기 클래스', type: 'image/jpeg' }],
  },
}

const classItemListSchema = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: '연기 클래스 전체 목록',
  url: PAGE_URL,
  numberOfItems: VISIBLE_CLASSES.length,
  itemListElement: VISIBLE_CLASSES.map((cls, i) => {
    const courseUrl = CLASS_PAGE_URLS[cls.nameKo] ?? PAGE_URL
    const courseSlug = cls.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')
    return {
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Course',
        '@id': `${courseUrl}#course-${courseSlug}`,
        name: `${cls.nameKo} (${cls.nameEn})`,
        url: courseUrl,
      },
    }
  }),
}

export default function ClassesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageJsonLd schemas={[
        buildBreadcrumb([
          { name: '홈', url: SITE_URL },
          { name: '연기 클래스', url: PAGE_URL },
        ]),
        buildWebPage({
          type: 'CollectionPage',
          idPath: '/classes#webpage',
          url: PAGE_URL,
          name: '연기 클래스 전체 보기 — KD4 액팅 스튜디오',
          description: '베이직·마이즈너 정규·출연영상·심화·오디션·개인 레슨. 마이즈너 테크닉 기반 8개 클래스.',
          dateModified: LAST_UPDATED.classes,
          speakableCssSelectors: ['h1', 'h2'],
        }),
        classItemListSchema,
        ...VISIBLE_CLASSES.map((cls) => buildCourseFromClass(cls, { url: CLASS_PAGE_URLS[cls.nameKo] ?? PAGE_URL, image: `${SITE_URL}/og-heart.jpg` })),
      ]} />
      {children}
    </>
  )
}
