/**
 * POST /api/apply — 매달 수업 신청 (로그인 없이 · 구글폼 대체, 2026-12-02)
 *
 * - 설정 SSOT: lib/apply-config.ts (달·클래스 목록). 목록에 없는 값은 버린다.
 * - 저장: enrollments 에 선택 1개당 1행 (user_id null · status 확정 · payment_status 결제대기 · amount 0).
 *   나머지 답(결제 방법·현금영수증 번호·시간대·불가능 요일·유입경로 등)은 memo 한 줄로.
 * - consultations 테이블은 쓰지 않는다 — 상담 문자 자동화가 붙어 있어서.
 * - 같은 연락처·같은 달·같은 클래스가 이미 있으면 다시 넣지 않는다.
 */
import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase/admin'
import { SITE_URL } from '@/lib/constants'
import { sendSMS } from '@/lib/sms'
import {
  APPLY_OPEN,
  APPLY_YEAR_MONTH,
  CLASS_OPTIONS,
  KEEP_GOING,
  REST_NEXT,
  CONSULT_OPTIONS,
  CURRENT_CLASS_OPTIONS,
  ACTIVITY_OPTIONS,
  MEISNER_OPTIONS,
  TIME_OPTIONS,
  EXTRA_SERVICE_OPTIONS,
  OTHER_SERVICE_OPTIONS,
  SOURCE_OPTIONS,
  PAY_OPTIONS,
} from '@/lib/apply-config'

const ALLOWED_ORIGINS = new Set([
  SITE_URL,
  SITE_URL.replace(/^https:\/\//, 'https://www.'),
  ...(process.env.NODE_ENV !== 'production' ? ['http://localhost:3000'] : []),
])

function originAllowed(origin: string | null): boolean {
  if (!origin) return true
  if (ALLOWED_ORIGINS.has(origin)) return true
  // Vercel 미리보기 배포에서 시험할 수 있게 (프로덕션 제외)
  return process.env.VERCEL_ENV !== 'production' && /^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(origin)
}

const ipDebounce = new Map<string, number>()
const DEBOUNCE_MS = 5_000 // 스튜디오 와이파이에서 멤버들이 연달아 신청해도 막히지 않게 (2026-12-06)

function str(v: unknown, max: number): string {
  return typeof v === 'string' ? v.trim().slice(0, max) : ''
}

/** 허용 목록 안에 있는 값만 남긴다 */
function pick(v: unknown, allowed: readonly string[], max = 20): string[] {
  if (!Array.isArray(v)) return []
  const set = new Set(allowed)
  return Array.from(new Set(v.filter((x): x is string => typeof x === 'string' && set.has(x)))).slice(0, max)
}

function one(v: unknown, allowed: readonly string[]): string {
  return typeof v === 'string' && allowed.includes(v) ? v : ''
}

export async function POST(request: NextRequest) {
  try {
    if (!APPLY_OPEN) {
      return NextResponse.json({ error: '이번 달 신청은 마감되었습니다.' }, { status: 403 })
    }
    if (!originAllowed(request.headers.get('origin'))) {
      return NextResponse.json({ error: '허용되지 않는 출처입니다.' }, { status: 403 })
    }
    const len = parseInt(request.headers.get('content-length') ?? '0', 10) || 0
    if (len > 16_384) {
      return NextResponse.json({ error: '요청 크기가 너무 큽니다.' }, { status: 413 })
    }

    const ip = (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown'
    const now = Date.now()
    if (now - (ipDebounce.get(ip) ?? 0) < DEBOUNCE_MS) {
      return NextResponse.json({ error: '방금 신청하셨어요. 잠시 후 다시 시도해 주세요.' }, { status: 429 })
    }

    let d: Record<string, unknown>
    try {
      d = (await request.json()) as Record<string, unknown>
    } catch {
      return NextResponse.json({ error: '요청 형식이 올바르지 않습니다.' }, { status: 400 })
    }

    // 봇 차단용 숨은 칸 — 사람은 비워 둔다
    if (str(d.website, 100)) return NextResponse.json({ ok: true })

    const name = str(d.name, 50)
    const phone = str(d.phone, 30).replace(/\D/g, '')
    if (!name) return NextResponse.json({ error: '이름을 적어 주세요.' }, { status: 400 })
    if (!/^01[016789]\d{7,8}$/.test(phone)) {
      return NextResponse.json({ error: '연락처를 확인해 주세요. (예: 01012345678)' }, { status: 400 })
    }
    if (d.consent !== true) {
      return NextResponse.json({ error: '개인정보 수집·이용에 동의해 주세요.' }, { status: 400 })
    }

    const track = one(d.track, ['new', 'member', 'other'])
    if (!track) return NextResponse.json({ error: '구분을 선택해 주세요.' }, { status: 400 })

    const classNamesFor = (t: 'new' | 'member') => CLASS_OPTIONS.filter((c) => c.tracks.includes(t)).map((c) => c.name)
    const time = one(d.time, TIME_OPTIONS.map((t) => t.value))
    const unavailable = str(d.unavailable, 300)
    const feedback = str(d.feedback, 500)
    const memo: string[] = ['[웹 신청]']

    let enrollmentType: string
    let selections: string[]

    if (track === 'new') {
      enrollmentType = '신규 등록'
      selections = pick(d.classes, [...CONSULT_OPTIONS, ...classNamesFor('new')])
      if (selections.length === 0) return NextResponse.json({ error: '희망 클래스를 선택해 주세요.' }, { status: 400 })
      const activity = one(d.activity, ACTIVITY_OPTIONS)
      const meisner = one(d.meisner, MEISNER_OPTIONS)
      const source = one(d.source, SOURCE_OPTIONS)
      if (!activity) return NextResponse.json({ error: '현재 활동 상태를 선택해 주세요.' }, { status: 400 })
      if (!meisner) return NextResponse.json({ error: '마이즈너 테크닉 경험을 선택해 주세요.' }, { status: 400 })
      if (!source) return NextResponse.json({ error: 'KD4를 알게 된 경로를 선택해 주세요.' }, { status: 400 })
      memo.push(`활동: ${activity}`, `마이즈너: ${meisner}`, `유입: ${source}`)
      const referrer = str(d.referrer, 50)
      if (referrer) memo.push(`추천인: ${referrer}`)
    } else if (track === 'member') {
      enrollmentType = '기존 KD4 멤버'
      selections = pick(d.classes, [KEEP_GOING, REST_NEXT, ...classNamesFor('member')])
      if (selections.length === 0) return NextResponse.json({ error: '이번 달 수강할 클래스를 선택해 주세요.' }, { status: 400 })
      // 휴면 신청은 다른 선택과 같이 받지 않는다 — 사유가 꼭 있어야 한다
      if (selections.includes(REST_NEXT)) {
        selections = [REST_NEXT]
        const reason = str(d.restReason, 500)
        if (!reason) return NextResponse.json({ error: '휴면 사유를 적어 주세요.' }, { status: 400 })
        memo.push(`휴면 사유: ${reason}`)
      }
      const current = pick(d.current, CURRENT_CLASS_OPTIONS)
      if (current.length === 0) return NextResponse.json({ error: '지금 듣고 있는 클래스를 선택해 주세요.' }, { status: 400 })
      memo.push(`수강 중: ${current.join(', ')}`)
      const extras = pick(d.extras, EXTRA_SERVICE_OPTIONS)
      if (extras.length) memo.push(`추가 서비스: ${extras.join(', ')}`)
    } else {
      enrollmentType = '브랜딩 서비스'
      selections = pick(d.services, OTHER_SERVICE_OPTIONS)
      if (selections.length === 0) return NextResponse.json({ error: '원하시는 서비스를 선택해 주세요.' }, { status: 400 })
    }

    // 상담만 고른 신규는 결제 방법을 묻지 않는다
    const consultOnly = track === 'new' && selections.every((x) => CONSULT_OPTIONS.includes(x))
    const restOnly = track === 'member' && selections.includes(REST_NEXT)
    if (track !== 'other' && !consultOnly && !restOnly) {
      // 결제 방법 — 카드결제는 이 연락처로 결제 링크 보내기, 계좌이체는 현금영수증 번호
      const pay = one(d.pay, PAY_OPTIONS)
      if (!pay) return NextResponse.json({ error: '수강료 결제 방법을 골라 주세요.' }, { status: 400 })
      if (pay === '계좌이체') {
        const receipt = str(d.receipt, 30).replace(/\D/g, '')
        if (!/^\d{10,19}$/.test(receipt)) {
          return NextResponse.json({ error: '현금영수증 받을 번호를 확인해 주세요.' }, { status: 400 })
        }
        memo.push(`결제: 계좌이체 · 현금영수증 ${receipt}`)
      } else {
        memo.push('결제: 카드결제 (결제 링크 보내기)')
      }
    }
    if (track !== 'other' && !restOnly) {
      if (time) memo.push(`시간대: ${time}`)
      if (unavailable) memo.push(`불가능 요일: ${unavailable}`)
    }
    if (feedback) memo.push(`의견: ${feedback}`)

    const admin = getSupabaseAdmin()

    // 같은 연락처·같은 달에 이미 들어온 항목은 건너뛴다 (user_id null 은 UNIQUE 제약에 안 걸려서 직접 확인)
    const { data: existing, error: exErr } = await admin
      .from('enrollments')
      .select('class_name')
      .is('user_id', null)
      .eq('phone', phone)
      .eq('year_month', APPLY_YEAR_MONTH)
      .limit(50)
    if (exErr) {
      console.error('[POST /api/apply] 중복 확인 실패', exErr.code, exErr.message)
      return NextResponse.json({ error: '신청 처리 중 오류가 발생했습니다. 카카오 채널로 알려 주세요.' }, { status: 500 })
    }
    if ((existing ?? []).length >= 30) {
      return NextResponse.json({ error: '잠시 후 다시 시도해 주세요.' }, { status: 429 })
    }
    const already = new Set((existing ?? []).map((r) => r.class_name as string))
    const fresh = selections.filter((s) => !already.has(s))

    if (fresh.length > 0) {
      const memoText = memo.join(' | ').slice(0, 2000)
      const rows = fresh.map((class_name) => ({
        user_id: null,
        name,
        phone,
        enrollment_type: enrollmentType,
        class_name,
        year_month: APPLY_YEAR_MONTH,
        amount: 0,
        status: restOnly ? '휴강' : '확정',
        payment_status: '결제대기',
        memo: memoText,
      }))
      const { error } = await admin.from('enrollments').insert(rows)
      if (error) {
        console.error('[POST /api/apply] 저장 실패', error.code, error.message, error.details)
        return NextResponse.json({ error: '신청 처리 중 오류가 발생했습니다. 카카오 채널로 알려 주세요.' }, { status: 500 })
      }

      // 대표에게 바로 알림 (2026-12-06) — 저장이 끝난 새 신청만. 문자가 실패해도 신청은 이미 저장돼 있다.
      const adminPhone = process.env.ADMIN_PHONE_NUMBER
      if (adminPhone) {
        const clean = (v: string) => v.replace(/[\r\n\t]/g, ' ')
        const lines = [
          `[KD4 수업 신청] ${clean(name)} / ${phone}`,
          `구분: ${enrollmentType}`,
          `신청: ${fresh.map(clean).join(', ')}`,
          // 현금영수증 번호는 문자에 싣지 않는다 (DB memo 에만)
          ...memo.slice(1).map((m) => clean(m.replace(/ · 현금영수증 \d+/, ''))),
        ]
        const sent = await sendSMS(adminPhone, lines.join('\n').slice(0, 900)).catch(() => false)
        if (!sent) console.error('[POST /api/apply] 대표 알림 문자가 나가지 않았습니다 (신청은 저장됨)')
      }

      // 구글시트에도 한 줄 (2026-12-06) — Make 웹훅이 시트에 행을 붙인다. 실패해도 신청은 이미 저장돼 있다.
      const sheetHook = process.env.APPLY_SHEET_WEBHOOK_URL
      if (sheetHook && /^https:\/\/hook\.[a-z0-9]+\.make\.com\//.test(sheetHook)) {
        const strip = (m: string) => m.replace(/ · 현금영수증 \d+/, '')
        const rest = memo.slice(1).map(strip)
        const payload = {
          at: new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Seoul' }).slice(0, 16),
          name,
          phone,
          type: enrollmentType,
          classes: fresh.join(', '),
          pay: (rest.find((m) => m.startsWith('결제: ')) ?? '').replace('결제: ', ''),
          memo: rest.filter((m) => !m.startsWith('결제: ')).join(' | ').slice(0, 1500),
        }
        await fetch(sheetHook, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(4000),
        })
          .then((r) => { if (!r.ok) console.error('[POST /api/apply] 구글시트 기록 실패', r.status) })
          .catch(() => console.error('[POST /api/apply] 구글시트 기록 실패 (신청은 저장됨)'))
      }
    }

    ipDebounce.set(ip, now)
    if (ipDebounce.size > 2000) {
      for (const [k, v] of ipDebounce) if (now - v > DEBOUNCE_MS) ipDebounce.delete(k)
    }

    return NextResponse.json(
      { ok: true, saved: fresh.length, skipped: selections.length - fresh.length },
      { headers: { 'Cache-Control': 'private, no-store' } },
    )
  } catch (err) {
    console.error('[POST /api/apply] 예상치 못한 오류:', err instanceof Error ? err.message : String(err))
    return NextResponse.json({ error: '신청 처리 중 오류가 발생했습니다. 카카오 채널로 알려 주세요.' }, { status: 500 })
  }
}
