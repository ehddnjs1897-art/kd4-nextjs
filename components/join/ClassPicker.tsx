'use client'

import { useEffect, useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { PRICE_CHANGE_AT } from '@/lib/classes'
import type { InstantClass } from '@/lib/join-instant'
import { openConsult } from '@/lib/consult-instant'
import JoinCTALink from './JoinCTALink'
import ClassCheck from './ClassCheck'
import JoinClassIcon from './JoinClassIcon'
import s from './ClassPicker.module.css'

/**
 * /join 클래스 선택 화면 (2026-11-18 대표 브리프 — 리바이저 문의 페이지 방식)
 * 큰 질문 하나 + 눈에 잘 들어오는 선택지. 타일을 누르면 「다음」 없이 그 클래스 상담창이 바로 열린다.
 *
 * - 2026-12-04 대표 «B안»: 휴대폰 한 줄씩 목록 / PC 2열. 줄마다 «나의 상황»(작게) → 클래스 이름(크게) → 「신청」 알약.
 *   처음 온 사람이 수업 이름만으로는 못 고르고, 화살표 없이도 «누르는 버튼»으로 보이게 하려는 것.
 *   움직임은 누를 때 반응만(줄이 살짝 눌리고 알약이 작아짐 → 상담창이 아래에서 올라옴). 들어올 때 움직이는 효과는 넣지 않는다.
 * - 수업 사진은 넣지 않는다 (2026-11-19 대표: «클래스 소개에 어차피 있으니까»).
 * - 네이비 바탕(흰 카드는 크림 바탕에서 눈에 안 들어온다 — 대표), 추천받기만 테두리형. 화살표 없음.
 * - 가격은 여기서 보여주지 않는다 — 누른 직후·연락처 입력 전에 상담창에서 보여준다.
 * - 타일은 링크(<a>)다: 화면이 덜 켜진 순간에 눌려도 그 클래스 소개 페이지로 가므로 «눌러도 반응 없는» 일이 없다.
 */
export default function ClassPicker({
  classes,
  id,
  location,
  variant = 'top',
}: {
  classes: InstantClass[]
  /** 구역 id — 기존 버튼들이 가리키는 #form-hero / #form 을 그대로 쓴다 */
  id: string
  /** 전환 측정용 위치 이름 */
  location: string
  variant?: 'top' | 'bottom'
}) {
  const isTop = variant === 'top'
  const Heading = isTop ? 'h1' : 'h2'

  // 인상까지 남은 날(12/31 = D-DAY). 첫 그림은 서버와 같게 null, 화면이 켜진 뒤 채운다
  const changeAt = Date.parse(PRICE_CHANGE_AT)
  const [priceExpired, setPriceExpired] = useState(false)
  const [daysLeft, setDaysLeft] = useState<number | null>(null)
  useEffect(() => {
    const left = changeAt - Date.now()
    if (left <= 0) { setPriceExpired(true); return }
    setDaysLeft(Math.floor(left / 86_400_000))
  }, [changeAt])

  function handleClick(e: React.MouseEvent<HTMLAnchorElement>, c: InstantClass) {
    // 새 탭으로 열기(⌘·Ctrl·Shift·가운데 버튼)는 막지 않는다
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    openConsult(c.key, location)
  }

  return (
    <section id={id} aria-label="클래스 선택" className={`${s.wrap} ${isTop ? s.top : s.bottom}`}>
      <div className={s.inner}>
        {isTop && <p className={s.eyebrow}>신촌 · KD4 액팅 스튜디오</p>}
        <Heading className={s.question}>
          어떤 연기 수업을 <span className={s.nowrap}>찾고 계세요?</span>
        </Heading>
        <p className={s.lead}>
          클래스를 누르면 <span className={s.nowrap}>수강료와 상담 신청이 바로 열려요.</span>
        </p>

        {isTop && <ClassCheck classes={classes} />}

        <ul className={s.grid} role="list">
          {classes.map((c) => (
            <li key={c.key}>
              <a
                href={c.href}
                className={`${s.tile} ${c.key === 'recommend' ? s.tileRecommend : ''}`}
                aria-haspopup="dialog"
                onClick={(e) => handleClick(e, c)}
              >
                <JoinClassIcon kind={c.key} className={s.icon} />
                <span className={s.text}>
                  <span className={s.sub}>{c.sub}</span>
                  <span className={s.name}>{c.pickName ?? c.nameKo ?? c.label}</span>
                </span>
                <span className={s.pill} aria-hidden="true">신청</span>
              </a>
            </li>
          ))}
        </ul>

        {/* 2027 수강료 인상 예고 — 2026-11-21 대표 «하단에 수업 인상 예정 안내 써서 배포해 · 작게 아니고 마케팅적으로 보여지게».
            오르는 클래스(lib/classes.ts nextPrice): 마이즈너 정규·출연영상·출연영상 1달·오디션·개인 레슨 (베이직·심화는 그대로).
            PRICE_CHANGE_AT이 지나면 저절로 사라진다. D-day는 화면이 켜진 뒤 계산(서버·브라우저 시각 차이로 화면이 어긋나지 않게) */}
        {isTop && !priceExpired && (
          <div className={s.priceNotice} role="note">
            <p className={s.priceHead}>
              {daysLeft !== null && <span className={s.priceBadge}>{daysLeft === 0 ? 'D-DAY' : `D-${daysLeft}`}</span>}
              <strong>12월 31일까지 등록하면 <span className={s.nowrap}>지금 수강료 그대로</span></strong>
            </p>
            <p className={s.priceSub}>
              {/* 줄바꿈 고정(12/04 대표 «줄바꿈 제대로»): 날짜 한 줄 → 클래스 목록 → (좁은 휴대폰은) «수강료가 올라요.» */}
              2027년 1월 1일부터<br />
              <span className={s.nowrap}>마이즈너·출연영상·오디션·개인 레슨</span>{' '}
              <span className={s.nowrap}>수강료가 올라요.</span>
            </p>
          </div>
        )}

        {isTop ? (
          <>
            {/* 첫 화면에 있던 세 숫자(대표 확정값)를 한 줄로 */}
            <p className={s.trust}>
              <span>현직 배우 150명 수료</span>
              <span>캐스팅 연계 3년 운영</span>
              <span>정원 6~8명 소수정예</span>
            </p>
            <p className={s.alt}>
              연기 경험 없어도 OK ·{' '}
              <JoinCTALink
                href="https://pf.kakao.com/_ximxdqn"
                kind="external"
                channel="kakao"
                location="hero"
                label="카카오로 문의하기"
                fireLead
                aria-label="카카오로 문의하기 (새 탭에서 열림)"
                className={s.altLink}
              >
                <MessageCircle aria-hidden={true} size={13} strokeWidth={2.2} />
                카카오로 문의하기
              </JoinCTALink>
            </p>
          </>
        ) : (
          <p className={s.alt}>상담은 무료예요. 접수하면 바로 안내 문자를 보내고, 1~2일 안에 대표가 직접 전화드립니다.</p>
        )}
      </div>
    </section>
  )
}
