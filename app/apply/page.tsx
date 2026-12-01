import type { Metadata } from 'next'
import ApplyForm from '@/components/apply/ApplyForm'
import { APPLY_OPEN, APPLY_TITLE } from '@/lib/apply-config'

/**
 * /apply — 매달 수업 신청 (로그인 없이 · 구글폼 대체, 2026-12-02)
 * 달·클래스 목록은 lib/apply-config.ts 한 곳만 고친다.
 */
export const metadata: Metadata = {
  title: '수업 신청',
  description: 'KD4 액팅 스튜디오 매달 수업 신청',
  robots: { index: false, follow: false },
}

export default function ApplyPage() {
  if (!APPLY_OPEN) {
    return (
      <div style={{ background: 'var(--bg)', minHeight: '100vh', paddingTop: 64 }}>
        <div style={{ maxWidth: 480, margin: '0 auto', padding: 'clamp(64px,12vw,120px) 24px', textAlign: 'center', fontFamily: 'var(--font-sans)' }}>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.5rem,4vw,2rem)', fontWeight: 700, color: 'var(--white)', marginBottom: 14 }}>
            {APPLY_TITLE}이 마감됐어요
          </h1>
          <p style={{ fontSize: 15, color: 'var(--gray)', lineHeight: 1.7, marginBottom: 28 }}>
            다음 달 신청이 열리면 다시 안내드릴게요.<br />
            궁금한 점은 카카오 채널로 물어봐 주세요.
          </p>
          <a href="https://pf.kakao.com/_ximxdqn" target="_blank" rel="noopener noreferrer"
            style={{ display: 'inline-block', padding: '14px 28px', background: 'var(--navy)', color: '#fff', borderRadius: 14, textDecoration: 'none', fontWeight: 600 }}>
            카카오 채널
          </a>
        </div>
      </div>
    )
  }
  return <ApplyForm />
}
