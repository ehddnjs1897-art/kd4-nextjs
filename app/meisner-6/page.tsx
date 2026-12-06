import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { APPLY_DEADLINE_LABEL, APPLY_NEWS } from '@/lib/apply-config'
import { SITE_URL } from '@/lib/constants'
import s from './page.module.css'

/**
 * /meisner-6 — 마이즈너 테크닉 정규 클래스 6기 · 이인영 헤드코치 특별 클래스 모집 (2026-12-06 대표)
 * 일정·수강료·코치 이력은 lib/apply-config.ts 의 «meisner6» 소식과 같은 값만 쓴다.
 */
const PAGE_URL = `${SITE_URL}/meisner-6`
const KAKAO_URL = 'https://pf.kakao.com/_ximxdqn'
const NEWS = APPLY_NEWS.find((n) => n.key === 'meisner6')!
const COACH = NEWS.coach!

export const metadata: Metadata = {
  title: '마이즈너 테크닉 정규 클래스 6기 — 이인영 헤드코치 특별 클래스',
  description: '영국 마이즈너 테크닉 헤드코치 이인영 코치가 직접 진행하는 특별 클래스. 12월 28일(월) 개강 · 매주 월요일 18:00~21:00 · 3개월 12회 · 정원 8명. 서울 신촌 KD4 액팅 스튜디오.',
  alternates: { canonical: PAGE_URL },
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website', url: PAGE_URL, locale: 'ko_KR', siteName: 'KD4 액팅 스튜디오',
    title: '마이즈너 테크닉 정규 클래스 6기 — 이인영 헤드코치 특별 클래스 | KD4',
    description: '12월 28일(월) 개강 · 매주 월요일 18:00~21:00 · 3개월 12회 · 정원 8명',
    images: [{ url: `${SITE_URL}/og-heart.jpg`, width: 1200, height: 630, alt: 'KD4 액팅 스튜디오', type: 'image/jpeg' }],
  },
}

/** 월요일 12회 — 12/28 개강 · 3/29 종강 · 2/8, 3/1 휴강 */
const MONTHS: { name: string; days: { d: string; off?: boolean; start?: boolean }[] }[] = [
  { name: '12월', days: [{ d: '28', start: true }] },
  { name: '1월', days: [{ d: '4' }, { d: '11' }, { d: '18' }, { d: '25' }] },
  { name: '2월', days: [{ d: '1' }, { d: '8', off: true }, { d: '15' }, { d: '22' }] },
  { name: '3월', days: [{ d: '1', off: true }, { d: '8' }, { d: '15' }, { d: '22' }, { d: '29' }] },
]

export default function Meisner6Page() {
  return (
    <div className={s.page}>
      <div className={s.wrap}>
        <p className={s.kicker}>KD4 액팅 스튜디오 특별 클래스</p>
        <h1 className={s.h1}>마이즈너 테크닉<br />정규 클래스 6기</h1>
        <p className={s.lead}>
          영국에서 마이즈너 테크닉 헤드코치로 활동하는<br />
          <span className={s.nw}>이인영 헤드코치가</span> <span className={s.nw}>3개월 동안 직접 진행해요.</span>
        </p>

        <div className={s.hero}>
          <div className={s.photo}>
            <Image src={COACH.photo!} alt="이인영 헤드코치" fill sizes="116px" priority style={{ objectFit: 'cover' }} />
          </div>
          <div>
            <p className={s.coachName}>{COACH.name}</p>
            <p className={s.coachRole}>{COACH.role}</p>
            <p className={s.coachNote}>2017년부터 영국과 한국에서<br />액팅 코치로 활동</p>
          </div>
        </div>

        <ul className={s.facts}>
          <li><span>개강</span><b>12월 28일<br />월요일</b></li>
          <li><span>수업</span><b>매주 월<br />18:00~21:00</b></li>
          <li><span>정원</span><b>8명<br />3개월 12회</b></li>
        </ul>

        <h2 className={s.h2}>이인영 헤드코치</h2>
        <div className={s.card}>
          <ul className={s.list}>
            {COACH.career.map((c) => <li key={c}>{c}</li>)}
          </ul>
        </div>

        <h2 className={s.h2}>이런 훈련을 해요</h2>
        <div className={s.card}>
          <ul className={s.list}>
            <li><b>레피티션</b> · 액티비티 &amp; 도어 실습</li>
            <li><b>메모라이징</b> · 마이즈너식 텍스트 분석</li>
            <li><b>감정 해방</b> · 충동과 본능 회복 · 연기하지 않는 연기</li>
          </ul>
        </div>

        <h2 className={s.h2}>3개월, 월요일 12번</h2>
        <div className={s.months}>
          {MONTHS.map((m) => (
            <div key={m.name} className={s.month}>
              <span className={s.mName}>{m.name}</span>
              <span className={s.days}>
                {m.days.map((x) => (
                  <span key={x.d} className={`${s.day} ${x.off ? s.off : ''} ${x.start ? s.dayStart : ''}`}>
                    {x.d}{x.off ? ' 휴강' : x.start ? ' 개강' : ''}
                  </span>
                ))}
              </span>
            </div>
          ))}
        </div>
        <p className={s.legend}>매주 월요일 18:00~21:00 · 3월 29일 종강</p>

        <h2 className={s.h2}>수강료</h2>
        <div className={s.price}>
          <b>39만 원씩 3회 납부</b>
          <span>4회 수업 기준 39만 원 · 3개월 총 117만 원</span>
        </div>

        <h2 className={s.h2}>신청 전에 꼭 확인해 주세요</h2>
        <div className={s.card}>
          <ul className={s.list}>
            <li><b>기수제 원팀 수업</b>이라 중간 드랍은 어려워요.</li>
            <li>수업 <b>녹음 · 녹화</b>와 수업 내용의 <b>외부 공유</b>는 <span className={s.nw}>할 수 없어요.</span></li>
            <li>정원 8명이 차면 마감돼요.</li>
          </ul>
        </div>

        <p className={s.ask}>궁금한 점은 <a href={KAKAO_URL} target="_blank" rel="noopener noreferrer">카카오 채널</a>로 물어봐 주세요.</p>
      </div>

      <div className={s.bar}>
        <div className={s.barIn}>
          <p className={s.barNote}>
            <b>정규 6기 · 12/28(월) 개강</b>
            {APPLY_DEADLINE_LABEL ? `신청 마감 ${APPLY_DEADLINE_LABEL}` : '정원 8명'}
          </p>
          <Link href="/apply?pick=meisner6" className={s.cta}>수업 신청하기</Link>
        </div>
      </div>
    </div>
  )
}
