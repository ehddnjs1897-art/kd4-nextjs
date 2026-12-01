/**
 * POST /api/storage/signed-upload — Supabase Storage 서명된 업로드 URL 발급
 *
 * 배경: lib/supabase/server.ts 가 세션 쿠키를 httpOnly:true 로 설정(XSS 방어)하기 때문에
 *       브라우저 JS(createBrowserClient)는 세션을 읽지 못한다.
 *       → 클라이언트 직접 storage.upload()는 비로그인(anon) 취급되어 RLS에 막힌다.
 *       영상(R2)이 서버 presigned URL로 우회하듯, 사진/문서도 서버가 서명 URL을 발급한다.
 *
 * 흐름:
 *   1) 서버(쿠키 읽기 가능)에서 로그인 검증
 *   2) supabaseAdmin(service_role)로 createSignedUploadUrl 발급 — RLS 우회
 *   3) 클라이언트는 uploadToSignedUrl(path, token, file)로 직접 업로드 (세션 불필요)
 *
 * 경로 네임스페이스는 항상 `intake/{user.id}/...` — 다운스트림 검증
 *   (api/profile/intake, api/actors/[id])과 일치 + IDOR 방어.
 */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

// 버킷별 허용 용량 (UI/클라이언트 사전체크와 동일 기준; 실제 강제는 버킷 file_size_limit)
const BUCKET_LIMITS: Record<string, number> = {
  'actor-photos': 15 * 1024 * 1024, // 15MB
  'actor-docs': 20 * 1024 * 1024, //  20MB (PPT/PDF)
}

const PHOTO_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif', 'gif', 'avif'])
const DOC_EXTS = new Set(['pptx', 'pdf'])
const UPLOAD_LIMIT_PER_HOUR = 80 // 12/02 실측: 한 시간에 33장 올린 멤버가 있어 30→80 (누적 300개·300MB 한도는 그대로)
const UPLOAD_LIMIT_TOTAL_FILES = 300
const UPLOAD_LIMIT_TOTAL_BYTES = 300 * 1024 * 1024

export async function POST(request: NextRequest) {
  // ── 로그인 검증 (서버 클라이언트는 httpOnly 쿠키를 읽을 수 있음) ──
  const supabase = await createClient()
  const {
    data: { user },
    error: authErr,
  } = await supabase.auth.getUser()
  if (authErr || !user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 })
  }

  // ── 입력 파싱 ──
  let body: { bucket?: string; ext?: string; size?: number }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: '잘못된 요청입니다.' }, { status: 400 })
  }

  const bucket = body.bucket
  if (!bucket || !(bucket in BUCKET_LIMITS)) {
    return NextResponse.json({ error: '허용되지 않은 버킷입니다.' }, { status: 400 })
  }

  if (typeof body.size === 'number' && body.size > BUCKET_LIMITS[bucket]) {
    const mb = Math.round(BUCKET_LIMITS[bucket] / 1024 / 1024)
    return NextResponse.json({ error: `파일이 너무 큽니다. (최대 ${mb}MB)` }, { status: 400 })
  }

  // 확장자 새니타이즈 — 영숫자 1~5자만 (경로 인젝션 방어)
  const rawExt = (body.ext || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'bin'
  // 🔒 버킷별 허용 확장자만 (2026-12-01 보안 점검 — .html 등 아무 파일이나 공개 버킷에 올리던 구멍)
  //    사진: 이름에 확장자가 없거나 낯선 경우도 있어 거절 대신 jpg로 저장 / 문서: 화면에서도 pptx·pdf만 받으므로 그 외 거절
  let ext = rawExt
  if (bucket === 'actor-photos' && !PHOTO_EXTS.has(rawExt)) ext = 'jpg'
  if (bucket === 'actor-docs' && !DOC_EXTS.has(rawExt)) {
    return NextResponse.json({ error: '.pptx 또는 .pdf 파일만 올릴 수 있어요.' }, { status: 400 })
  }

  // 🔒 계정당 업로드 한도 (2026-12-01 보안 점검 — 계정 하나로 무료 저장공간 1GB를 채워 사이트 업로드를 마비시키던 구멍)
  //    한 시간 80개·누적 300개·누적 300MB. 실측(12/02) 최대: 한 시간 33장·한 사람 51MB.
  //    운영 계정(관리자·편집자·크루)은 여러 배우 자료를 대신 올리므로 한도 제외.
  const { data: uploaderProfile } = await supabaseAdmin
    .from('profiles').select('role').eq('id', user.id).maybeSingle()
  const isStaffUploader = ['admin', 'editor', 'crew'].includes(uploaderProfile?.role ?? '')
  const { data: existing, error: listErr } = isStaffUploader
    ? { data: [], error: null }
    : await supabaseAdmin.storage
        .from(bucket)
        .list(`intake/${user.id}`, { limit: 1000 })
  if (listErr) {
    console.error('[signed-upload] 기존 파일 조회 실패:', listErr.message)
    return NextResponse.json({ error: '잠시 후 다시 시도해주세요.' }, { status: 503 })
  }
  const files = existing ?? []
  const hourAgo = Date.now() - 60 * 60 * 1000
  const recentCount = files.filter((f) => f.created_at && Date.parse(f.created_at) > hourAgo).length
  const totalBytes = files.reduce((sum, f) => sum + (Number((f.metadata as { size?: number } | null)?.size) || 0), 0)
  if (recentCount >= UPLOAD_LIMIT_PER_HOUR || files.length >= UPLOAD_LIMIT_TOTAL_FILES || totalBytes >= UPLOAD_LIMIT_TOTAL_BYTES) {
    console.warn('[signed-upload] 계정 업로드 한도 초과:', { user: user.id.slice(0, 8), bucket, recentCount, files: files.length, totalBytes })
    return NextResponse.json({ error: '업로드가 너무 많습니다. 잠시 후 다시 시도하시거나 KD4로 문의해주세요.' }, { status: 429 })
  }

  // 경로: 항상 intake/{user.id}/ — 서버가 세션 user.id로 결정 (클라이언트 위조 불가)
  const rand = crypto.randomUUID().slice(0, 8)
  const path = `intake/${user.id}/${Date.now()}-${rand}.${ext}`

  // ── 서명 URL 발급 (service_role → RLS 우회) ──
  const { data, error } = await supabaseAdmin.storage.from(bucket).createSignedUploadUrl(path)
  if (error || !data) {
    console.error('[signed-upload] createSignedUploadUrl 오류:', error?.message)
    return NextResponse.json({ error: '업로드 URL 발급에 실패했습니다.' }, { status: 500 })
  }

  return NextResponse.json({ path: data.path, token: data.token }, { status: 200 })
}
