/**
 * KD4 핵심 지표 — 메인 페이지 노출용
 *
 * 사용자(권동원) 확정 숫자 (2026-05-08).
 * 숫자 변경 시: 이 파일만 수정. 메인 페이지는 자동 반영.
 *
 * 향후 — 배우 DB는 Supabase actors 테이블에서 자동 카운트 가능
 * (현재 메인은 client component라 API route 통한 동적 갱신 필요. TODO)
 */

export interface StatItem {
  /** 숫자 (예: "400+") */
  value: string
  /** 라벨 (예: "누적 코칭 배우") */
  label: string
}

/** 메인 페이지 stats 섹션 데이터 */
export const KD4_STATS: StatItem[] = [
  { value: '400+', label: '누적 코칭 배우' },
  { value: '100+', label: '출연영상 제작' },
  // 대표 확정 (2026-08-19): 수료 인원 150명 이상 — /join 히어로 '150명 현직 배우 수료'와 통일 (구 90+ 멤버 표기 폐기)
  { value: '150+', label: '현직 배우 수료' },
  // 사이트 전체 통일 표기: "누적 캐스팅 연계 100건+" (2026-12-07 대표 확정 «더 높은 값으로 통일», 구 최근 캐스팅 80건)
  { value: '100건+', label: '누적 캐스팅 연계' },
]
