import type { ReactNode } from 'react'
import type { ClassItem } from '@/lib/classes'

export type SpecRow = { label: string; value: string; note?: string }

/** 결제 수단 — 모든 클래스 공통 (2026-12-01 대표 «결제는 전체다 · 카드결제, 네이버페이, 토스페이, 카카오페이 가능으로» + «계좌이체도 다 넣어야지») */
export const PAYMENT_METHODS = '카드결제·계좌이체·네이버페이·토스페이·카카오페이'

type SpecOptions = {
  /** 「일정」 칸 — 요일·시간이 정해진 반만 넘긴다(예: '매주 화요일 12:00–16:00'). 없으면 classes.ts schedule */
  schedule?: string
  /** 「코스」 칸 — classes.ts에 course가 없을 때만 (예: 1달 완성 = '1개월') */
  course?: string
  /** 「지도」 칸 — 기본은 classes.ts instructor. null이면 칸을 빼고 extra로 대신 적는다(베이직 낮반·저녁반) */
  coach?: string | null
  /** 「시간」 칸 아래 작은 글씨 */
  durationNote?: string
  /** 표준 칸 뒤에 붙는 페이지 고유 칸(신청 자격·촬영 형식·반별 시간 등) */
  extra?: SpecRow[]
}

/** 월 N회 클래스만 «월 수강료» — 1달 완성(상시)은 1회 비용이다. lib/seo-schemas.ts buildCourseFromClass와 같은 기준 */
export const isMonthlyPrice = (cls: ClassItem) => /^월\s*\d+\s*회/.test(cls.schedule)
/** 「3시간」 → 「회당 3시간」 (숫자로 시작하지 않는 값은 그대로) */
export const durationText = (duration: string) => (/^\d/.test(duration) ? `회당 ${duration}` : duration)
/** 「2개월」 → 「2개월 코스」 */
export const courseText = (course: string) => (course.endsWith('코스') ? course : `${course} 코스`)

/**
 * 클래스 상세 정보 표의 칸 — 6개 클래스 페이지 공통 규격 (2026-12-01 대표 «규격 통일»)
 * 순서: 일정 → 시간 → 정원 → 코스 → 수강료 → 지도 → 페이지 고유 칸 → 결제
 * 형식: 시간 = 「회당 N시간」, 코스 = 「N개월 코스」, 시각 = 「12:00–16:00」(가운데 줄표), 수강료 = 「₩000,000」
 * 렌더할 때 계산한다 — price·priceChangeNote는 2027-01-01에 바뀌는 getter라 모듈 상수로 두면 옛 값이 남는다.
 */
export function classSpecRows(cls: ClassItem, o: SpecOptions = {}): SpecRow[] {
  const rows: SpecRow[] = [{ label: '일정', value: o.schedule ?? cls.schedule }]
  if (/^\d/.test(cls.duration)) rows.push({ label: '시간', value: durationText(cls.duration), note: o.durationNote })
  rows.push({ label: '정원', value: cls.capacity })
  const course = o.course ?? cls.course
  if (course) rows.push({ label: '코스', value: courseText(course) })
  rows.push({ label: isMonthlyPrice(cls) ? '월 수강료' : '클래스 비용', value: `₩${cls.price}` })
  const coach = o.coach === undefined ? cls.instructor : o.coach
  if (coach) rows.push({ label: '지도', value: coach })
  return [...rows, ...(o.extra ?? []), { label: '결제', value: PAYMENT_METHODS }]
}

/** 남색 테두리 클래스 정보 카드 — 이름 → (불릿) → 정보 칸 → 2027 수강료 예고 */
export default function ClassSpecCard({
  cls,
  options,
  cardBg = 'var(--bg)',
  children,
}: {
  cls: ClassItem
  options?: SpecOptions
  /** 섹션 배경과 같은 색이면 카드가 묻히므로 반대 톤을 넘긴다 */
  cardBg?: string
  /** 이름 아래·정보 칸 위에 들어갈 내용(출연영상 계열의 불릿 목록) */
  children?: ReactNode
}) {
  const rows = classSpecRows(cls, options)
  return (
    <div style={{ maxWidth: '640px', margin: '0 auto', background: cardBg, border: '1.5px solid var(--navy)', borderRadius: '12px', padding: '24px' }}>
      <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', fontWeight: 700, marginBottom: '4px' }}>{cls.nameKo}</p>
      <p lang="en" style={{ fontSize: '0.78rem', color: 'var(--gray)', letterSpacing: '0.08em', marginBottom: '20px' }}>{cls.nameEn}</p>
      {children}
      <dl style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', paddingTop: '16px', borderTop: '1px solid var(--border)', margin: 0 }}>
        {rows.map((r) => (
          <div key={r.label}>
            <dt style={{ fontSize: '0.75rem', color: 'var(--gray)' }}>{r.label}</dt>
            <dd style={{ margin: 0, fontSize: '0.92rem', color: '#111', fontWeight: 600, wordBreak: 'keep-all' }}>
              {r.value}
              {r.note && <span style={{ display: 'block', marginTop: '2px', fontSize: '0.75rem', color: 'var(--gray)', fontWeight: 400 }}>{r.note}</span>}
            </dd>
          </div>
        ))}
      </dl>
      {cls.priceChangeNote && (
        <p style={{ fontSize: '0.8rem', color: 'var(--navy)', fontWeight: 600, marginTop: '12px', lineHeight: 1.5, wordBreak: 'keep-all' }}>{cls.priceChangeNote}</p>
      )}
    </div>
  )
}
