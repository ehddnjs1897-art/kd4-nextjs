/**
 * POST /api/notify — 공개 상담 접수 엔드포인트 (인증 불요)
 *
 * ⚠️ 의도적으로 인증 없이 공개 — 광고 랜딩 폼에서 비로그인 방문자가 직접 호출.
 * getSupabaseAdmin()은 rate-limit 카운트 조회(read-only)에만 사용.
 * write 작업(consultations INSERT)도 포함되나 검증된 입력값에 대해서만 수행.
 * 보안은 전화번호 기반 + IP 기반 이중 레이트 리밋으로 대체.
 */
import { NextRequest, NextResponse } from 'next/server'
import { createHash } from 'crypto'
import { sendSMS } from '@/lib/sms'
import { sendConsultationReceivedEmail } from '@/lib/email'
import { getSupabaseAdmin } from '@/lib/supabase/admin'
import { SITE_URL } from '@/lib/constants'
import { normalizeUtmSource, normalizeUtmMedium, normalizeUtmLabel, inferOrganicUtm } from '@/lib/utm'
import { CLASSES } from '@/lib/classes'

/* ── Meta Conversions API (CAPI) ──────────────────────────────────────
 * iOS14 ATT 이후 클라이언트 픽셀 단독 추적은 30%+ 누락. 서버에서 직접
 * 동일 이벤트 전송해 광고 매칭률 회복. PII는 SHA-256 해싱 후 송신.
 * ──────────────────────────────────────────────────────────────────── */
function sha256(value: string) {
  return createHash('sha256').update(value.trim().toLowerCase()).digest('hex')
}

// Make.com 웹훅 URL 호스트 허용 목록 검증 (SSRF 방어)
function isWebhookUrlSafe(url: string): boolean {
  try {
    const u = new URL(url)
    return u.protocol === 'https:' && /(?:^|\.)make\.com$/.test(u.hostname)
  } catch { return false }
}

function normalizePhone(phone: string) {
  const digits = phone.replace(/\D/g, '')
  // 한국 번호: 010xxxx → 82010xxxx (국가코드 추가, 앞 0 제거)
  if (digits.startsWith('0')) return '82' + digits.slice(1)
  return digits
}

async function sendMetaCAPI(record: { name?: string | null; phone?: string | null; email?: string | null; event_id?: string | null }) {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim()
  const token = process.env.META_CAPI_TOKEN?.trim()
  if (!pixelId || !token) return  // env 없으면 silent skip — 운영자 직접 추가

  const userData: Record<string, string[]> = {}
  if (record.phone) userData.ph = [sha256(normalizePhone(record.phone))]
  if (record.email) userData.em = [sha256(record.email)]
  if (record.name) userData.fn = [sha256(record.name)]

  if (Object.keys(userData).length === 0) return  // PII 없으면 매칭 의미 없음

  const res = await fetch(`https://graph.facebook.com/v19.0/${pixelId}/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify({
      data: [{
        event_name: 'Lead',
        // 클라이언트 픽셀 Lead 와 동일 event_id → Meta 중복제거(dedup). 없으면 미전송(서버 단독 집계)
        // event_id: strip non-alphanumeric chars to prevent dedup key injection
        ...(typeof record.event_id === 'string' && record.event_id
          ? { event_id: record.event_id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128) }
          : {}),
        event_time: Math.floor(Date.now() / 1000),
        event_source_url: `${SITE_URL}/join`,
        action_source: 'website',
        user_data: userData,
      }],
      access_token: token,
    }),
  })

  if (!res.ok) {
    const body = await res.text().catch(() => '')
    console.error('[notify] Meta CAPI 실패:', res.status, body)
  }
}

/* ── 노션 상담자 DB 자동 row 생성 ─────────────────────────────────────
 * KD4 상담자 현황 DB(e4f5f376-3214-4e18-8deb-b2ab1e5dd9da)에 상담 신청을
 * 자동 동기화. 본문엔 통화 메모 + 등록 확정 메시지 템플릿 미리 주입.
 * env(NOTION_TOKEN) 없으면 silent skip — 다른 기능에 영향 0.
 * 노션 API 실패해도 throw X — 로깅만 (Supabase 데이터는 이미 보존됨).
 * ──────────────────────────────────────────────────────────────────── */
const NOTION_DATABASE_ID = 'e4f5f376-3214-4e18-8deb-b2ab1e5dd9da'

// source 값 → 노션 상담자 DB(🧭 KD4 상담자 현황) '유입경로' 고정 Select 옵션으로 매핑.
// ⚠️ 실제 노션 옵션과 정확히 일치시켜야 함 — 불일치 시 옵션 난립(자동 생성).
// 옵션: 📸 인스타그램 / 🤖 AI 추천 / 🔗 /join 랜딩 / 📣 메타광고 / 💛 카카오 / 👥 지인소개 / 🥕 당근 / 🎪 오픈클래스 / 📌 기타
function mapSourceToNotion(source: string | null): string | null {
  if (!source) return null
  const s = source.toLowerCase()
  if (s.includes('인스타') || s.includes('instagram')) return '📸 인스타그램'
  if (s.includes('메타') || s.includes('meta') || s.includes('facebook') || s.includes('fb') || s.includes('광고')) return '📣 메타광고'
  if (s.includes('/join') || s.includes('랜딩') || s.includes('landing')) return '🔗 /join 랜딩'
  if (s.includes('카카오') || s.includes('kakao')) return '💛 카카오'
  if (s.includes('당근')) return '🥕 당근'
  if (s.includes('지인') || s.includes('소개')) return '👥 지인소개'
  if (s.includes('오픈') || s.includes('open')) return '🎪 오픈클래스'
  if (s.includes('ai') || s.includes('추천')) return '🤖 AI 추천'
  return '📌 기타'  // 매칭 안 되면 기타 (옵션 난립 방지)
}

// 희망 클래스명 → 노션 상담자 DB '희망클래스' 고정 Select 옵션 매핑.
// 옵션: 🎬 출연영상 클래스 / 🎭 마이즈너 테크닉 정규 클래스 / 📘 베이직 / 🎯 오디션 테크닉 클래스 /
//       🌙 출연영상 클래스 저녁 / ☀️ 출연영상 클래스 낮 / 출연영상 1달 / 리더클래스 / 취미반 / ❓ 미정
function mapClassToNotion(cls: string | null): string | null {
  if (!cls) return null
  const c = cls.toLowerCase()
  if (c.includes('마이즈너')) return '🎭 마이즈너 테크닉 정규 클래스'
  if (c.includes('오디션')) return '🎯 오디션 테크닉 클래스'
  if (c.includes('베이직') || c.includes('basic')) return '📘 베이직'
  if (c.includes('1달') || c.includes('한달')) return '출연영상 1달'
  if (c.includes('저녁')) return '🌙 출연영상 클래스 저녁'
  if (c.includes('낮')) return '☀️ 출연영상 클래스 낮'
  if (c.includes('출연영상') || c.includes('영상')) return '🎬 출연영상 클래스'
  if (c.includes('리더')) return '리더클래스'
  if (c.includes('취미')) return '취미반'
  return '❓ 미정'
}

async function sendNotionConsultation(payload: {
  name: string
  phone: string
  email: string | null
  class_name: string | null
  source: string | null
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
}) {
  const token = process.env.NOTION_TOKEN?.trim()
  if (!token) return  // env 없으면 silent skip — 사용자가 토큰 만들면 바로 작동

  // UTM 합본 (있는 것만 조합)
  const utmParts = [
    payload.utm_source ? `source=${payload.utm_source}` : null,
    payload.utm_medium ? `medium=${payload.utm_medium}` : null,
    payload.utm_campaign ? `campaign=${payload.utm_campaign}` : null,
  ].filter(Boolean)
  const utmCombined = utmParts.join(' / ')

  const notionSource = mapSourceToNotion(payload.source)

  // 노션 properties — 실제 노션 DB(🧭 KD4 상담자 현황) 스키마에 정확히 일치시킴.
  // ⚠️ property 이름이 DB에 없으면 노션 API가 400 반환 → 동기화 전체 실패(2026-06-13 수정).
  //    실제 컬럼: 이름(title)/연락처(phone)/이메일(email)/상태(select)/접수일(date)/희망클래스(select)/유입경로(select)/유입링크(text)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const properties: Record<string, any> = {
    '이름': {
      title: [{ type: 'text', text: { content: payload.name } }],
    },
    '연락처': { phone_number: payload.phone },
    '이메일': { email: payload.email || null },
    '상태': { select: { name: '🆕 상담 신청' } },
    '접수일': { date: { start: new Date().toISOString() } },
  }
  const notionClass = mapClassToNotion(payload.class_name)
  if (notionClass) {
    properties['희망클래스'] = { select: { name: notionClass } }
  }
  // 원본 클래스명도 '신청클래스'(text)에 보존 — 매핑이 '❓ 미정'으로 떨어져도 원본 확인 가능
  if (payload.class_name) {
    properties['신청클래스'] = { rich_text: [{ type: 'text', text: { content: payload.class_name.slice(0, 200) } }] }
  }
  if (notionSource) {
    properties['유입경로'] = { select: { name: notionSource } }
  }
  if (utmCombined) {
    properties['유입링크'] = {
      rich_text: [{ type: 'text', text: { content: utmCombined.slice(0, 2000) } }],
    }
  }

  // 페이지 본문 children — 통화 메모 + 등록 확정 메시지 템플릿
  const children = [
    {
      object: 'block',
      type: 'heading_2',
      heading_2: { rich_text: [{ type: 'text', text: { content: '📞 통화 후 작성' } }] },
    },
    {
      object: 'block',
      type: 'bulleted_list_item',
      bulleted_list_item: {
        rich_text: [
          { type: 'text', text: { content: '등록 클래스: ' }, annotations: { bold: true } },
          { type: 'text', text: { content: '(컬럼에 Select)' } },
        ],
      },
    },
    {
      object: 'block',
      type: 'bulleted_list_item',
      bulleted_list_item: {
        rich_text: [
          { type: 'text', text: { content: '특이사항: ' }, annotations: { bold: true } },
          { type: 'text', text: { content: '(컬럼에 Text)' } },
        ],
      },
    },
    { object: 'block', type: 'divider', divider: {} },
    {
      object: 'block',
      type: 'heading_3',
      heading_3: { rich_text: [{ type: 'text', text: { content: '📩 등록 확정 메시지 (복붙용)' } }] },
    },
    {
      object: 'block',
      type: 'code',
      code: {
        language: 'plain text',
        rich_text: [
          {
            type: 'text',
            text: {
              content:
                `안녕하세요, KD4 액팅 스튜디오 에이전트 비서입니다.\n환영합니다!\n\n` +
                `성함: ${payload.name} 배우님\n` +
                `클래스: ${payload.class_name ?? '{클래스명}'} {기수}기 / {수업요일} {시간대} ({시작월} 시작)\n` +
                `{첫 수업일} {요일} {시간}\n\n` +
                `입금계좌 :  274-910338-13807 ㅣ하나은행 권동원(유익액터스)\n\n` +
                `*첫달 10만원 할인 적용하여, {할인적용가}원 입금후 확인메시지 주세요, 단톡방 초대드리겠습니다.\n` +
                `*전체 수강료 일시납 시 추가 할인 10만원 적용됩니다.\n` +
                `*카드결제를 원하시면 수업당일 결제 가능합니다.\n\n` +
                `추가적인 문의는 카카오채널을 통해 남겨주시면 빠르게 답변드리겠습니다.`,
            },
          },
        ],
      },
    },
  ]

  try {
    const res = await fetch('https://api.notion.com/v1/pages', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Notion-Version': '2022-06-28',
      },
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({
        parent: { database_id: NOTION_DATABASE_ID },
        properties,
        children,
      }),
    })
    if (!res.ok) {
      const body = await res.text().catch(() => '')
      // 노션 API 에러는 throw 하지 않음 — Supabase/Make는 이미 완료된 상태
      console.error('[notify] 노션 row 생성 실패:', res.status, body.slice(0, 500))
    }
  } catch (err) {
    console.error('[notify] 노션 row 생성 실패:', err instanceof Error ? err.message : String(err))
  }
}

/* 신청 클래스별 안내 블록 (2026-09-23 대표 지시)
 * 폼에서 고른 희망 클래스에 맞는 한 줄 소개 + 홈페이지 안내 링크를 접수 문자에 넣는다.
 * ⚠️ 수강료·기수·개강일은 넣지 않는다 — 바뀔 때마다 낡은 값이 자동 발송되는 사고 방지.
 *    금액·기수는 대표 통화 후 상담 문자(04-ops/playbooks/상담정리문자_발송.md)에서 안내. */
// 한 줄 소개는 홈페이지 lib/classes.ts의 quote를 그대로 인용 (9/23 대표: «웹사이트에서 직접 인용, 지어내지 말 것»)
// → 사이트 문구를 고치면 문자도 자동으로 따라간다. 여기엔 링크만 둔다.
const CLASS_GUIDE_URL: Record<string, string> = {
  '베이직 클래스': 'https://kd4.club/basic-acting-class',
  '마이즈너 테크닉 정규 클래스': 'https://kd4.club/meisner-technique-class',
  '출연영상 클래스': 'https://kd4.club/reel-production-class',
  '오디션 테크닉 클래스': 'https://kd4.club/audition-technique-class',
  '움직임 클래스': 'https://kd4.club/classes',
  '개인 레슨': 'https://kd4.club/classes',
}

function classGuideBlock(className?: string | null): string {
  const name = (className ?? '').trim()
  if (!name) return ''
  const url = CLASS_GUIDE_URL[name]
  const quote = CLASSES.find((c) => c.nameKo === name)?.quote?.trim()
  if (!url) {
    // 「기타 / 상담 후 결정」 등 미등록 값 — 전체 클래스 페이지로 안내.
    // 🔒 미등록 값은 신청자 문자에 그대로 싣지 않는다 (2026-12-01 보안 점검):
    //    누구나 이 창구로 «클래스명» 칸에 가짜 안내·링크를 넣어 KD4 번호로 남에게 보내는 피싱 통로였음.
    const label = name === '기타 / 상담 후 결정' ? `${name}\n` : ''
    return `[신청하신 클래스]\n${label}클래스 한눈에 보기 https://kd4.club/classes\n\n`
  }
  return `[신청하신 클래스]\n${name}\n${quote ? quote + '\n' : ''}클래스 안내 ${url}\n\n`
}

/** 🔒 신청자에게 가는 문자·메일에 넣는 이름 — 글자(한글·영문)와 띄어쓰기만, 20자까지 (2026-12-01 보안 점검)
 *  이름 칸에 링크·가짜 안내문을 넣어 KD4 이름으로 남에게 보내지 못하게 한다. DB·관리자 알림엔 원래 이름 그대로. */
function applicantSafeName(name: string): string {
  return name.replace(/[^가-힣ㄱ-ㅎㅏ-ㅣA-Za-z ]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20)
}

/* 🔒 문자 하루 상한 (2026-12-01 보안 점검 — 자동화 공격으로 문자비 폭탄·남의 번호 도배 방지)
 *  - 같은 번호: 24시간 안에 이미 2건 이상 접수됐으면 그 번호엔 더 안 보냄 (접수는 그대로 저장)
 *  - 사이트 전체: 24시간 접수 40건을 넘으면 신청자·관리자 문자를 멈추고, 넘는 순간 대표에게 경고 1통
 *  평소 하루 접수는 이보다 훨씬 적다. 데이터는 언제나 DB·노션에 남는다. */
const DAILY_PHONE_SMS_LIMIT = 2
const DAILY_GLOBAL_SMS_LIMIT = 40

/* ── 신청자 본인에게 사전상담 안내 SMS ────────────────────────────────
 * 기존 Make.com "KD4.club 상담 접수 자동화" 시나리오가 담당하던 로직을
 * 코드로 이관 (2026-07-16). Make 시나리오는 비활성화됨 — 이 함수가 유일한 발신처.
 * ──────────────────────────────────────────────────────────────────── */
async function sendConsultationCallTimeSMS(name: string, phone: string, className?: string | null) {
  const safeName = applicantSafeName(name)
  const msg =
    `안녕하세요, KD4 액팅 스튜디오 에이전트 비서입니다.\n\n` +
    `${safeName ? safeName + ' ' : ''}배우님,\n` +
    `사전상담을 위해 통화 가능한 시간을\n` +
    `2~3개 남겨주시면 맞춰 연락드리겠습니다.\n\n` +
    classGuideBlock(className) +
    `*상담 전 카카오 채널로\n` +
    `프로필과 출연영상을 보내주세요.\n` +
    `(없을시 생략가능)\n\n` +
    `─────────────────\n` +
    `✅ 카카오 채널\nhttps://pf.kakao.com/_ximxdqn\n\n` +
    `✅ 웹사이트\nhttps://kd4.club\n\n` +
    `✅ 위치·시설 안내\nhttps://kd4.club/sinchon-acting-academy\n` +
    `─────────────────\n` +
    `KD4 액팅 스튜디오 드림`
  await sendSMS(phone, msg)
}

// 인메모리 디바운스 — DB count는 비원자적이라 동시 요청 경쟁 조건 발생 가능
// Vercel Serverless: 인스턴스 재시작 시 초기화되나 단일 인스턴스 내 동시성은 차단
const notifyPhoneMap = new Map<string, number>()
const NOTIFY_DEBOUNCE_MS = 4000 // 4초 내 동일 번호 동시 요청 차단

// 허용 출처 — SITE_URL 기반으로 동적 구성 (하드코딩 도메인과 상수 불일치 방지)
const NOTIFY_ALLOWED_ORIGINS = new Set([
  SITE_URL,
  SITE_URL.replace(/^https:\/\//, 'https://www.'),
  ...(process.env.NODE_ENV !== 'production' ? ['http://localhost:3000'] : []),
])

export async function POST(request: NextRequest) {
  try {
    // Origin 검증 — 브라우저 요청만 허용 (null/undefined = non-browser server-to-server OK)
    const origin = request.headers.get('origin')
    if (origin && !NOTIFY_ALLOWED_ORIGINS.has(origin)) {
      return NextResponse.json({ error: '허용되지 않는 출처입니다.' }, { status: 403 })
    }

    // 본문 크기 검증 (DoS 방어 — 폼 제출은 최대 수 KB)
    const contentLength = parseInt(request.headers.get('content-length') ?? '0', 10) || 0
    if (contentLength > 65_536) {
      return NextResponse.json({ error: '요청 크기가 너무 큽니다.' }, { status: 413 })
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let data: Record<string, any> = {}
    try {
      data = await request.json()
    } catch {
      return NextResponse.json({ error: '요청 형식이 올바르지 않습니다.' }, { status: 400 })
    }
    const record = data?.record ?? data

    // 자연 유입 추정 (2026-08-04): UTM 없이 외부 referrer만 있는 상담은 source/medium을
    // referrer에서 도출 — 검색 착지(/monologues 등) 상담이 '직접 방문'으로 뭉개지는 것 방지.
    // record 자체를 보강해 DB insert·노션 카드·SMS 알림이 전부 같은 값을 보게 한다.
    if (record && typeof record === 'object' && !record.utm_source) {
      const inferred = inferOrganicUtm(typeof record.referrer === 'string' ? record.referrer : null)
      if (inferred) {
        record.utm_source = inferred.utm_source
        record.utm_medium = record.utm_medium || inferred.utm_medium
      }
    }
    // 착지 페이지(FirstTouchTracker가 보존)는 utm_content가 비어있을 때만 채운다 — 광고 소재명 보호
    if (record && typeof record === 'object' && !record.utm_content && typeof record.landing === 'string' && record.landing.trim()) {
      record.utm_content = record.landing.trim().slice(0, 200)
    }

    // 서버사이드 허니팟 체크 — 클라이언트 차단 우회 방어 (스펙 2-E)
    // `company` 필드가 비어있어야 실제 사람. 봇은 보통 모든 필드를 채움.
    if (typeof record?.company === 'string' && record.company.trim()) {
      // 봇으로 판단 — 조용히 성공 응답 (봇이 재시도 안 하도록)
      return NextResponse.json({ ok: true, dbSaved: false })
    }

    // 메타 인스턴트 양식 신청 (2026-10-30 대표 «메이크연결해봐»): Make가 페이스북 리드를 받아 이 창구로 넘긴다.
    // 양식에 이메일이 없을 수 있고 번호가 +82 형식으로 온다. Meta가 이미 리드로 집계하므로 CAPI는 보내지 않는다.
    const isMetaInstant = typeof record?.inquiry_type === 'string' && record.inquiry_type === 'meta_instant_form'
    if (isMetaInstant && typeof record?.phone === 'string') {
      record.phone = record.phone.replace(/[\s-]/g, '').replace(/^\+?82/, '0').replace(/^00/, '0')
    }

    // 필수 필드 검증 — 상담 폼은 항상 name + phone 포함
    const name = typeof record?.name === 'string' ? record.name.trim().slice(0, 100) : null
    const phone = typeof record?.phone === 'string' ? record.phone.trim().slice(0, 20) : null
    if (!name || !phone) {
      return NextResponse.json({ error: '이름과 연락처는 필수입니다.' }, { status: 400 })
    }
    // 연락처 형식 검증 (한국 번호 — 공백/하이픈 허용)
    if (!/^01[0-9][\-\s]?\d{3,4}[\-\s]?\d{4}$/.test(phone.replace(/\s/g, ''))) {
      return NextResponse.json({ error: '연락처 형식이 올바르지 않습니다. (예: 010-1234-5678)' }, { status: 400 })
    }
    // casting_inquiry(캐스팅 문의)는 전화 + 작품/역할 정보로 받는 별도 양식 — 아래 알림 분기에서 사용
    const isCastingInquiry = typeof record?.inquiry_type === 'string' && record.inquiry_type === 'casting_inquiry'
    const inquiredActorId: string | null = isCastingInquiry && typeof record?.actor_id === 'string'
      && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(record.actor_id)
      ? record.actor_id.toLowerCase()
      : null
    // 이메일: 선택 (2026-11-14 대표 지시 — 상담 폼 필수 → 선택). 적었을 때만 형식 검증.
    // 연락은 문자·전화로 하므로 이메일이 없어도 접수된다. 접수 확인 메일은 이메일이 있을 때만 발송.
    const emailRaw: string | null = typeof record?.email === 'string' ? record.email.trim() || null : null
    if (emailRaw && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailRaw)) {
      return NextResponse.json({ error: '이메일 형식이 올바르지 않습니다.' }, { status: 400 })
    }

    // 인메모리 디바운스 — 동일 번호 동시 요청 중복 차단 (DB count 비원자적 보완)
    // 전화번호 raw 대신 sha256 해시로 키잉 (heap dump PII 노출 방지)
    const phoneHash = sha256(phone)
    const lastSubmit = notifyPhoneMap.get(phoneHash) ?? 0
    if (Date.now() - lastSubmit < NOTIFY_DEBOUNCE_MS) {
      return NextResponse.json({ error: '잠시 후 다시 시도해주세요.' }, { status: 429 })
    }
    notifyPhoneMap.set(phoneHash, Date.now())
    // 오래된 항목 정리 (메모리 누수 방지 — 디바운스 창 경과 항목 삭제)
    if (notifyPhoneMap.size > 2000) {
      const cutoff = Date.now() - NOTIFY_DEBOUNCE_MS
      for (const [k, v] of notifyPhoneMap) {
        if (v < cutoff) notifyPhoneMap.delete(k)
      }
    }

    // IP 먼저 확인 — Vercel fail-closed (DB 조회 전 차단)
    // x-real-ip만 사용 — x-forwarded-for는 클라이언트 위조 가능 → 레이트 리밋 우회 방지
    const ip = request.headers.get('x-real-ip') ?? null
    if (!ip && process.env.VERCEL === '1') {
      return NextResponse.json({ error: '잠시 후 다시 시도해주세요.' }, { status: 429 })
    }
    // Rate limit: 연락처 + IP를 병렬 조회 (순차 2 round-trip → 1)
    // 연락처: 5분 내 3회 초과 차단 (SMS 비용 폭탄 방지) / IP: 5분 내 5회 초과 차단 (번호 열거 공격 방어)
    const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString()
    // 표기(하이픈·공백)만 바꿔 한도를 우회하지 못하도록 숫자 기준 변형 3종을 함께 조회 (저장 형식은 불변)
    const phoneDigits = phone.replace(/\D/g, '')
    const phoneVariants = Array.from(new Set([
      phone,
      phoneDigits,
      phoneDigits.replace(/^(\d{3})(\d{3,4})(\d{4})$/, '$1-$2-$3'),
    ]))
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    const [
      { count, error: phoneCountErr },
      { count: ipCount, error: ipCountErr },
      { count: phoneDayCount, error: phoneDayErr },
      { count: globalDayCount, error: globalDayErr },
    ] = await Promise.all([
      getSupabaseAdmin()
        .from('consultations')
        .select('id', { count: 'exact', head: true })
        .in('phone', phoneVariants)
        .gte('created_at', fiveMinAgo),
      ip
        ? getSupabaseAdmin()
            .from('consultations')
            .select('id', { count: 'exact', head: true })
            .eq('raw_payload->>ip', ip)
            .gte('created_at', fiveMinAgo)
        : Promise.resolve({ count: 0, data: null, error: null }),
      getSupabaseAdmin()
        .from('consultations')
        .select('id', { count: 'exact', head: true })
        .in('phone', phoneVariants)
        .gte('created_at', dayAgo),
      // 외부 CTA 클릭 기록(lite-lead, 이름 '__external_cta__')은 빼고 실제 상담 접수만 센다
      getSupabaseAdmin()
        .from('consultations')
        .select('id', { count: 'exact', head: true })
        .neq('name', '__external_cta__')
        .gte('created_at', dayAgo),
    ])
    // 횟수 확인이 실패하면(DB 장애 등) 한도를 믿을 수 없으므로 신청자에게 가는 문자·메일은 보내지 않는다 (fail-closed)
    const limitCheckOk = !phoneCountErr && !ipCountErr && !phoneDayErr && !globalDayErr
    const phoneDayExceeded = (phoneDayCount ?? 0) >= DAILY_PHONE_SMS_LIMIT
    const globalDayExceeded = (globalDayCount ?? 0) >= DAILY_GLOBAL_SMS_LIMIT
    // 상한을 막 넘은 바로 그 접수에서만 대표에게 경고 1통
    const globalJustExceeded = (globalDayCount ?? 0) === DAILY_GLOBAL_SMS_LIMIT
    if ((count ?? 0) >= 3) {
      return NextResponse.json({ error: '잠시 후 다시 시도해주세요.' }, { status: 429 })
    }
    if (ip && (ipCount ?? 0) >= 5) {
      return NextResponse.json({ error: '잠시 후 다시 시도해주세요.' }, { status: 429 })
    }

    // 1. Supabase에 무조건 먼저 기록 — webhook·SMS 실패와 무관하게 데이터 보존
    let savedId: string | null = null
    const baseRecord = {
      // 이미 검증·슬라이스된 변수를 사용 (record?.* 원본은 길이 미제한)
      name: name,
      phone: phone,
      email: emailRaw,
      class_name: typeof record?.class_name === 'string' ? record.class_name.trim().slice(0, 100) : null,
      source: typeof record?.source === 'string' ? record.source.trim().slice(0, 100) : null,
      inquiry_type: typeof record?.inquiry_type === 'string' ? record.inquiry_type.trim().slice(0, 100) : null,
      motivation: typeof record?.motivation === 'string' ? record.motivation.trim().slice(0, 2000) : null,
      status: (['대기', '확인', '완료'] as const).includes(record?.status as '대기' | '확인' | '완료') ? record.status : '대기',
      // raw_payload: 알려진 필드만 — 임의 extra 필드 저장 방지 (DoS / injection)
      raw_payload: {
        name, phone, email: emailRaw,
        ip,  // IP 레이트 리밋 쿼리와 일치 (raw_payload->>ip)
        class_name: typeof record?.class_name === 'string' ? record.class_name.trim().slice(0, 100) : null,
        source: typeof record?.source === 'string' ? record.source.trim().slice(0, 100) : null,
        inquiry_type: typeof record?.inquiry_type === 'string' ? record.inquiry_type.trim().slice(0, 100) : null,
        motivation: typeof record?.motivation === 'string' ? record.motivation.trim().slice(0, 2000) : null,
        /* 유입 표기 정규화 — ig/insta/meta 처럼 갈라지던 값을 한 이름으로 (lib/utm.ts) */
        utm_source: normalizeUtmSource(typeof record?.utm_source === 'string' ? record.utm_source.slice(0, 200) : null),
        utm_medium: normalizeUtmMedium(typeof record?.utm_medium === 'string' ? record.utm_medium.slice(0, 200) : null),
        utm_campaign: normalizeUtmLabel(typeof record?.utm_campaign === 'string' ? record.utm_campaign.slice(0, 200) : null),
        utm_content: normalizeUtmLabel(typeof record?.utm_content === 'string' ? record.utm_content.slice(0, 200) : null),
        utm_term: typeof record?.utm_term === 'string' ? record.utm_term.trim().slice(0, 200) : null,
        referrer: typeof record?.referrer === 'string' ? record.referrer.trim().slice(0, 500) : null,
        landing: typeof record?.landing === 'string' ? record.landing.trim().slice(0, 300) : null,
        status: (['대기', '확인', '완료'] as const).includes(record?.status as '대기' | '확인' | '완료') ? record.status : '대기',
        // 캐스팅 문의 대상 배우 — 배우 직통 문자 하루 1통 제한을 세기 위해 기록 (스키마 변경 없음, raw_payload 안)
        ...(inquiredActorId ? { actor_id: inquiredActorId } : {}),
      },
    }
    // UTM 컬럼(DB 상위 레벨) — raw_payload 내부와 동일 패턴으로 sanitize
    const utmFields = {
      utm_source: normalizeUtmSource(typeof record?.utm_source === 'string' ? record.utm_source.slice(0, 200) : null),
      utm_medium: normalizeUtmMedium(typeof record?.utm_medium === 'string' ? record.utm_medium.slice(0, 200) : null),
      utm_campaign: normalizeUtmLabel(typeof record?.utm_campaign === 'string' ? record.utm_campaign.slice(0, 200) : null),
      utm_content: normalizeUtmLabel(typeof record?.utm_content === 'string' ? record.utm_content.slice(0, 200) : null),
      utm_term: typeof record?.utm_term === 'string' ? record.utm_term.trim().slice(0, 200) : null,
      referrer: typeof record?.referrer === 'string' ? record.referrer.trim().slice(0, 500) : null,
    }
    try {
      // UTM 컬럼 포함 시도 — Supabase migration(2026-05-14_utm_tracking.sql) 실행 후 완전 작동
      const { data: inserted, error } = await getSupabaseAdmin()
        .from('consultations')
        .insert({ ...baseRecord, ...utmFields })
        .select('id')
        .maybeSingle()

      if (error) {
        // UTM 컬럼 미존재 시 fallback — 신청 데이터 손실 방지
        if (error.message?.includes('column') || error.code === '42703') {
          console.warn('[notify] UTM 컬럼 없음 — fallback insert (마이그레이션 미실행)')
          const { data: fallback, error: fallbackErr } = await getSupabaseAdmin()
            .from('consultations')
            .insert(baseRecord)
            .select('id')
            .maybeSingle()
          if (fallbackErr) throw fallbackErr
          savedId = fallback?.id ?? null
        } else {
          throw error
        }
      } else {
        savedId = inserted?.id ?? null
      }
    } catch (dbError) {
      // PII 제거 — Vercel 로그에 개인정보 평문 저장 방지
      console.error('[notify] Supabase insert 실패:', dbError instanceof Error ? dbError.message : (dbError as { message?: string })?.message ?? String(dbError), {
        phone: typeof record?.phone === 'string' ? record.phone.slice(0, 3) + '****' : null,
        name: '[redacted]', email: '[redacted]',
      })
    }

    // 1-b. 신청자 본인에게 사전상담(통화가능시간) 안내 SMS
    //      기존엔 Make.com "KD4.club 상담 접수 자동화" 웹훅이 이 SMS를 보냈으나
    //      2026-07-16 대표 지시로 Make 시나리오 비활성화 + 코드로 이관.
    // 🔒 (2026-12-01 보안 점검) 신청자에게 가는 문자·메일·CAPI는 아래가 모두 맞을 때만:
    //    DB 저장 성공(저장 실패 시 횟수 제한이 안 걸리는 구멍) + 횟수 확인 성공 + 그 번호 하루 상한 미만 + 사이트 하루 상한 미만
    const canContactApplicant = savedId !== null && limitCheckOk && !phoneDayExceeded && !globalDayExceeded
    if (!canContactApplicant) {
      console.warn('[notify] 신청자 문자·메일 생략:', { saved: savedId !== null, limitCheckOk, phoneDayExceeded, globalDayExceeded })
    }
    if (canContactApplicant) {
      await sendConsultationCallTimeSMS(name, phone, typeof record?.class_name === 'string' ? record.class_name : null).catch((err) =>
        console.error('[notify] 사전상담 안내 SMS 실패:', err instanceof Error ? err.message : String(err))
      )
    }

    // 1-c. 신청자 본인에게 접수 확인 이메일 (2026-07-23 대표 지시: 메일 발송 전부 연동)
    //      SMS와 동일 내용의 이메일판 — RESEND_API_KEY 없으면 내부에서 silent skip.
    //      캐스팅 문의는 이메일이 선택 항목이라 있을 때만.
    if (emailRaw && canContactApplicant) {
      await sendConsultationReceivedEmail(applicantSafeName(name) || '배우', emailRaw).catch((err) =>
        console.error('[notify] 접수확인 이메일 실패:', err instanceof Error ? err.message : String(err))
      )
    }

    // 2. Make webhook 발송 — await 로 변경 (2026-05-13)
    //   이전: fire-and-forget → Vercel serverless cold start 시점에 함수 종료가 빨라
    //   background fetch 가 발사되지 못함 (5/11 안현빈, 5/12 최문일 새벽 신청 누락 사고).
    //   이제 응답 전 webhook 완료 대기. 단 webhook 자체가 실패해도 Supabase 데이터는 보존됨.
    const webhookUrl = process.env.MAKE_WEBHOOK_URL
    if (webhookUrl && isWebhookUrlSafe(webhookUrl)) {
      // 선택 필드 trim + length cap → 오염된 입력이 Make 시나리오에 그대로 흘러들어가지 않도록
      const sanitizedPayload = {
        name,
        phone,
        email: emailRaw,
        class_name: typeof record?.class_name === 'string' ? record.class_name.trim().slice(0, 100) : null,
        source: typeof record?.source === 'string' ? record.source.trim().slice(0, 100) : null,
        inquiry_type: typeof record?.inquiry_type === 'string' ? record.inquiry_type.trim().slice(0, 100) : null,
        motivation: typeof record?.motivation === 'string' ? record.motivation.trim().slice(0, 2000) : null,
        /* 유입 표기 정규화 — ig/insta/meta 처럼 갈라지던 값을 한 이름으로 (lib/utm.ts) */
        utm_source: normalizeUtmSource(typeof record?.utm_source === 'string' ? record.utm_source.slice(0, 200) : null),
        utm_medium: normalizeUtmMedium(typeof record?.utm_medium === 'string' ? record.utm_medium.slice(0, 200) : null),
        utm_campaign: normalizeUtmLabel(typeof record?.utm_campaign === 'string' ? record.utm_campaign.slice(0, 200) : null),
        utm_content: normalizeUtmLabel(typeof record?.utm_content === 'string' ? record.utm_content.slice(0, 200) : null),
        utm_term: typeof record?.utm_term === 'string' ? record.utm_term.trim().slice(0, 200) : null,
        referrer: typeof record?.referrer === 'string' ? record.referrer.trim().slice(0, 500) : null,
        status: (['대기', '확인', '완료'] as const).includes(record?.status as '대기' | '확인' | '완료') ? record.status : '대기',
        ...(savedId ? { id: savedId } : {}),
      }
      try {
        await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(sanitizedPayload),
          // 10초 후 timeout (Make 처리 평균 5~8초)
          signal: AbortSignal.timeout(10000),
        })
      } catch (err) {
        console.error('[notify] Make webhook 실패:', err instanceof Error ? err.message : String(err))
      }
    }

    // 3. 관리자 SMS 발송 (실패해도 데이터는 이미 Supabase에 보존됨)
    const adminPhone = process.env.ADMIN_PHONE_NUMBER
    // 🔒 사이트 하루 상한을 막 넘은 순간 대표에게 경고 1통 — 이후 접수는 문자 없이 DB·노션에만 쌓인다
    if (adminPhone && globalJustExceeded) {
      await sendSMS(adminPhone, `[KD4 보안] 24시간 상담 접수가 ${DAILY_GLOBAL_SMS_LIMIT}건을 넘었습니다. 자동 공격일 수 있어 문자 발송을 멈췄습니다. 접수 내용은 노션·DB에 그대로 쌓입니다.`).catch((err) =>
        console.error('[notify] 상한 경고 SMS 실패:', err instanceof Error ? err.message : '알 수 없는 오류')
      )
    }
    if (adminPhone && record && !globalDayExceeded) {
      // 제어문자(개행 등) 제거 — SMS 포맷 파괴 방지
      const safeName = name.replace(/[\r\n\t]/g, ' ')
      const safePhone = phone.replace(/[\r\n\t]/g, '')
      const safeClass = typeof record.class_name === 'string'
        ? record.class_name.replace(/[\r\n\t]/g, ' ').slice(0, 50)
        : null
      // 캐스팅 문의는 꼬리표 + 배우 source 포함 (일반 상담과 구분)
      const safeSource = isCastingInquiry && typeof record?.source === 'string'
        ? record.source.replace(/[\r\n\t]/g, ' ').slice(0, 50)
        : null
      const tag = isCastingInquiry ? '[KD4 캐스팅문의]' : '[KD4 신규상담]'
      const detail = isCastingInquiry && safeSource
        ? ` / ${safeSource}`
        : safeClass ? ` / ${safeClass}` : ''
      const msg = `${tag} ${safeName} / ${safePhone}${detail}`
      await sendSMS(adminPhone, msg).catch((err) =>
        // PII 제거: String(err)은 에러 메시지에 전화번호 포함 가능 → err.message만 사용
        console.error('[notify] 관리자 SMS 실패:', err instanceof Error ? err.message : '알 수 없는 오류')
      )
      // 3-c. 상세 관리자 알림 SMS — [KD4 상담 접수]
      //      Make.com "KD4.club 상담 접수 자동화" 비활성화(2026-07-16) 후 코드 이관
      //      유입경로·희망클래스·마이즈너경험이 포함된 상세 내용 (일반 상담 전용)
      if (!isCastingInquiry) {
        const safeMotivation = typeof record.motivation === 'string'
          ? record.motivation.replace(/[\r\n\t]/g, ' / ').slice(0, 500)
          : null
        const detailedParts: string[] = [
          `[KD4 상담 접수] 이름: ${safeName}`,
          `연락처: ${safePhone}`,
          ...(safeClass ? [`관심클래스: ${safeClass}`] : []),
          ...(safeMotivation ? [`문의: ${safeMotivation}`] : []),
        ]
        await sendSMS(adminPhone, detailedParts.join('\n')).catch((err) =>
          console.error('[notify] 상담접수 상세 SMS 실패:', err instanceof Error ? err.message : '알 수 없는 오류')
        )
      }
    }

    // 3-b. 캐스팅 문의 → 해당 배우 본인에게도 직통 SMS (2026-06-12 대표 지시: 배우 전화번호 동기화)
    //      actors.phone 비어 있으면 자동 스킵. 관리자 SMS(위)는 항상 별도 발송 — 대표도 같이 인지.
    // 🔒 (2026-12-01 보안 점검) 배우 UUID는 공개라 번호만 바꿔 가며 같은 배우에게 문자를 퍼부을 수 있었음
    //    → 같은 배우에겐 24시간에 1통만 (이번 접수 포함 2건 이상이면 생략), 사이트 하루 상한·저장 성공도 함께 확인
    if (inquiredActorId && record && savedId !== null && limitCheckOk && !globalDayExceeded) {
      try {
        const [{ data: inquiredActor }, { count: actorDayCount, error: actorDayErr }] = await Promise.all([
          getSupabaseAdmin()
            .from('actors')
            .select('name, phone')
            .eq('id', inquiredActorId)
            .maybeSingle(),
          getSupabaseAdmin()
            .from('consultations')
            .select('id', { count: 'exact', head: true })
            .eq('raw_payload->>actor_id', inquiredActorId)
            .gte('created_at', dayAgo),
        ])
        const actorPhone = (inquiredActor?.phone ?? '').replace(/[^\d]/g, '')
        if (actorPhone.length >= 9 && !actorDayErr && (actorDayCount ?? 0) <= 1) {
          // 2026-08-12 대표 확정 고정 문안 — 문의자가 입력한 임의 문구(이름·전화·작품·역할)는 배우에게 직접 전달하지 않음.
          //   상세 내용은 관리자 SMS(위)로만 가고, 배우에겐 '문의 도착' 사실만 알림 (스팸·사칭 문구 전달 차단)
          const safeActorName = (inquiredActor?.name ?? '').replace(/[\r\n\t]/g, ' ').trim()
          const actorMsg = `안녕하세요, KD4 액팅 스튜디오 에이전트 비서입니다.\n${safeActorName}님께 캐스팅 문의가 들어왔습니다. 내용은 KD4에서 확인 후 연락드립니다.`
          await sendSMS(actorPhone, actorMsg).catch((err) =>
            console.error('[notify] 배우 직통 SMS 실패:', err instanceof Error ? err.message : '알 수 없는 오류')
          )
        }
      } catch (e) {
        console.error('[notify] 배우 직통 SMS용 배우 조회 실패:', e instanceof Error ? e.message : String(e))
      }
    }

    // 4. Meta CAPI (서버사이드 Lead 이벤트) — iOS14 ATT 추적 누락 회복
    //    🔒 신청자 연락 조건과 같은 조건일 때만 — 자동 공격 접수가 광고 학습을 오염시키지 않게 (2026-12-01)
    if (record && !isMetaInstant && canContactApplicant) {
      await sendMetaCAPI({ name, phone, email: emailRaw, event_id: typeof record?.event_id === 'string' ? record.event_id : null }).catch((err) =>
        console.error('[notify] Meta CAPI 실패:', err instanceof Error ? err.message : String(err))
      )
    }

    // 5. 노션 KD4 상담자 현황 DB 자동 row 생성 — 본문 미니멀 템플릿 주입
    //    NOTION_TOKEN 없으면 silent skip. 실패해도 응답에 영향 없음 (Supabase는 이미 보존).
    await sendNotionConsultation({
      name,
      phone,
      email: emailRaw,
      class_name: baseRecord.class_name,
      source: baseRecord.source,
      utm_source: utmFields.utm_source,
      utm_medium: utmFields.utm_medium,
      utm_campaign: utmFields.utm_campaign,
    }).catch((err) =>
      console.error('[notify] 노션 row 생성 실패:', err instanceof Error ? err.message : String(err))
    )

    // dbSaved: Supabase 저장 성공 여부 — 클라이언트에서 Lead와 DB 불일치 모니터링 가능
    return NextResponse.json({ ok: true, dbSaved: savedId !== null })
  } catch (err) {
    console.error('[notify] route 처리 실패:', err instanceof Error ? err.message : String(err))
    return NextResponse.json({ error: '요청 처리 실패' }, { status: 500 })
  }
}
