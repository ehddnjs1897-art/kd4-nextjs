import { getSupabaseAdmin } from '@/lib/supabase/admin'

const BUCKET = 'student-resources'
const HTML_OBJECT = 'activity_door_kd4.html'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const headers = { 'Cache-Control': 'private, no-store' }

  if (request.headers.get('host') !== 'kd4.club') {
    return new Response(null, { status: 404, headers })
  }

  try {
    const { data, error } = await getSupabaseAdmin().storage.from(BUCKET).download(HTML_OBJECT)
    if (error || !data) throw error ?? new Error('Guide file is empty')

    return new Response(data, {
      headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8' },
    })
  } catch (error) {
    console.error('[activity-door] Failed to read the guide', error)
    return new Response(null, { status: 503, headers })
  }
}
