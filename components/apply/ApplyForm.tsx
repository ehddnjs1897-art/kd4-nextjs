'use client'

/**
 * 매달 수업 신청 페이지 (/apply) — 구글폼 대체 (2026-12-02)
 * 질문·클래스·이번 달 소식은 lib/apply-config.ts 에서만 고친다. 클래스 자세한 설명은 lib/classes.ts 그대로.
 * 톤: Apple식 카드 리스트 (흰 카드 · 얇은 구분선 · 네이비 한 색) + 수업 사진 · 순서 그림 · 팝업
 */
import { useEffect, useId, useRef, useState } from 'react'
import { gsap } from 'gsap'
import Image from 'next/image'
import s from './apply.module.css'
import Sheet from './Sheet'
import { CLASSES, VISIBLE_CLASSES, type ClassItem } from '@/lib/classes'
import {
  APPLY_TITLE,
  APPLY_DEADLINE_LABEL,
  APPLY_DETAIL_URL,
  APPLY_OK_PHOTOS,
  APPLY_NEWS,
  APPLY_CLASS_COACHES,
  APPLY_CLASS_DIRECTORS,
  type ApplyCoach,
  type ApplyNews,
  CLASS_OPTIONS,
  CLASS_GROUPS,
  CURRENT_CLASS_GROUPS,
  APPLY_RECOMMEND,
  type ApplyClassIcon,
  REST_NEXT,
  CONSULT_OPTIONS,
  ACTIVITY_OPTIONS,
  MEISNER_OPTIONS,
  TIME_OPTIONS,
  WEEKDAYS,
  EXTRA_SERVICE_OPTIONS,
  OTHER_SERVICE_OPTIONS,
  SOURCE_OPTIONS,
  PAYMENT_INFO,
  PAY_OPTIONS,
  type PayMethod,
} from '@/lib/apply-config'

type Track = 'new' | 'member' | 'other'
interface Option { value: string; note?: string }
type IconKind = ApplyClassIcon | 'pin' | 'phone' | 'bookmark' | 'spark'
interface ClassRow extends Option { label?: string; tag?: string; group?: string; icon?: IconKind; detailClass?: string; detailNews?: string }
type Detail =
  | { kind: 'class'; item: ClassItem }
  | { kind: 'news'; item: ApplyNews; fromList?: boolean }
  | { kind: 'newsList' }
  | { kind: 'path' }

const KAKAO_URL = 'https://pf.kakao.com/_ximxdqn'

const TRACKS: { value: Track; label: string; sub: string; icon: IconKind }[] = [
  { value: 'new', label: '처음이에요', sub: 'KD4 수업이 처음인 분', icon: 'sprout' },
  { value: 'member', label: 'KD4 멤버', sub: '지금 수업을 듣고 있는 멤버', icon: 'person' },
  { value: 'other', label: '기타 서비스', sub: '개인 상담 · 프로필·영상 수정', icon: 'spark' },
]

/** «지금 듣는 클래스» 줄 왼쪽 그림 */
const CURRENT_ICONS: Record<string, IconKind> = {
  '베이직 클래스': 'sprout',
  '마이즈너 테크닉 정규 클래스': 'pair',
  '액터스 리더 클래스': 'flag',
  '출연영상 클래스': 'camera',
  '출연영상 심화 클래스': 'camera',
  '출연영상 1달 완성 클래스': 'calendar',
  '오디션 테크닉 클래스': 'clapper',
  '개인 레슨': 'person',
}

/** 한 화면에 질문 하나 — 신청 구분마다 지나가는 화면 순서 */
type StepKey = 'track' | 'activity' | 'classes' | 'meisner' | 'when' | 'source' | 'current' | 'extras' | 'services' | 'me' | 'pay' | 'rest'
const FLOW: Record<Track, StepKey[]> = {
  // 2026-12-06 대표: 이름·연락처는 두 번째 화면
  // 2026-12-06 대표: 희망 수업 시간은 클래스를 고른 바로 다음 화면
  new: ['track', 'me', 'activity', 'classes', 'when', 'meisner', 'source', 'pay'],
  member: ['track', 'me', 'current', 'classes', 'rest', 'when', 'extras', 'pay'],
  other: ['track', 'me', 'services'],
}

const opts = (list: readonly string[]): Option[] => list.map((v) => ({ value: v }))
const classRows = (t: 'new' | 'member'): ClassRow[] =>
  CLASS_OPTIONS.filter((c) => c.tracks.includes(t)).map((c) => ({
    value: c.name, label: c.label, tag: c.tag, note: c.note, group: c.group, icon: c.icon, detailClass: c.detailClass, detailNews: c.detailNews,
  }))

/** 클래스 목록 위에 따로 두는 버튼 — 신규는 «먼저 상담», 멤버는 «수업 유지» */
const CONSULT_ROWS: ClassRow[] = CONSULT_OPTIONS.map((v) => ({ value: v, icon: v.includes('전화') ? 'phone' : 'pin' }))
const REST_ROWS: ClassRow[] = [{ value: REST_NEXT, icon: 'calendar' }]
const NEW_CLASS_ROWS: ClassRow[] = classRows('new')
const MEMBER_CLASS_ROWS: ClassRow[] = classRows('member')

/** 허락된 사진만 화면에 (lib/apply-config.ts APPLY_OK_PHOTOS) */
const okPhoto = (src?: string): src is string => Boolean(src && APPLY_OK_PHOTOS.includes(src))

const BURST = Array.from({ length: 14 }, (_, i) => i)

export default function ApplyForm() {
  const uid = useId()
  const [track, setTrack] = useState<Track>('new')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [classes, setClasses] = useState<string[]>([])
  const [current, setCurrent] = useState<string[]>([])
  const basicCount = classes.filter((c) => c.startsWith('베이직 클래스')).length
  const basicOnly = basicCount > 0 && basicCount === classes.length
  const basicMixed = basicCount > 0 && !basicOnly
  // 상담만 고른 신규 — 결제 화면을 건너뛴다
  const consultOnly = track === 'new' && classes.length > 0 && classes.every((c) => CONSULT_OPTIONS.includes(c))
  // 베이직만 고른 사람은 반(낮·저녁)에서 시간이 이미 정해진다 — 시간·요일 화면을 건너뛴다
  // 다음 달 휴면 신청 — 사유만 적고 끝낸다 (시간·추가 서비스·결제 화면 없음)
  const restOnly = track === 'member' && classes.includes(REST_NEXT)
  // 시간이 이미 정해진 클래스(마이즈너 정규 6기)만 고른 경우 — 시간·요일 화면을 건너뛴다
  const fixedOnly = classes.length > 0 && classes.every((c) => CLASS_OPTIONS.find((o) => o.name === c)?.detailNews === 'meisner6')
  const basicTime = !basicOnly ? '' : basicCount === 2 ? '둘 다 상관없음' : classes[0].includes('저녁') ? '저녁 타임' : '낮 타임'
  const [extras, setExtras] = useState<string[]>([])
  const [services, setServices] = useState<string[]>([])
  const [activity, setActivity] = useState('')
  const [meisner, setMeisner] = useState('')
  const [source, setSource] = useState('')
  const [referrer, setReferrer] = useState('')
  const [time, setTime] = useState('')
  const [days, setDays] = useState<string[]>([])
  const [dayMemo, setDayMemo] = useState('')
  const [feedback, setFeedback] = useState('')
  const [restReason, setRestReason] = useState('')
  const [payMethod, setPayMethod] = useState<PayMethod | ''>('')
  const [receipt, setReceipt] = useState('')
  const [consent, setConsent] = useState(false)
  const [website, setWebsite] = useState('') // 봇 차단용 숨은 칸
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [detail, setDetail] = useState<Detail | null>(null)
  const doneRef = useRef<HTMLDivElement>(null)

  // 한 화면에 질문 하나 — 몇 번째 화면인지 · 어느 쪽에서 들어올지
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState<1 | -1>(1)
  const [picked, setPicked] = useState(false) // 첫 화면에서 신청 구분을 골랐는지
  const [moved, setMoved] = useState(false) // 한 번이라도 화면을 옮겼는지 (첫 화면은 움직임 없이 바로 보인다)
  const autoRef = useRef(0)
  const headRef = useRef<HTMLHeadingElement>(null)

  // 화면이 바뀌면 맨 위로 올리고, 새 질문 제목으로 초점을 옮긴다
  useEffect(() => {
    if (!moved) return
    window.scrollTo({ top: 0 })
    headRef.current?.focus({ preventScroll: true })
  }, [step, moved])
  useEffect(() => () => window.clearTimeout(autoRef.current), [])
  const pickRef = useRef<(typeof CLASS_OPTIONS)[number] | null>(null)
  // 모집 페이지에서 넘어온 경우(/apply?pick=meisner6) — 그 클래스를 미리 골라 둔다
  useEffect(() => {
    const pick = new URLSearchParams(window.location.search).get('pick')
    pickRef.current = (pick && CLASS_OPTIONS.find((c) => c.detailNews === pick)) || null
  }, [])

  // 휴대폰·브라우저 «뒤로/앞으로» 버튼으로도 화면이 한 칸씩 움직인다 (페이지를 벗어나며 적은 내용이 날아가지 않게)
  const stepRef = useRef(0)
  const pendingErr = useRef('') // 앞 화면으로 데려갈 때 그 화면에서 보여 줄 안내
  useEffect(() => { stepRef.current = step }, [step])
  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      const st0 = e.state as { applyStep?: unknown } | null
      const to = typeof st0?.applyStep === 'number' ? st0.applyStep : 0
      window.clearTimeout(autoRef.current)
      setError(pendingErr.current)
      pendingErr.current = ''
      setMoved(true)
      setDir(to > stepRef.current ? 1 : -1)
      setStep(to)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // 신청 완료 — 체크 둘레로 점이 터지고, 신청한 내용이 차례로 올라온다
  useEffect(() => {
    if (!done || !doneRef.current) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const dist = (i: number) => 54 + (i % 3) * 14
      const ang = (i: number) => (i / BURST.length) * Math.PI * 2
      gsap.timeline({ delay: 0.55 })
        .set('[data-burst]', { opacity: 1 })
        .to('[data-burst]', {
          x: (i: number) => Math.cos(ang(i)) * dist(i),
          y: (i: number) => Math.sin(ang(i)) * dist(i),
          scale: 0.3, opacity: 0, duration: 0.9, ease: 'expo.out',
        })
      const rows = gsap.from('[data-done-row]', { y: 14, opacity: 0, duration: 0.5, stagger: 0.07, delay: 0.75, ease: 'power2.out' })
      const safety = window.setTimeout(() => rows.progress(1), 2500)
      return () => window.clearTimeout(safety)
    }, doneRef.current)
    return () => mm.revert()
  }, [done])

  function switchTrack(t: Track) {
    setTrack(t)
    const pre = pickRef.current
    setClasses(pre && (pre.tracks as string[]).includes(t) ? [pre.name] : [])
    setError('')
  }

  /** 계좌이체를 고르면 현금영수증 번호 칸에 연락처를 미리 넣어 둔다 (바꿀 수 있음) */
  function pickPay(m: PayMethod) {
    setPayMethod(m)
    if (m === '계좌이체' && !receipt.trim()) setReceipt(fmtNum(phone))
  }

  function toggle(list: string[], set: (v: string[]) => void, v: string) {
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v])
  }

  function openRowDetail(r: ClassRow) {
    if (r.detailNews) {
      const n = APPLY_NEWS.find((x) => x.key === r.detailNews)
      if (n) return setDetail({ kind: 'news', item: n })
    }
    if (r.detailClass) {
      const c = CLASSES.find((x) => x.nameKo === r.detailClass)
      if (c) setDetail({ kind: 'class', item: c })
    }
  }

  async function submit() {
    setError('')
    const digits = phone.replace(/\D/g, '')
    const focusField = (id: string) => {
      const el = document.getElementById(id)
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      el?.focus({ preventScroll: true })
    }
    if (!name.trim()) {
      if (key === 'me') focusField(`${uid}-name`)
      return backTo('me', '이름을 적어 주세요.')
    }
    if (!/^01[016789]\d{7,8}$/.test(digits)) {
      if (key === 'me') focusField(`${uid}-phone`)
      return backTo('me', '연락처를 확인해 주세요. (예: 010-1234-5678)')
    }
    if (track === 'new') {
      if (!activity) return backTo('activity', '지금 활동 상태를 선택해 주세요.')
      if (classes.length === 0) return backTo('classes', '상담이나 클래스를 하나 이상 선택해 주세요.')
      if (!meisner) return backTo('meisner', '마이즈너 테크닉 경험을 선택해 주세요.')
      if (!source) return backTo('source', 'KD4를 알게 된 경로를 선택해 주세요.')
    } else if (track === 'member') {
      if (current.length === 0) return backTo('current', '지금 듣고 있는 클래스를 선택해 주세요.')
      if (classes.length === 0) return backTo('classes', '이번 달 수강할 클래스를 선택해 주세요.')
      if (restOnly && !restReason.trim()) {
        focusField(`${uid}-rest`)
        return setError('휴면 사유를 적어 주세요.')
      }
    } else if (services.length === 0) {
      return backTo('services', '원하시는 서비스를 선택해 주세요.')
    }
    const receiptDigits = receipt.replace(/\D/g, '')
    if (track !== 'other' && !consultOnly && !restOnly) {
      if (!payMethod) {
        focusField(`${uid}-pay`)
        return setError('수강료 결제 방법을 골라 주세요.')
      }
      if (payMethod === '계좌이체' && !/^\d{10,19}$/.test(receiptDigits)) {
        focusField(`${uid}-receipt`)
        return setError('현금영수증 받을 번호를 확인해 주세요. (휴대폰 번호 또는 사업자번호)')
      }
    }
    if (!consent) return setError('개인정보 수집·이용에 동의해 주세요.')

    const unavailable = basicOnly || fixedOnly ? '' : [days.length ? `${days.join(', ')}요일` : '', dayMemo.trim()].filter(Boolean).join(' / ')

    setLoading(true)
    try {
      const res = await fetch('/api/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          track, name: name.trim(), phone: digits, classes, current, extras, services,
          activity, meisner, source, referrer: source === '지인소개' ? referrer : '',
          time: basicOnly ? basicTime : fixedOnly ? '' : time, unavailable, feedback, consent, website,
          restReason: restOnly ? restReason.trim() : '',
          pay: track !== 'other' && !restOnly ? payMethod : '',
          receipt: track !== 'other' && !restOnly && payMethod === '계좌이체' ? receiptDigits : '',
        }),
      })
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string }
      if (!res.ok || !data.ok) {
        setError(data.error || '신청 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.')
        return
      }
      setDone(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {
      setError('인터넷 연결을 확인하고 다시 시도해 주세요.')
    } finally {
      setLoading(false)
    }
  }

  const sheetTitle =
    detail?.kind === 'class' ? detail.item.nameKo
    : detail?.kind === 'news' ? detail.item.title
    : detail?.kind === 'newsList' ? NEWS_LIST_TITLE
    : '나에게 맞는 클래스 찾기'
  const sheet = (
    <Sheet open={detail !== null} onClose={() => setDetail(null)} title={sheetTitle}>
      {detail?.kind === 'class' && <ClassDetail item={detail.item} />}
      {detail?.kind === 'news' && (
        <NewsDetail item={detail.item} onBack={detail.fromList ? () => setDetail({ kind: 'newsList' }) : undefined} />
      )}
      {detail?.kind === 'newsList' && <NewsList memberOnly={track === 'member'} onPick={(n) => setDetail({ kind: 'news', item: n, fromList: true })} />}
      {detail?.kind === 'path' && <PathDetail />}
    </Sheet>
  )

  if (done) {
    const picked = (track === 'other' ? services : classes).map((v) => CLASS_OPTIONS.find((c) => c.name === v)?.label ?? v)
    const paid = track !== 'other' && !consultOnly && !restOnly
    return (
      <Shell>
        <div ref={doneRef}>
        <div style={{ textAlign: 'center', marginBottom: 26 }}>
          <span className={s.burst} style={{ marginBottom: 14 }}>
            {BURST.map((i) => <span key={i} className={s.burstDot} data-burst aria-hidden="true" />)}
            <svg width="72" height="72" viewBox="0 0 56 56" fill="none" aria-hidden="true" style={{ display: 'block' }}>
              <circle className={s.doneCircle} cx="28" cy="28" r="25" stroke="var(--navy)" strokeWidth="3" />
              <path className={s.doneCheck} d="M17 29l7.5 7.5L40 21" stroke="var(--navy)" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <h1 style={{ ...st.title, marginBottom: 10 }}>신청이 접수됐어요</h1>
          <p style={st.lead}>
            {name.trim()}님, 신청해 주셔서 고마워요.
            {paid && payMethod === '계좌이체' && <><br />수강료는 아래 계좌로 보내 주세요.</>}
            {paid && payMethod === '카드결제' && <><br />카드 결제 링크는 적어 주신 연락처로 보내 드릴게요.</>}
            {consultOnly && <><br />상담 일정은 적어 주신 연락처로 안내해 드릴게요.</>}
            {restOnly && <><br />다음 달 휴면 신청을 받았어요. 확인 후 연락드릴게요.</>}
          </p>
        </div>
        <p style={st.caption}>신청한 내용</p>
        <div style={{ ...st.card, padding: '6px 16px' }}>
          {picked.map((v, i) => (
            <div key={v} data-done-row>
              {i > 0 && <div style={{ ...st.sep, marginLeft: 0 }} />}
              <p style={{ margin: 0, padding: '12px 0', fontSize: 15, color: 'var(--white)', lineHeight: 1.5 }}>{v}</p>
            </div>
          ))}
        </div>
        {paid && payMethod === '계좌이체' && (
          <>
            <p style={st.caption}>수강료 계좌</p>
            <div style={{ ...st.card, padding: '14px 16px' }}>
              <BankAccount />
              <div style={{ ...st.sep, margin: '12px 0' }} />
              <p style={{ fontSize: 15, color: 'var(--white)', margin: 0, lineHeight: 1.6 }}>
                현금영수증은 {fmtNum(receipt)} 번호로 발행해 드려요.
              </p>
            </div>
          </>
        )}
        {paid && payMethod === '카드결제' && (
          <>
            <p style={st.caption}>수강료 결제</p>
            <div style={{ ...st.card, padding: '14px 16px' }}>
              <p style={{ fontSize: 15, color: 'var(--white)', margin: 0, lineHeight: 1.6 }}>
                {fmtNum(phone)}(으)로 카드 결제 링크를 보내 드릴게요.
              </p>
              <p style={{ fontSize: 13, color: 'var(--gray)', margin: '6px 0 0', lineHeight: 1.6 }}>
                받은 링크를 눌러 매월 10일까지 결제해 주세요.
              </p>
            </div>
          </>
        )}
        <a href={KAKAO_URL} target="_blank" rel="noopener noreferrer" className={s.focusable}
          style={{ ...st.primary, display: 'block', textAlign: 'center', textDecoration: 'none' }}>
          카카오 채널로 문의하기
        </a>
        <NewsButton onOpen={() => setDetail({ kind: 'newsList' })} />
        </div>
        {sheet}
      </Shell>
    )
  }

  const rows = track === 'new' ? NEW_CLASS_ROWS : MEMBER_CLASS_ROWS
  const flow = FLOW[track].filter((k) =>
    !(k === 'pay' && consultOnly) && !(k === 'when' && (basicOnly || fixedOnly))
    && !(k === 'rest' && !restOnly) && !(restOnly && (k === 'when' || k === 'extras' || k === 'pay')))
  const cur = picked ? Math.min(step, flow.length - 1) : 0
  const key: StepKey = flow[cur]
  const last = picked && cur === flow.length - 1

  /** 화면 옮기기 — 앞으로 가면 오른쪽에서, 뒤로 가면 왼쪽에서 들어온다 */
  function go(to: number) {
    window.clearTimeout(autoRef.current)
    setError('')
    setMoved(true)
    if (to < cur) return window.history.back() // 휴대폰 «뒤로» 버튼과 같은 길 (아래 popstate 에서 화면을 옮긴다)
    const target = Math.min(to, flow.length - 1)
    window.history.pushState({ applyStep: target }, '')
    setDir(1)
    setStep(target)
  }

  /** 앞 화면의 답이 빠졌으면 그 화면으로 데려가서 알려 준다 (지금 화면이면 그 자리에서 알린다) */
  function backTo(k: StepKey, msg: string) {
    const at = flow.indexOf(k)
    if (at < 0 || at >= cur) return setError(msg)
    window.clearTimeout(autoRef.current)
    pendingErr.current = msg
    setMoved(true)
    window.history.go(at - cur)
  }

  /** 하나만 고르는 화면 — 고르면 표시가 찍힌 뒤 바로 다음 화면으로 */
  function pickAndNext(set: () => void, to?: number) {
    set()
    setError('')
    window.clearTimeout(autoRef.current)
    autoRef.current = window.setTimeout(() => {
      const target = to ?? stepRef.current + 1
      window.history.pushState({ applyStep: target }, '')
      setMoved(true)
      setDir(1)
      setStep(target)
    }, 280)
  }

  function pickTrack(t: Track) {
    pickAndNext(() => {
      if (t !== track) switchTrack(t)
      setPicked(true)
    }, 1)
  }

  /** «다음» — 이 화면에서 꼭 필요한 것만 확인하고 넘어간다 */
  function next() {
    const digits = phone.replace(/\D/g, '')
    const need =
      key === 'activity' && !activity ? '지금 활동 상태를 선택해 주세요.'
      : key === 'classes' && classes.length === 0 ? (track === 'new' ? '상담이나 클래스를 하나 이상 선택해 주세요.' : '이번 달 수강할 클래스를 선택해 주세요.')
      : key === 'meisner' && !meisner ? '마이즈너 테크닉 경험을 선택해 주세요.'
      : key === 'source' && !source ? 'KD4를 알게 된 경로를 선택해 주세요.'
      : key === 'current' && current.length === 0 ? '지금 듣고 있는 클래스를 선택해 주세요.'
      : key === 'rest' && !restReason.trim() ? '휴면 사유를 적어 주세요.'
      : key === 'services' && services.length === 0 ? '원하시는 서비스를 선택해 주세요.'
      : key === 'me' && !name.trim() ? '이름을 적어 주세요.'
      : key === 'me' && !/^01[016789]\d{7,8}$/.test(digits) ? '연락처를 확인해 주세요. (예: 010-1234-5678)'
      : ''
    if (need) return setError(need)
    go(cur + 1)
  }

  /** 이름·연락처 칸에서 엔터 — 마지막 화면이 아니면 다음으로 (한글 조합 중에는 무시) */
  const onEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing || last) return
    e.preventDefault()
    next()
  }

  /** 남기고 싶은 말 (멤버 · 기타 서비스) — 이름·연락처가 앞으로 가서, 뒤쪽 화면 맨 아래에 둔다 */
  const feedbackBox = (
    <>
      <p style={st.sub}>남기고 싶은 말 <span style={st.opt}>선택</span></p>
      <div style={{ ...st.card, padding: '4px 16px' }}>
        <textarea value={feedback} onChange={(e) => setFeedback(e.target.value)} maxLength={500} rows={3}
          aria-label="남기고 싶은 말" placeholder="수업 의견, 궁금한 점"
          style={{ ...st.inlineInput, textAlign: 'left', width: '100%', padding: '14px 0', resize: 'vertical', lineHeight: 1.6 }} />
      </div>
    </>
  )

  const head = (title: string, hint?: string) => (
    <>
      <h2 ref={headRef} tabIndex={-1} style={st.stepTitle}>{title}</h2>
      {hint ? <p style={st.stepHint}>{hint}</p> : <div style={{ height: 14 }} />}
    </>
  )

  return (
    <Shell>
      {/* ── 위쪽: 이전 · 몇 번째 화면인지 ───────────── */}
      {picked && cur > 0 && (
        <div className={s.wizTop}>
          <div className={s.wizRow}>
            <button type="button" onClick={() => go(cur - 1)} className={`${s.wizBack} ${s.focusable}`}>이전</button>
            <span className={s.wizCount} aria-label={`${flow.length}단계 중 ${cur + 1}단계`}>{cur + 1} / {flow.length}</span>
          </div>
          <div className={s.wizBar} aria-hidden="true"><div style={{ width: `${((cur + 1) / flow.length) * 100}%` }} /></div>
        </div>
      )}

      {/* ── 한 화면에 질문 하나 ─────────────────────── */}
      <div key={key} className={moved ? (dir > 0 ? s.wizIn : s.wizBackIn) : undefined}>
        {key === 'track' && (
          <>
            <p className={s.introFade} style={{ fontSize: 14, color: 'var(--navy)', fontWeight: 600, margin: '0 4px 6px' }}>KD4 액팅 스튜디오</p>
            <h1 style={{ ...st.title, margin: '0 4px 8px' }} aria-label={APPLY_TITLE}>
              {APPLY_TITLE.split(' ').map((w, i) => (
                <span key={i} aria-hidden="true">
                  {i > 0 && ' '}
                  <span className={s.wordMask}><span className={s.word} style={{ animationDelay: `${i * 90}ms` }}>{w}</span></span>
                </span>
              ))}
            </h1>
            {APPLY_DEADLINE_LABEL && <p style={{ ...st.deadline, margin: '0 4px 8px' }}>마감 {APPLY_DEADLINE_LABEL}</p>}
            <h2 ref={headRef} tabIndex={-1} style={{ ...st.stepHint, fontSize: 16, margin: '0 4px 22px', outline: 'none', fontWeight: 400 }}>
              어떤 신청인지 골라 주세요.
            </h2>
            <PickRows caption="신청 구분" single rows={TRACKS.map((t) => ({ value: t.value, label: t.label, note: t.sub, icon: t.icon }))}
              selected={picked ? [track] : []} onPick={(v) => pickTrack(v as Track)} />
          </>
        )}

        {key === 'activity' && (
          <>
            {head('지금 활동 상태를 알려 주세요')}
            <Group caption="지금 활동 상태" options={opts(ACTIVITY_OPTIONS)} selected={activity ? [activity] : []}
              onPick={(v) => pickAndNext(() => setActivity(v))} single />
          </>
        )}

        {key === 'classes' && (
          <>
            {head(track === 'new' ? '어떤 수업을 원하세요?' : '이번 달 수강할 클래스를 골라 주세요')}
            {track === 'new' ? (
              <ClassGroup caption="희망 클래스" topCaption="먼저 상담받고 싶어요" top={CONSULT_ROWS} rows={rows} selected={classes}
                recommend={APPLY_RECOMMEND[activity]}
                onPick={(v) => toggle(classes, setClasses, v)} onInfo={openRowDetail} onPath={() => setDetail({ kind: 'path' })} />
            ) : (
              <ClassGroup caption="이번 달 수강할 클래스" bottomCaption="다음 달은 쉬어 가요" bottom={REST_ROWS} rows={rows} selected={classes}
                onPick={(v) => {
                  // 휴면 신청은 다른 선택과 같이 고를 수 없다
                  if (v === REST_NEXT) return setClasses(classes.includes(REST_NEXT) ? [] : [REST_NEXT])
                  toggle(classes.filter((x) => x !== REST_NEXT), setClasses, v)
                }} onInfo={openRowDetail} onPath={() => setDetail({ kind: 'path' })} />
            )}
          </>
        )}

        {key === 'rest' && (
          <>
            {head('휴면 사유를 적어 주세요', '다음 달을 쉬어 가는 이유를 알려 주세요')}
            <div style={{ ...st.card, padding: '4px 16px' }}>
              <textarea id={`${uid}-rest`} value={restReason} onChange={(e) => setRestReason(e.target.value)} maxLength={500} rows={5}
                aria-label="휴면 사유" placeholder="예) 촬영 일정 · 개인 사정 · 복귀 예정 시기"
                style={{ ...st.inlineInput, textAlign: 'left', width: '100%', padding: '14px 0', resize: 'vertical', lineHeight: 1.6 }} />
            </div>
          </>
        )}

        {key === 'meisner' && (
          <>
            {head('마이즈너 테크닉을 해 본 적 있나요?')}
            <Group caption="마이즈너 테크닉 경험" options={opts(MEISNER_OPTIONS)} selected={meisner ? [meisner] : []}
              onPick={(v) => pickAndNext(() => setMeisner(v))} single />
          </>
        )}

        {key === 'current' && (
          <>
            {head('지금 듣고 있는 클래스를 골라 주세요', '여러 개 선택할 수 있어요')}
            {CURRENT_CLASS_GROUPS.map((g) => {
              const meta = CLASS_GROUPS.find((x) => x.key === g.key)
              return (
                <div key={g.key} style={{ marginBottom: 18 }}>
                  <p className={s.grpLabel}>
                    {meta?.label}
                    {meta?.hint && <span className={s.grpHint}>{meta.hint}</span>}
                  </p>
                  <PickRows caption={`지금 듣고 있는 클래스 — ${meta?.label ?? ''}`} rows={g.items.map((v) => ({ value: v, icon: CURRENT_ICONS[v] }))}
                    selected={current} onPick={(v) => toggle(current, setCurrent, v)} />
                </div>
              )
            })}
            <div style={{ height: 8 }} />
          </>
        )}

        {key === 'extras' && (
          <>
            {head('추가로 원하는 서비스가 있나요?', '없으면 그냥 넘어가세요')}
            <Group caption="추가로 원하는 서비스" options={opts(EXTRA_SERVICE_OPTIONS)}
              selected={extras} onPick={(v) => toggle(extras, setExtras, v)} />
            {feedbackBox}
          </>
        )}

        {key === 'services' && (
          <>
            {head('어떤 서비스를 원하세요?', '여러 개 선택할 수 있어요')}
            <Group caption="원하는 서비스" options={opts(OTHER_SERVICE_OPTIONS)}
              selected={services} onPick={(v) => toggle(services, setServices, v)} />
            {feedbackBox}
          </>
        )}

        {key === 'when' && (
          <>
            {head('수업 시간을 알려 주세요')}
            <p style={st.sub}>희망 시간대 <span style={st.opt}>하나만 골라 주세요</span></p>
            <div role="radiogroup" aria-label="희망 시간대" className={s.tiles}>
              {TIME_OPTIONS.map((t, i) => {
                const on = time === t.value
                // 베이직만 고른 사람은 베이직 시간으로 보여 준다 (낮 토 12~15 · 저녁 토 15~18)
                const note = basicOnly && t.basic ? t.basic : t.note
                return (
                  <button key={t.value} type="button" role="radio" aria-checked={on} aria-label={`${t.value} ${note}`}
                    onClick={() => setTime(on ? '' : t.value)} className={`${s.tile} ${on ? s.tileOn : ''} ${s.focusable}`}>
                    <TimeIcon kind={i === 0 ? 'sun' : i === 1 ? 'moon' : 'both'} on={on} />
                    <span style={{ fontSize: 16, fontWeight: 600 }}>{t.label}</span>
                    <span style={{ fontSize: 12, color: 'var(--gray)' }}>{note}</span>
                  </button>
                )
              })}
            </div>
            {basicMixed ? (
              <p style={{ fontSize: 13, color: 'var(--gray)', margin: '0 6px 22px', lineHeight: 1.6 }}>
                베이직 클래스는 토요일<br />낮 12:00~15:00 · 저녁 15:00~18:00
              </p>
            ) : <div style={{ height: 14 }} />}

            {/* 베이직만 고른 사람은 토요일 수업뿐이라 요일을 묻지 않는다 (2026-12-06 대표) */}
            {!basicOnly && (<>
            <p style={st.sub}>수업이 안 되는 요일 <span style={st.opt}>있으면 눌러 주세요</span></p>
            <div className={s.days} role="group" aria-label="수업이 안 되는 요일">
              {WEEKDAYS.map((d) => {
                const on = days.includes(d)
                return (
                  <button key={d} type="button" aria-pressed={on} aria-label={`${d}요일 안 됨`}
                    onClick={() => toggle(days, setDays, d)} className={`${s.day} ${on ? s.dayOn : ''} ${s.focusable}`}>
                    {d}
                  </button>
                )
              })}
            </div>
            <p className={s.daysNote} aria-live="polite">
              {days.length > 0
                ? <><strong>{WEEKDAYS.filter((d) => days.includes(d)).join(' · ')}요일</strong>은 수업이 어려워요</>
                : '안 되는 요일이 없으면 그냥 넘어가세요'}
            </p>
            <div style={{ ...st.card, padding: '2px 16px' }}>
              <input value={dayMemo} onChange={(e) => setDayMemo(e.target.value)} maxLength={200}
                aria-label="안 되는 요일·시간 추가 설명" placeholder="기타 (예: 화요일 저녁만 안 돼요)"
                style={{ ...st.inlineInput, textAlign: 'left', width: '100%', padding: '14px 0' }} />
            </div>
            </>)}
          </>
        )}

        {key === 'source' && (
          <>
            {head('KD4를 어떻게 알게 되셨나요?')}
            <Group caption="KD4를 알게 된 경로" options={opts(SOURCE_OPTIONS)} selected={source ? [source] : []}
              onPick={(v) => {
                if (v !== '지인소개') return pickAndNext(() => setSource(v))
                setSource(v)
                // 이름 칸이 아래 «다음» 버튼에 가리지 않게 화면 가운데로 올린다
                requestAnimationFrame(() => document.getElementById(`${uid}-ref`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
              }} single />
            {source === '지인소개' && (
              <>
                <p style={st.sub}>추천해 준 분 <span style={st.opt}>선택</span></p>
                <div style={{ ...st.card, padding: '4px 16px' }}>
                  <input id={`${uid}-ref`} value={referrer} onChange={(e) => setReferrer(e.target.value)} maxLength={50}
                    aria-label="추천해 준 분 이름" placeholder="이름" enterKeyHint="next" onKeyDown={onEnter}
                    style={{ ...st.inlineInput, textAlign: 'left', width: '100%', padding: '14px 0' }} />
                </div>
              </>
            )}
          </>
        )}

        {key === 'me' && (
          <>
            {head('신청하는 분을 알려 주세요')}
            <div style={st.card}>
              <label style={st.row} htmlFor={`${uid}-name`}>
                <span style={st.rowLabel}>이름</span>
                <input id={`${uid}-name`} value={name} onChange={(e) => setName(e.target.value)} maxLength={50}
                  autoComplete="name" placeholder="홍길동" style={st.inlineInput} enterKeyHint="next" onKeyDown={onEnter} />
              </label>
              <div style={st.sep} />
              <label style={st.row} htmlFor={`${uid}-phone`}>
                <span style={st.rowLabel}>연락처</span>
                <input id={`${uid}-phone`} value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20}
                  inputMode="tel" autoComplete="tel" placeholder="010-1234-5678" style={st.inlineInput} enterKeyHint={last ? 'done' : 'next'} onKeyDown={onEnter} />
              </label>
            </div>
          </>
        )}

        {key === 'pay' && (
          <>
            {head('수강료는 어떻게 결제하시겠어요?', '매월 10일까지')}
            <PaymentChoice uid={uid} method={payMethod} onMethod={pickPay} receipt={receipt} onReceipt={setReceipt} />
          </>
        )}

        {/* ── 아래쪽: 다음 · 마지막 화면이면 동의 + 신청하기 ───── */}
        {key !== 'track' && (
          <>
            {last && (
              <>
                {/* 봇 차단용 — 화면·스크린리더에서 숨김 */}
                <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(e) => setWebsite(e.target.value)}
                  style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }} name="website" />
                <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', margin: '4px 6px 22px', cursor: 'pointer' }}>
                  <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)}
                    style={{ width: 20, height: 20, marginTop: 1, accentColor: 'var(--navy)', flexShrink: 0 }} />
                  <span style={{ fontSize: 14, color: 'var(--white)', lineHeight: 1.6 }}>
                    <strong>[필수]</strong> 개인정보 수집·이용에 동의합니다.
                    <br />
                    <span style={{ fontSize: 13, color: 'var(--gray)' }}>
                      수업 신청·안내 목적으로만 사용됩니다 ·{' '}
                      <a href="/privacy" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--navy)' }}>처리방침</a>
                    </span>
                  </span>
                </label>
              </>
            )}

            <div className={s.wizFoot}>
            {error && <p role="alert" style={{ ...st.err, marginBottom: 10 }}>{error}</p>}

            {last ? (
              <button type="button" onClick={submit} disabled={loading} aria-busy={loading} className={`${s.focusable} ${s.pressable}`}
                style={{ ...st.primary, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.6 : 1 }}>
                {loading ? '신청하는 중…' : '신청하기'}
              </button>
            ) : (
              <button type="button" onClick={next} className={`${s.focusable} ${s.pressable}`} style={{ ...st.primary, cursor: 'pointer' }}>
                다음
              </button>
            )}
            </div>
          </>
        )}
      </div>

      <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--gray)', margin: '26px 0 0', lineHeight: 1.7 }}>
        궁금한 점은{' '}
        <a href={KAKAO_URL} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--navy)', fontWeight: 600 }}>카카오 채널</a>
        로 물어봐 주세요.
      </p>

      {sheet}
    </Shell>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh', paddingTop: 64 }}>
      <div style={{ maxWidth: 560, margin: '0 auto', padding: 'clamp(28px,7vw,64px) 16px 88px', fontFamily: 'var(--font-sans)' }}>
        {children}
      </div>
    </div>
  )
}

/** 010-1234-5678 꼴로 보여 주기 (휴대폰 번호가 아니면 숫자 그대로) */
function fmtNum(raw: string): string {
  const d = raw.replace(/\D/g, '')
  if (/^01\d{8,9}$/.test(d)) return d.length === 11 ? `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}` : `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`
  return d
}

const PAY_NOTES: Record<PayMethod, string> = {
  카드결제: '결제 링크를 받아 카드로 결제',
  계좌이체: '계좌로 보내고 현금영수증 받기',
}

/** 수강료 결제 방법 — 고른 쪽 아래에 안내가 펼쳐진다 */
function PaymentChoice({ uid, method, onMethod, receipt, onReceipt }: {
  uid: string
  method: PayMethod | ''
  onMethod: (m: PayMethod) => void
  receipt: string
  onReceipt: (v: string) => void
}) {
  return (
    <>
      <div role="radiogroup" aria-label="수강료 결제 방법" className={s.cRows} style={{ marginBottom: 22 }}>
        {PAY_OPTIONS.map((m, i) => {
          const on = method === m
          return (
            <div key={m}>
              <div className={`${s.cRow} ${on ? s.cRowOn : ''}`}>
                <button id={i === 0 ? `${uid}-pay` : undefined} type="button" role="radio" aria-checked={on}
                  onClick={() => onMethod(m)} className={`${s.cPick} ${s.focusable}`} style={{ paddingRight: 14 }}>
                  <span className={s.cText}>
                    <span className={s.cName}>{m}</span>
                    <span className={s.cNote}>{PAY_NOTES[m]}</span>
                  </span>
                  <span className={s.cState} aria-hidden="true">{on ? '선택됨' : '선택'}</span>
                </button>
              </div>
              {on && m === '카드결제' && (
                <div className={s.payPanel}>
                  <p style={{ fontSize: 14, color: 'var(--white)', margin: 0, lineHeight: 1.65, wordBreak: 'keep-all' }}>
                    위에 적어 주신 연락처로 <strong>카드 결제 링크</strong>를 보내 드려요. 링크를 눌러 결제하시면 돼요.
                  </p>
                </div>
              )}
              {on && m === '계좌이체' && (
                <div className={s.payPanel}>
                  <BankAccount />
                  <label htmlFor={`${uid}-receipt`} style={{ display: 'block', fontSize: 14, fontWeight: 600, color: 'var(--white)', margin: '16px 0 6px' }}>
                    현금영수증 받을 번호
                  </label>
                  <input id={`${uid}-receipt`} value={receipt} onChange={(e) => onReceipt(e.target.value)} maxLength={25}
                    inputMode="numeric" autoComplete="off" placeholder="010-1234-5678" className={s.boxInput} />
                  <p style={{ fontSize: 12, color: 'var(--gray)', margin: '6px 0 0', lineHeight: 1.6 }}>
                    휴대폰 번호 또는 사업자번호 · 연락처와 다르면 고쳐 주세요
                  </p>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </>
  )
}

/** «하나은행 274-…» → 은행 이름 / 계좌번호 (번호가 두 줄로 끊기지 않게) */
const [BANK_NAME, ...BANK_REST] = PAYMENT_INFO.bank.split(' ')
const BANK_ACCOUNT = BANK_REST.join(' ')

/** 계좌번호 + 복사 버튼 */
function BankAccount() {
  const [copied, setCopied] = useState<'' | 'ok' | 'fail'>('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(PAYMENT_INFO.bank)
      setCopied('ok')
    } catch {
      setCopied('fail')
    }
    setTimeout(() => setCopied(''), 2200)
  }
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: 13, color: 'var(--gray)', margin: 0 }}>{BANK_NAME}</p>
          <p style={{ fontSize: 17, fontWeight: 600, color: 'var(--white)', margin: '2px 0 0', whiteSpace: 'nowrap', letterSpacing: '0.01em' }}>{BANK_ACCOUNT}</p>
          <p style={{ fontSize: 14, color: 'var(--gray)', margin: '4px 0 0' }}>예금주 {PAYMENT_INFO.holder}</p>
        </div>
        <button type="button" onClick={copy} className={s.focusable}
          style={{ flexShrink: 0, minHeight: 40, padding: '0 14px', borderRadius: 10, border: '1px solid var(--navy)', background: copied === 'ok' ? 'var(--navy)' : '#fff', color: copied === 'ok' ? '#fff' : 'var(--navy)', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', transition: 'background 0.2s, color 0.2s' }}>
          {copied === 'ok' ? '복사했어요' : '계좌 복사'}
        </button>
      </div>
      <p role="status" style={{ fontSize: 13, color: 'var(--gray)', margin: '8px 0 0', lineHeight: 1.6 }}>
        {copied === 'fail' ? '복사가 안 되면 계좌번호를 길게 눌러 복사해 주세요.' : PAYMENT_INFO.note}
      </p>
    </div>
  )
}

function Check({ on, round }: { on: boolean; round?: boolean }) {
  return (
    <span aria-hidden="true" className={on ? s.checkPop : undefined} style={{
      flexShrink: 0, width: 22, height: 22, borderRadius: round ? 11 : 6,
      border: on ? 'none' : '1.5px solid #C7C3B9', background: on ? 'var(--navy)' : 'transparent',
      color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.15s',
    }}>
      {on && (
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M2.5 6.2l2.3 2.3 4.7-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
  )
}

/** 질문 제목 — 앞에 번호 (번호는 질문에만, 보기에는 붙이지 않는다) */
function Cap({ n, hint, children }: { n: number; hint?: string; children: React.ReactNode }) {
  return (
    <p style={st.qcap}>
      <span aria-hidden="true" className={s.qNum}>{n}</span>
      <span><span style={srOnly}>{n}번. </span>{children}</span>
      {hint && <span style={{ ...st.opt, marginLeft: 0 }}>{hint}</span>}
    </p>
  )
}

function Group({ n, caption, hint, options, selected, onPick, single, tight }: {
  n?: number
  caption: string
  hint?: string
  options: Option[]
  selected: string[]
  onPick: (v: string) => void
  single?: boolean
  /** 묶음 여러 개를 이어 붙일 때 — 아래 여백을 줄인다 */
  tight?: boolean
}) {
  return (
    <>
      {n != null && <Cap n={n} hint={hint}>{caption}</Cap>}
      <div style={{ marginBottom: tight ? 16 : 22 }}>
        <PickRows caption={caption} rows={options} selected={selected} onPick={onPick} single={single} />
      </div>
    </>
  )
}

/**
 * 클래스 고르기 — 성격이 다른 것을 나눠서 보여 준다.
 *  ① 맨 위 버튼(신규 = 먼저 상담 · 멤버 = 수업 유지)  ② «또는 바로 신청» 아래 묶음별 클래스 목록
 *  왼쪽 그림 + 누구에게 맞는지 한 줄 · «지금 활동 상태» 답에 맞는 클래스에는 «추천»
 */
function ClassGroup({ n, caption, topCaption, top, bottomCaption, bottom, rows, selected, recommend, onPick, onInfo, onPath }: {
  n?: number
  caption: string
  topCaption?: string
  top?: ClassRow[]
  /** 클래스 목록 맨 아래에 따로 두는 선택 (멤버 — 다음 달 휴면 신청) */
  bottomCaption?: string
  bottom?: ClassRow[]
  rows: ClassRow[]
  selected: string[]
  recommend?: string
  onPick: (v: string) => void
  onInfo: (r: ClassRow) => void
  onPath: () => void
}) {
  const groups = CLASS_GROUPS.map((g) => ({ ...g, items: rows.filter((r) => r.group === g.key) })).filter((g) => g.items.length)
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: n != null ? 'space-between' : 'flex-end', gap: 8, margin: '-6px 6px 6px' }}>
        {n != null && (
          <p style={{ ...st.qcap, margin: 0 }}>
            <span aria-hidden="true" className={s.qNum}>{n}</span>
            <span><span style={srOnly}>{n}번. </span>{caption}</span>
          </p>
        )}
        <button type="button" onClick={onPath} aria-haspopup="dialog" className={s.focusable}
          style={{ flexShrink: 0, border: 'none', background: 'none', padding: '6px 0', color: 'var(--navy)', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', textDecoration: 'underline', textUnderlineOffset: 3 }}>
          어떤 클래스가 맞을까요?
        </button>
      </div>

      {top && top.length > 0 && (
        <>
      <p style={st.sub}>{topCaption}</p>
      <div role="group" aria-label={topCaption} className={s.picks} style={{ gridTemplateColumns: `repeat(${top.length}, 1fr)` }}>
        {top.map((r) => {
          const on = selected.includes(r.value)
          return (
            <button key={r.value} type="button" role="checkbox" aria-checked={on} onClick={() => onPick(r.value)}
              className={`${s.pick} ${on ? s.pickOn : ''} ${s.focusable}`}>
              <ClassIcon kind={r.icon} bare />
              {/* 괄호 설명은 아랫줄로 — 좁은 화면에서 «(지금 / 클래스 그대로)»로 쪼개지지 않게 */}
              <span>{r.value.split(' (')[0]}{r.value.includes(' (') && <><br /><small style={{ fontWeight: 500, fontSize: '0.82em', whiteSpace: 'nowrap' }}>{r.value.split(' (')[1].replace(')', '')}</small></>}</span>
            </button>
          )
        })}
      </div>

      <div className={s.orLine} aria-hidden="true"><span>또는 바로 신청</span></div>
        </>
      )}
      <p style={{ ...st.opt, display: 'block', margin: '0 6px 12px' }}>여러 개 선택할 수 있어요</p>

      {groups.map((g, gi) => (
        <div key={g.key} style={{ marginBottom: gi === groups.length - 1 ? 22 : 18 }}>
          <p className={s.grpLabel}>
            {g.label}
            {g.hint && <span className={s.grpHint}>{g.hint}</span>}
          </p>
          <PickRows caption={`${caption} — ${g.label}`} rows={g.items} selected={selected} recommend={recommend} onPick={onPick} onInfo={onInfo} />
        </div>
      ))}
      {bottom && bottom.length > 0 && (
        <div style={{ marginBottom: 22 }}>
      <p style={st.sub}>{bottomCaption}</p>
      <div role="group" aria-label={bottomCaption} className={s.picks} style={{ gridTemplateColumns: `repeat(${bottom.length}, 1fr)` }}>
        {bottom.map((r) => {
          const on = selected.includes(r.value)
          return (
            <button key={r.value} type="button" role="checkbox" aria-checked={on} onClick={() => onPick(r.value)}
              className={`${s.pick} ${on ? s.pickOn : ''} ${s.focusable}`}>
              <ClassIcon kind={r.icon} bare />
              {/* 괄호 설명은 아랫줄로 — 좁은 화면에서 «(지금 / 클래스 그대로)»로 쪼개지지 않게 */}
              <span>{r.value.split(' (')[0]}{r.value.includes(' (') && <><br /><small style={{ fontWeight: 500, fontSize: '0.82em', whiteSpace: 'nowrap' }}>{r.value.split(' (')[1].replace(')', '')}</small></>}</span>
            </button>
          )
        })}
      </div>

        </div>
      )}
    </>
  )
}

/** 클래스 한 줄씩 떨어진 버튼 — «지금 듣는 클래스»와 «수강할 클래스»가 같은 모양을 쓴다 */
function PickRows({ caption, rows, selected, recommend, onPick, onInfo, single }: {
  caption: string
  rows: ClassRow[]
  selected: string[]
  recommend?: string
  onPick: (v: string) => void
  onInfo?: (r: ClassRow) => void
  /** 하나만 고르는 질문 */
  single?: boolean
}) {
  return (
    <div role={single ? 'radiogroup' : 'group'} aria-label={caption} className={s.cRows}>
      {rows.map((r) => {
        const on = selected.includes(r.value)
        const hasInfo = Boolean(onInfo && (r.detailClass || r.detailNews))
        const rec = recommend === r.value
        const shown = r.label ?? r.value
        return (
          <div key={r.value} className={`${s.cRow} ${on ? s.cRowOn : ''}`}>
            <button type="button" role={single ? 'radio' : 'checkbox'} aria-checked={on} onClick={() => onPick(r.value)}
              className={`${s.cPick} ${s.focusable}`} style={hasInfo ? undefined : { paddingRight: 14 }}>
              {r.icon && (
                <span className={s.cIcon} aria-hidden="true">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    {ICON_PATHS[r.icon]}
                  </svg>
                </span>
              )}
              <span className={s.cText}>
                <span className={s.cNameLine}>
                  <span className={s.cName}>{shown}</span>
                  {r.tag && <span className={s.cTag}>{r.tag}</span>}
                  {rec && <span className={s.cTag}>추천</span>}
                </span>
                {r.note && <span className={s.cNote}>{r.note}</span>}
              </span>
              <span className={s.cState} aria-hidden="true">{on ? '선택됨' : '선택'}</span>
            </button>
            {hasInfo && (
              <button type="button" onClick={() => onInfo?.(r)} aria-label={`${shown} 자세히 보기`} aria-haspopup="dialog"
                className={`${s.cInfo} ${s.focusable}`}>
                <svg width="20" height="20" viewBox="0 0 22 22" fill="none" aria-hidden="true">
                  <circle cx="11" cy="11" r="9.2" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M11 10v5.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                  <circle cx="11" cy="6.9" r="1.1" fill="currentColor" />
                </svg>
              </button>
            )}
          </div>
        )
      })}
    </div>
  )
}

/** 클래스 왼쪽 그림 — 선 그림 한 가지 굵기 · 네이비 한 색 */
const ICON_PATHS: Record<IconKind, React.ReactNode> = {
  sprout: <><path d="M12 20.5v-9" /><path d="M12 12.5c0-3.3-2.2-5.5-6.5-5.5 0 3.3 2.2 5.5 6.5 5.5z" /><path d="M12 15c0-3 2.4-5 6.5-5 0 3-2.4 5-6.5 5z" /></>,
  pair: <><circle cx="8" cy="8.2" r="2.7" /><circle cx="16" cy="8.2" r="2.7" /><path d="M3 19.5c0-3 2.2-5 5-5 1.6 0 3 .7 4 1.8" /><path d="M21 19.5c0-3-2.2-5-5-5-1.6 0-3 .7-4 1.8" /></>,
  camera: <><rect x="3" y="7" width="12.5" height="10.5" rx="2.2" /><path d="M15.5 11.2l5.5-3v8.1l-5.5-3" /></>,
  calendar: <><rect x="4" y="5.5" width="16" height="14.5" rx="2.2" /><path d="M4 10.2h16M8.3 3.5v4M15.7 3.5v4" /></>,
  flag: <><path d="M6 21V4" /><path d="M6 5h12l-2.6 4 2.6 4H6" /></>,
  clapper: <><rect x="3.5" y="9.5" width="17" height="10.5" rx="2" /><path d="M3.5 9.5l1.2-4.3 15.3-.2.5 4.5" /><path d="M9 5.1l-1.6 4.4M14.3 5l-1.6 4.5" /></>,
  person: <><circle cx="12" cy="8" r="3.3" /><path d="M5.5 20.2c0-3.7 2.9-6.3 6.5-6.3s6.5 2.6 6.5 6.3" /></>,
  cap: <><path d="M2.5 9.6L12 5l9.5 4.6L12 14.2 2.5 9.6z" /><path d="M6.5 11.9v4.2c1.5 1.6 3.4 2.4 5.5 2.4s4-.8 5.5-2.4v-4.2" /><path d="M21.5 9.8v5" /></>,
  pin: <><path d="M12 21s6.5-5.5 6.5-11a6.5 6.5 0 10-13 0c0 5.5 6.5 11 6.5 11z" /><circle cx="12" cy="10" r="2.4" /></>,
  phone: <path d="M7 3.5h2.6l1.4 4-2 1.4a11 11 0 006.1 6.1l1.4-2 4 1.4V17a2.5 2.5 0 01-2.5 2.5C10.5 19.5 4.5 13.5 4.5 6A2.5 2.5 0 017 3.5z" />,
  bookmark: <path d="M7 4h10v16.5l-5-3.6-5 3.6V4z" />,
  spark: <path d="M12 3.5l2.2 6.3 6.3 2.2-6.3 2.2L12 20.5l-2.2-6.3L3.5 12l6.3-2.2L12 3.5z" />,
}

function ClassIcon({ kind, bare }: { kind?: IconKind; bare?: boolean }) {
  const svg = (
    <svg width={bare ? 24 : 22} height={bare ? 24 : 22} viewBox="0 0 24 24" fill="none" stroke="var(--navy)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {kind ? ICON_PATHS[kind] : null}
    </svg>
  )
  if (bare) return svg
  return (
    <span aria-hidden="true" style={{ flexShrink: 0, width: 40, height: 40, borderRadius: 10, background: '#E9EEF6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {svg}
    </span>
  )
}

function TimeIcon({ kind, on }: { kind: 'sun' | 'moon' | 'both'; on: boolean }) {
  const c = on ? '#fff' : '#8A877F'
  const sun = (
    <g stroke={c} strokeWidth="1.7" strokeLinecap="round">
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M5.3 18.7l1.5-1.5M17.2 6.8l1.5-1.5" />
    </g>
  )
  const moon = <path d="M19.5 14.6A8 8 0 019.4 4.5a8 8 0 1010.1 10.1z" stroke={c} strokeWidth="1.7" strokeLinejoin="round" />
  if (kind === 'both') {
    return (
      <svg width="40" height="26" viewBox="0 0 38 26" fill="none" aria-hidden="true">
        <g transform="translate(0,1) scale(1)">{sun}</g>
        <g transform="translate(17,2) scale(0.9)">{moon}</g>
      </svg>
    )
  }
  return <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">{kind === 'sun' ? sun : moon}</svg>
}

function ExternalIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" style={{ flexShrink: 0, color: 'var(--navy)' }}>
      <path d="M6 3H3.5A1.5 1.5 0 002 4.5v8A1.5 1.5 0 003.5 14h8a1.5 1.5 0 001.5-1.5V10M9 2h5v5M14 2L7.5 8.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// ─── 팝업 안 내용 ────────────────────────────────────────────────

function ClassDetail({ item }: { item: ClassItem }) {
  const facts = [
    ['수업', item.schedule],
    ['시간', item.duration],
    ['정원', item.capacity],
    ['기간', item.course],
  ].filter((f): f is [string, string] => Boolean(f[1]))
  return (
    <>
      {okPhoto(item.photo) && (
        <div style={{ position: 'relative', aspectRatio: '16 / 9', borderRadius: 14, overflow: 'hidden', marginBottom: 16, background: '#E6E4DA' }}>
          <Image src={item.photo} alt={item.photoAlt ?? item.nameKo} fill sizes="(max-width: 560px) 100vw, 472px" style={{ objectFit: 'cover' }} />
        </div>
      )}
      <p style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '0 0 10px' }}>
        <Badge>{item.step}</Badge>
        {item.subtitle && <Badge muted>{item.subtitle}</Badge>}
      </p>
      <p style={{ fontFamily: 'var(--font-serif)', fontSize: 18, lineHeight: 1.55, color: 'var(--white)', margin: '0 0 14px', wordBreak: 'keep-all' }}>{item.quote}</p>
      {item.note && <p style={{ fontSize: 14, color: 'var(--navy)', fontWeight: 600, margin: '0 0 12px' }}>{item.note}</p>}
      <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 16px' }}>
        {item.bullets.map((b) => (
          <li key={b} style={{ display: 'flex', gap: 10, fontSize: 15, color: 'var(--white)', lineHeight: 1.55, padding: '5px 0', wordBreak: 'keep-all' }}>
            <span aria-hidden="true" style={{ flexShrink: 0, width: 6, height: 6, borderRadius: 3, background: 'var(--navy)', marginTop: 9 }} />
            {b}
          </li>
        ))}
      </ul>
      {facts.length > 0 && (
        <dl style={{ display: 'grid', gridTemplateColumns: `repeat(${facts.length}, 1fr)`, gap: 0, margin: 0, background: '#fff', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden' }}>
          {facts.map(([k, v], i) => (
            <div key={k} style={{ padding: '12px 8px', textAlign: 'center', borderLeft: i > 0 ? '1px solid #ECEAE0' : 'none' }}>
              <dt style={{ fontSize: 12, color: 'var(--gray)', marginBottom: 4 }}>{k}</dt>
              <dd style={{ margin: 0, fontSize: 15, fontWeight: 600, color: 'var(--white)', wordBreak: 'keep-all' }}>{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {APPLY_CLASS_COACHES[item.nameKo] && (
        <>
          <p style={{ ...st.caption, marginTop: 16 }}>진행 코치</p>
          {APPLY_CLASS_COACHES[item.nameKo].map((c) => <CoachCard key={c.name} coach={c} />)}
        </>
      )}
      {APPLY_CLASS_DIRECTORS[item.nameKo] && (
        <>
          <p style={{ ...st.caption, marginTop: 8 }}>협업 감독</p>
          {APPLY_CLASS_DIRECTORS[item.nameKo].map((c) => <CoachCard key={c.name} coach={c} />)}
        </>
      )}
    </>
  )
}

function CoachCard({ coach }: { coach: ApplyCoach }) {
  return (
    <div style={{ ...st.card, padding: 16, marginBottom: 12 }}>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: coach.career.length ? 12 : 0 }}>
        {okPhoto(coach.photo) && (
          <span style={{ position: 'relative', flexShrink: 0, width: 72, height: 90, borderRadius: 10, overflow: 'hidden', background: '#E6E4DA' }}>
            <Image src={coach.photo} alt={coach.name} fill sizes="72px" style={{ objectFit: 'cover' }} />
          </span>
        )}
        <span>
          <span style={{ display: 'block', fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 700, color: 'var(--white)' }}>{coach.name}</span>
          <span style={{ display: 'block', fontSize: 14, color: 'var(--gray)', marginTop: 3 }}>{coach.role}</span>
        </span>
      </div>
      {coach.career.length > 0 && (
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {coach.career.map((c) => (
            <li key={c} style={{ fontSize: 14, color: 'var(--white)', lineHeight: 1.6, padding: '4px 0 4px 12px', borderLeft: '2px solid #CFD8E6', margin: '4px 0', wordBreak: 'keep-all' }}>{c}</li>
          ))}
        </ul>
      )}
    </div>
  )
}

function NewsDetail({ item, onBack }: { item: ApplyNews; onBack?: () => void }) {
  return (
    <>
      {item.facts && item.facts.length > 0 && (
        <dl style={{ display: 'grid', gridTemplateColumns: `repeat(${item.facts.length}, 1fr)`, gap: 0, margin: '0 0 14px', background: '#fff', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden' }}>
          {item.facts.map(([k, v], i) => (
            <div key={k} style={{ padding: '12px 6px', textAlign: 'center', borderLeft: i > 0 ? '1px solid #ECEAE0' : 'none' }}>
              <dt style={{ fontSize: 12, color: 'var(--gray)', marginBottom: 4 }}>{k}</dt>
              <dd style={{ margin: 0, fontSize: 15, fontWeight: 600, color: 'var(--white)', whiteSpace: 'nowrap' }}>{v}</dd>
            </div>
          ))}
        </dl>
      )}
      <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 18px' }}>
        {item.lines.map((l) => (
          <li key={l} style={{ display: 'flex', gap: 10, fontSize: 15, color: 'var(--white)', lineHeight: 1.6, padding: '5px 0', wordBreak: 'keep-all' }}>
            <span aria-hidden="true" style={{ flexShrink: 0, width: 6, height: 6, borderRadius: 3, background: 'var(--navy)', marginTop: 9 }} />
            {l}
          </li>
        ))}
      </ul>
      {item.flow && (
        <>
          <p style={st.caption}>진행 흐름</p>
          <div style={{ ...st.card, padding: '16px 18px' }}>
            <ol className={s.flow}>
              {item.flow.map((f) => <li key={f} className={s.flowItem}>{f}</li>)}
            </ol>
          </div>
        </>
      )}
      {item.coach && (
        <>
          <p style={st.caption}>진행 코치</p>
          <CoachCard coach={item.coach} />
          {item.coach2 && <CoachCard coach={item.coach2} />}
        </>
      )}
      {item.directors && (
        <>
          <p style={st.caption}>협업 감독</p>
          {item.directors.map((c) => <CoachCard key={c.name} coach={c} />)}
        </>
      )}
      {APPLY_DETAIL_URL && (
        <a href={APPLY_DETAIL_URL} target="_blank" rel="noopener noreferrer" className={s.focusable}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 48, borderRadius: 12, border: '1px solid var(--navy)', color: 'var(--navy)', textDecoration: 'none', fontSize: 15, fontWeight: 600 }}>
          개편 안내 전체 보기 <ExternalIcon />
        </a>
      )}
      {onBack && (
        <button type="button" onClick={onBack} className={s.focusable}
          style={{ display: 'block', width: '100%', minHeight: 48, marginTop: 10, border: 'none', borderRadius: 12, background: '#E6E4DA', color: 'var(--white)', fontSize: 15, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
          다른 소식 보기
        </button>
      )}
    </>
  )
}

const NEWS_LIST_TITLE = '2027 클래스 개편 소식'

/** 신청서 맨 끝 · 신청 완료 화면 맨 끝 — 눌러야 개편 소식이 뜬다 (대표 12/2: «맨 위가 아니라 다 신청하고 마지막에») */
function NewsButton({ onOpen }: { onOpen: () => void }) {
  if (APPLY_NEWS.length === 0 && !APPLY_DETAIL_URL) return null
  return (
    <button type="button" onClick={onOpen} aria-haspopup="dialog" className={`${s.focusable} ${s.newsButton}`}>
      <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3, textAlign: 'left' }}>
        <span style={{ fontSize: 16, fontWeight: 600, color: 'var(--white)' }}>{NEWS_LIST_TITLE}</span>
        <span style={{ fontSize: 13, color: 'var(--gray)', lineHeight: 1.5 }}>새 클래스와 바뀌는 점을 한눈에</span>
      </span>
      <span style={{ flexShrink: 0, fontSize: 14, fontWeight: 600, color: 'var(--navy)' }}>보기</span>
    </button>
  )
}

/** 개편 소식 팝업 — 카드를 누르면 그 소식 자세히 */
function NewsList({ onPick, memberOnly }: { onPick: (n: ApplyNews) => void; memberOnly: boolean }) {
  function pick(n: ApplyNews) {
    onPick(n)
    requestAnimationFrame(() => document.querySelector('[role="dialog"]')?.scrollTo({ top: 0 }))
  }
  return (
    <>
      <div className={s.newsGrid}>
        {APPLY_NEWS.filter((n) => memberOnly || !['leader4', 'coach'].includes(n.key)).map((n) => (
          <button key={n.key} type="button" className={s.newsCard} onClick={() => pick(n)}>
            <span className={s.newsBadge} aria-hidden="true">{n.badge}</span>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 3, padding: '11px 12px 13px' }}>
              <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--white)', lineHeight: 1.35, wordBreak: 'keep-all' }}>{n.title}</span>
              <span style={{ fontSize: 13, color: 'var(--gray)', lineHeight: 1.45, wordBreak: 'keep-all' }}>{n.short}</span>
            </span>
          </button>
        ))}
      </div>
      {APPLY_DETAIL_URL && (
        <a href={APPLY_DETAIL_URL} target="_blank" rel="noopener noreferrer" className={s.focusable}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 50, padding: '0 16px', background: '#fff', border: '1px solid var(--border)', borderRadius: 14, color: 'var(--white)', textDecoration: 'none', fontSize: 15 }}>
          <span>개편·수강료 안내 전체 보기</span>
          <ExternalIcon />
        </a>
      )}
    </>
  )
}

const STEP_LABEL: Record<string, string> = {
  'STEP 1': '처음 시작',
  'STEP 2': '출연영상 수료 후',
  'STEP 3': '선발 멤버',
}

function PathDetail() {
  const groups = Object.keys(STEP_LABEL).map((step) => ({ step, items: VISIBLE_CLASSES.filter((c) => c.step === step) })).filter((g) => g.items.length)
  const extra = VISIBLE_CLASSES.filter((c) => !STEP_LABEL[c.step])
  return (
    <>
      <p style={{ fontSize: 15, color: 'var(--white)', lineHeight: 1.7, margin: '0 0 18px', wordBreak: 'keep-all' }}>
        KD4 클래스는 단계로 이어져요. 연기가 처음이면 <strong>베이직 클래스</strong>부터 시작해도 좋아요. 연기 경험 없어도 OK.
      </p>
      <ol style={{ listStyle: 'none', padding: 0, margin: '0 0 18px' }}>
        {groups.map((g, gi) => (
          <li key={g.step} style={{ position: 'relative', paddingLeft: 52, paddingBottom: gi < groups.length - 1 ? 20 : 0 }}>
            <span aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width: 40, height: 40, borderRadius: 20, background: gi === groups.length - 1 ? 'var(--navy)' : '#fff', border: '2px solid var(--navy)', color: gi === groups.length - 1 ? '#fff' : 'var(--navy)', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>
              {gi + 1}
            </span>
            {gi < groups.length - 1 && <span aria-hidden="true" style={{ position: 'absolute', left: 19, top: 42, bottom: 2, width: 2, background: '#CFD8E6' }} />}
            <p style={{ margin: '0 0 8px', paddingTop: 9, fontSize: 14, fontWeight: 700, color: 'var(--navy)' }}>
              {g.step} · {STEP_LABEL[g.step]}
            </p>
            <div style={{ ...st.card, marginBottom: 0 }}>
              {g.items.map((c, i) => (
                <div key={c.nameKo}>
                  {i > 0 && <div style={st.sep} />}
                  <div style={{ padding: '11px 14px' }}>
                    <p style={{ margin: 0, fontSize: 15, fontWeight: 600, color: 'var(--white)' }}>{c.nameKo}</p>
                    <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--gray)', lineHeight: 1.5, wordBreak: 'keep-all' }}>{c.quote}</p>
                  </div>
                </div>
              ))}
            </div>
          </li>
        ))}
      </ol>
      {extra.length > 0 && (
        <p style={{ fontSize: 14, color: 'var(--gray)', lineHeight: 1.6, margin: 0 }}>
          언제든 따로: {extra.map((c) => c.nameKo).join(', ')}
        </p>
      )}
    </>
  )
}

function Badge({ children, muted }: { children: React.ReactNode; muted?: boolean }) {
  return (
    <span style={{ display: 'inline-block', padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600, background: muted ? '#E6E4DA' : 'var(--navy)', color: muted ? 'var(--white)' : '#fff' }}>
      {children}
    </span>
  )
}

const srOnly: React.CSSProperties = { position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0,0,0,0)', whiteSpace: 'nowrap', border: 0 }

// ─── Apple식 스타일 (OnboardingForm 과 같은 값) ─────────────────────────────
const st: Record<string, React.CSSProperties> = {
  title: { fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.75rem,6vw,2.25rem)', fontWeight: 700, color: 'var(--white)', margin: '0 0 10px', lineHeight: 1.25 },
  lead: { fontSize: 15, color: 'var(--gray)', lineHeight: 1.7, wordBreak: 'keep-all' },
  deadline: { fontSize: 15, color: 'var(--navy)', fontWeight: 600, margin: '0 0 8px' },
  caption: { fontSize: 13, color: 'var(--gray)', margin: '0 6px 8px', fontWeight: 500 },
  opt: { fontSize: 12, fontWeight: 400, color: 'var(--gray)', marginLeft: 6 },
  qcap: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 15, color: 'var(--white)', fontWeight: 600, margin: '0 6px 10px' },
  sub: { fontSize: 13, color: 'var(--gray)', margin: '0 6px 8px', fontWeight: 500 },
  stepTitle: { fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.4rem,5.4vw,1.75rem)', fontWeight: 700, color: 'var(--white)', margin: '0 4px 6px', lineHeight: 1.35, wordBreak: 'keep-all', outline: 'none' },
  stepHint: { fontSize: 14, color: 'var(--gray)', margin: '0 4px 18px', lineHeight: 1.6 },
  card: { background: '#FFFFFF', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden', marginBottom: 22 },
  sep: { borderTop: '1px solid #ECEAE0', marginLeft: 16 },
  row: { display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', minHeight: 54, boxSizing: 'border-box', cursor: 'text' },
  rowLabel: { fontSize: 16, color: 'var(--white)', flexShrink: 0, width: 64 },
  rowBtn: { display: 'flex', alignItems: 'center', gap: 13, width: '100%', textAlign: 'left', padding: '13px 16px', minHeight: 54, boxSizing: 'border-box', background: 'transparent', border: 'none', cursor: 'pointer', fontFamily: 'inherit' },
  inlineInput: { flex: 1, minWidth: 0, border: 'none', background: 'transparent', textAlign: 'right', fontSize: 16, color: 'var(--white)', fontFamily: 'inherit', padding: '4px 2px', borderRadius: 6, boxSizing: 'border-box' },
  segment: { display: 'flex', gap: 4, padding: 4, background: '#E6E4DA', borderRadius: 12, marginBottom: 26 },
  segBtn: { flex: 1, padding: '11px 4px', minHeight: 44, fontSize: 15, color: 'var(--white)', background: 'transparent', border: 'none', borderRadius: 9, cursor: 'pointer', fontFamily: 'inherit' },
  segOn: { background: '#FFFFFF', fontWeight: 600, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' },
  err: { color: '#C0392B', fontSize: 15, marginBottom: 14, padding: '13px 16px', background: 'rgba(192,57,43,0.07)', border: '1px solid rgba(192,57,43,0.2)', borderRadius: 12 },
  primary: { width: '100%', padding: '17px 0', background: 'var(--navy)', color: '#fff', fontWeight: 600, fontSize: 17, borderRadius: 14, border: 'none', fontFamily: 'var(--font-display)' },
}
