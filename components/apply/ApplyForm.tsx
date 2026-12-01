'use client'

/**
 * 매달 수업 신청 폼 (/apply) — 구글폼 대체 (2026-12-02)
 * 질문·클래스 목록은 lib/apply-config.ts 에서만 고친다.
 * 톤: OnboardingForm 의 Apple식 카드 리스트 (흰 카드 · 얇은 구분선 · 네이비 한 색)
 */
import { useId, useState } from 'react'
import {
  APPLY_TITLE,
  APPLY_DEADLINE_LABEL,
  APPLY_NOTICES,
  CLASS_OPTIONS,
  KEEP_GOING,
  CONSULT_OPTIONS,
  CURRENT_CLASS_OPTIONS,
  ACTIVITY_OPTIONS,
  MEISNER_OPTIONS,
  TIME_OPTIONS,
  EXTRA_SERVICE_OPTIONS,
  OTHER_SERVICE_OPTIONS,
  SOURCE_OPTIONS,
  PAYMENT_INFO,
} from '@/lib/apply-config'

type Track = 'new' | 'member' | 'other'
interface Option { value: string; note?: string }

const KAKAO_URL = 'https://pf.kakao.com/_ximxdqn'

const TRACKS: { value: Track; label: string }[] = [
  { value: 'new', label: '처음이에요' },
  { value: 'member', label: 'KD4 멤버' },
  { value: 'other', label: '기타 서비스' },
]

const opts = (list: readonly string[]): Option[] => list.map((v) => ({ value: v }))
const classOpts = (t: 'new' | 'member'): Option[] =>
  CLASS_OPTIONS.filter((c) => c.tracks.includes(t)).map((c) => ({ value: c.name, note: c.note }))

const NEW_CLASS_OPTIONS: Option[] = [
  ...CONSULT_OPTIONS.map((v) => ({ value: v, note: '수업 신청 전에 먼저 이야기 나눠요' })),
  ...classOpts('new'),
]
const MEMBER_CLASS_OPTIONS: Option[] = [{ value: KEEP_GOING }, ...classOpts('member')]

export default function ApplyForm() {
  const uid = useId()
  const [track, setTrack] = useState<Track>('new')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [classes, setClasses] = useState<string[]>([])
  const [current, setCurrent] = useState<string[]>([])
  const [extras, setExtras] = useState<string[]>([])
  const [services, setServices] = useState<string[]>([])
  const [activity, setActivity] = useState('')
  const [meisner, setMeisner] = useState('')
  const [source, setSource] = useState('')
  const [referrer, setReferrer] = useState('')
  const [time, setTime] = useState('')
  const [unavailable, setUnavailable] = useState('')
  const [feedback, setFeedback] = useState('')
  const [consent, setConsent] = useState(false)
  const [website, setWebsite] = useState('') // 봇 차단용 숨은 칸
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  function switchTrack(t: Track) {
    setTrack(t)
    setClasses([])
    setError('')
  }

  function toggle(list: string[], set: (v: string[]) => void, v: string) {
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v])
  }

  async function submit() {
    setError('')
    const digits = phone.replace(/\D/g, '')
    if (!name.trim()) return setError('이름을 적어 주세요.')
    if (!/^01[016789]\d{7,8}$/.test(digits)) return setError('연락처를 확인해 주세요. (예: 010-1234-5678)')
    if (track === 'new') {
      if (!activity) return setError('지금 활동 상태를 선택해 주세요.')
      if (classes.length === 0) return setError('희망 클래스를 하나 이상 선택해 주세요.')
      if (!meisner) return setError('마이즈너 테크닉 경험을 선택해 주세요.')
      if (!source) return setError('KD4를 알게 된 경로를 선택해 주세요.')
    } else if (track === 'member') {
      if (current.length === 0) return setError('지금 듣고 있는 클래스를 선택해 주세요.')
      if (classes.length === 0) return setError('이번 달 수강할 클래스를 선택해 주세요.')
    } else if (services.length === 0) {
      return setError('원하시는 서비스를 선택해 주세요.')
    }
    if (!consent) return setError('개인정보 수집·이용에 동의해 주세요.')

    setLoading(true)
    try {
      const res = await fetch('/api/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          track, name: name.trim(), phone: digits, classes, current, extras, services,
          activity, meisner, source, referrer: source === '지인소개' ? referrer : '',
          time, unavailable, feedback, consent, website,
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

  if (done) {
    return (
      <Shell>
        <h1 style={st.title}>신청이 접수됐어요</h1>
        <p style={{ ...st.lead, marginBottom: 26 }}>
          {name.trim()}님, 신청해 주셔서 고마워요.<br />
          수강료는 아래 계좌로 보내 주시면 됩니다.
        </p>
        <PaymentCard />
        <a href={KAKAO_URL} target="_blank" rel="noopener noreferrer" style={{ ...st.primary, display: 'block', textAlign: 'center', textDecoration: 'none' }}>
          카카오 채널로 문의하기
        </a>
      </Shell>
    )
  }

  const classList = track === 'new' ? NEW_CLASS_OPTIONS : MEMBER_CLASS_OPTIONS

  return (
    <Shell>
      <h1 style={st.title}>{APPLY_TITLE}</h1>
      {APPLY_DEADLINE_LABEL && <p style={st.deadline}>마감 {APPLY_DEADLINE_LABEL}</p>}
      {APPLY_NOTICES.length > 0 && (
        <ul style={st.notices}>
          {APPLY_NOTICES.map((n) => <li key={n} style={st.notice}>{n}</li>)}
        </ul>
      )}

      {/* 기본 정보 */}
      <p style={st.caption}>기본 정보</p>
      <div style={st.card}>
        <label style={st.row} htmlFor={`${uid}-name`}>
          <span style={st.rowLabel}>이름</span>
          <input id={`${uid}-name`} value={name} onChange={(e) => setName(e.target.value)} maxLength={50}
            autoComplete="name" placeholder="홍길동" style={st.inlineInput} />
        </label>
        <div style={st.sep} />
        <label style={st.row} htmlFor={`${uid}-phone`}>
          <span style={st.rowLabel}>연락처</span>
          <input id={`${uid}-phone`} value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20}
            inputMode="tel" autoComplete="tel" placeholder="010-1234-5678" style={st.inlineInput} />
        </label>
      </div>

      {/* 구분 */}
      <p style={st.caption}>어떤 신청인가요?</p>
      <div role="radiogroup" aria-label="신청 구분" style={st.segment}>
        {TRACKS.map((t) => {
          const on = track === t.value
          return (
            <button key={t.value} type="button" role="radio" aria-checked={on} onClick={() => switchTrack(t.value)}
              style={{ ...st.segBtn, ...(on ? st.segOn : null) }}>
              {t.label}
            </button>
          )
        })}
      </div>

      {track === 'new' && (
        <>
          <Group caption="지금 활동 상태" options={opts(ACTIVITY_OPTIONS)} selected={activity ? [activity] : []}
            onPick={setActivity} single />
          <Group caption="희망 클래스" hint="여러 개 선택할 수 있어요" options={classList} selected={classes}
            onPick={(v) => toggle(classes, setClasses, v)} />
          <Group caption="마이즈너 테크닉 경험" options={opts(MEISNER_OPTIONS)} selected={meisner ? [meisner] : []}
            onPick={setMeisner} single />
        </>
      )}

      {track === 'member' && (
        <>
          <Group caption="지금 듣고 있는 클래스" hint="여러 개 선택할 수 있어요" options={opts(CURRENT_CLASS_OPTIONS)}
            selected={current} onPick={(v) => toggle(current, setCurrent, v)} />
          <Group caption="이번 달 수강할 클래스" hint="여러 개 선택할 수 있어요" options={classList} selected={classes}
            onPick={(v) => toggle(classes, setClasses, v)} />
          <Group caption="추가로 원하는 서비스" hint="없으면 넘어가세요" options={opts(EXTRA_SERVICE_OPTIONS)}
            selected={extras} onPick={(v) => toggle(extras, setExtras, v)} />
        </>
      )}

      {track === 'other' && (
        <Group caption="원하는 서비스" hint="여러 개 선택할 수 있어요" options={opts(OTHER_SERVICE_OPTIONS)}
          selected={services} onPick={(v) => toggle(services, setServices, v)} />
      )}

      {track !== 'other' && (
        <>
          <Group caption="희망 시간대" options={TIME_OPTIONS.map((t) => ({ value: t.value, note: t.note || undefined }))}
            selected={time ? [time] : []} onPick={(v) => setTime(time === v ? '' : v)} single />
          <p style={st.caption}>안 되는 요일 <span style={st.opt}>선택</span></p>
          <div style={{ ...st.card, padding: '4px 16px' }}>
            <input value={unavailable} onChange={(e) => setUnavailable(e.target.value)} maxLength={300}
              aria-label="수업이 불가능한 요일" placeholder="예: 화요일, 목요일 저녁"
              style={{ ...st.inlineInput, textAlign: 'left', width: '100%', padding: '14px 0' }} />
          </div>
        </>
      )}

      {track === 'new' && (
        <>
          <Group caption="KD4를 알게 된 경로" options={opts(SOURCE_OPTIONS)} selected={source ? [source] : []}
            onPick={setSource} single />
          {source === '지인소개' && (
            <>
              <p style={st.caption}>추천해 준 분 <span style={st.opt}>선택</span></p>
              <div style={{ ...st.card, padding: '4px 16px' }}>
                <input value={referrer} onChange={(e) => setReferrer(e.target.value)} maxLength={50}
                  aria-label="추천해 준 분 이름" placeholder="이름"
                  style={{ ...st.inlineInput, textAlign: 'left', width: '100%', padding: '14px 0' }} />
              </div>
            </>
          )}
        </>
      )}

      {track !== 'new' && (
        <>
          <p style={st.caption}>남기고 싶은 말 <span style={st.opt}>선택</span></p>
          <div style={{ ...st.card, padding: '4px 16px' }}>
            <textarea value={feedback} onChange={(e) => setFeedback(e.target.value)} maxLength={500} rows={3}
              aria-label="남기고 싶은 말" placeholder="수업 의견, 궁금한 점"
              style={{ ...st.inlineInput, textAlign: 'left', width: '100%', padding: '14px 0', resize: 'vertical', lineHeight: 1.6 }} />
          </div>
        </>
      )}

      {track !== 'other' && <PaymentCard />}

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

      {error && <p role="alert" style={st.err}>{error}</p>}

      <button type="button" onClick={submit} disabled={loading} aria-busy={loading}
        style={{ ...st.primary, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.6 : 1 }}>
        {loading ? '신청하는 중…' : '신청하기'}
      </button>
    </Shell>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh', paddingTop: 64 }}>
      <div style={{ maxWidth: 520, margin: '0 auto', padding: 'clamp(36px,8vw,72px) 16px 80px', fontFamily: 'var(--font-sans)' }}>
        {children}
      </div>
    </div>
  )
}

function PaymentCard() {
  return (
    <>
      <p style={st.caption}>수강료 안내</p>
      <div style={{ ...st.card, padding: '14px 16px' }}>
        <p style={{ fontSize: 16, color: 'var(--white)', margin: 0 }}>{PAYMENT_INFO.bank}</p>
        <p style={{ fontSize: 14, color: 'var(--gray)', margin: '4px 0 0' }}>예금주 {PAYMENT_INFO.holder}</p>
        <p style={{ fontSize: 13, color: 'var(--gray)', margin: '8px 0 0', lineHeight: 1.6 }}>{PAYMENT_INFO.note}</p>
      </div>
    </>
  )
}

function Group({ caption, hint, options, selected, onPick, single }: {
  caption: string
  hint?: string
  options: Option[]
  selected: string[]
  onPick: (v: string) => void
  single?: boolean
}) {
  return (
    <>
      <p style={st.caption}>
        {caption}
        {hint && <span style={st.opt}>{hint}</span>}
      </p>
      <div role={single ? 'radiogroup' : 'group'} aria-label={caption} style={st.card}>
        {options.map((o, i) => {
          const on = selected.includes(o.value)
          return (
            <div key={o.value}>
              {i > 0 && <div style={st.sep} />}
              <button type="button" role={single ? 'radio' : 'checkbox'} aria-checked={on} onClick={() => onPick(o.value)}
                style={st.rowBtn}>
                <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span style={{ fontSize: 16, color: 'var(--white)' }}>{o.value}</span>
                  {o.note && <span style={{ fontSize: 13, color: 'var(--gray)', lineHeight: 1.5 }}>{o.note}</span>}
                </span>
                <span aria-hidden="true" style={{
                  flexShrink: 0, width: 22, height: 22, borderRadius: single ? 11 : 6,
                  border: on ? 'none' : '1.5px solid #C7C3B9', background: on ? 'var(--navy)' : 'transparent',
                  color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {on && (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M2.5 6.2l2.3 2.3 4.7-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </span>
              </button>
            </div>
          )
        })}
      </div>
    </>
  )
}

// ─── Apple식 스타일 (OnboardingForm 과 같은 값) ─────────────────────────────
const st: Record<string, React.CSSProperties> = {
  title: { fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.6rem,5vw,2rem)', fontWeight: 700, color: 'var(--white)', margin: '0 0 8px' },
  lead: { fontSize: 15, color: 'var(--gray)', lineHeight: 1.7 },
  deadline: { fontSize: 15, color: 'var(--navy)', fontWeight: 600, margin: '0 0 14px' },
  notices: { listStyle: 'none', padding: '14px 16px', margin: '14px 0 28px', background: '#FFFFFF', border: '1px solid var(--border)', borderRadius: 14 },
  notice: { fontSize: 14, color: 'var(--white)', lineHeight: 1.7, paddingLeft: 12, borderLeft: '2px solid var(--navy)', margin: '6px 0' },
  caption: { fontSize: 13, color: 'var(--gray)', margin: '0 6px 8px', fontWeight: 500 },
  opt: { fontSize: 12, fontWeight: 400, color: 'var(--gray)', marginLeft: 6 },
  card: { background: '#FFFFFF', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden', marginBottom: 22 },
  sep: { borderTop: '1px solid #ECEAE0', marginLeft: 16 },
  row: { display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', minHeight: 54, boxSizing: 'border-box', cursor: 'text' },
  rowLabel: { fontSize: 16, color: 'var(--white)', flexShrink: 0, width: 64 },
  rowBtn: { display: 'flex', alignItems: 'center', gap: 13, width: '100%', textAlign: 'left', padding: '13px 16px', minHeight: 54, boxSizing: 'border-box', background: 'transparent', border: 'none', cursor: 'pointer', fontFamily: 'inherit' },
  inlineInput: { flex: 1, minWidth: 0, border: 'none', background: 'transparent', textAlign: 'right', fontSize: 16, color: 'var(--white)', fontFamily: 'inherit', padding: '4px 2px', borderRadius: 6, boxSizing: 'border-box' },
  segment: { display: 'flex', gap: 4, padding: 4, background: '#E6E4DA', borderRadius: 12, marginBottom: 26 },
  segBtn: { flex: 1, padding: '11px 4px', fontSize: 15, color: 'var(--white)', background: 'transparent', border: 'none', borderRadius: 9, cursor: 'pointer', fontFamily: 'inherit' },
  segOn: { background: '#FFFFFF', fontWeight: 600, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' },
  err: { color: '#C0392B', fontSize: 15, marginBottom: 14, padding: '13px 16px', background: 'rgba(192,57,43,0.07)', border: '1px solid rgba(192,57,43,0.2)', borderRadius: 12 },
  primary: { width: '100%', padding: '17px 0', background: 'var(--navy)', color: '#fff', fontWeight: 600, fontSize: 17, borderRadius: 14, border: 'none', fontFamily: 'var(--font-display)' },
}
