/**
 * 매달 수업 신청 페이지(/apply) 설정 — 구글폼 대체 (2026-12-02)
 *
 * 매달 이 파일 한 곳만 고친다:
 *   1) YEAR_MONTH · TITLE · DEADLINE_LABEL
 *   2) NOTICES (이번 달 공지 몇 줄)
 *   3) CLASS_OPTIONS (이번 달 신청 받는 클래스)
 *
 * 신청은 Supabase `enrollments` 테이블에 클래스 1개당 1행으로 저장된다
 * (user_id 없음 · 결제대기). 관리자 화면 /admin/enrollments 에서 확인.
 * 금액(amount)은 할인 규정이 사람마다 달라 0으로 저장 — 대표가 결제 확인 때 정한다.
 */

/** 신청 받는 달 (YYYY-MM) — enrollments.year_month 로 저장 */
export const APPLY_YEAR_MONTH = '2027-01'

/** 페이지 제목 */
export const APPLY_TITLE = '1월 수업 신청'

/** 마감 안내 — 정해지면 '12월 ○일(○) 자정' 형식으로. null 이면 표시 안 함 */
export const APPLY_DEADLINE_LABEL: string | null = null

/** 신청을 받는 중인지 — false 면 폼 대신 마감 안내만 보인다 */
export const APPLY_OPEN = true

/** 이번 달 공지 (짧게, 한 줄씩) */
export const APPLY_NOTICES: string[] = [
  '마이즈너 정규 6기 특별 클래스 (이인영 액팅코치) · 12/28(월) 개강',
  '리더클래스 시즌4 · 테스트 8주',
  '마이즈너 액팅코치 육성 과정 신설',
  '출연영상 1달 클래스 3만 원 할인 (동시수강·1년 이상 멤버, 중복 할인 불가)',
]

export type ApplyTrack = 'new' | 'member'

export interface ApplyClassOption {
  /** enrollments.class_name 으로 저장되는 이름 */
  name: string
  /** 이름 아래 작은 설명 */
  note?: string
  /** 어느 구분에서 보일지 */
  tracks: ApplyTrack[]
}

export const CLASS_OPTIONS: ApplyClassOption[] = [
  { name: '베이직 클래스', note: '연기 입문 · 토 12:00~15:00 / 15:00~18:00', tracks: ['new', 'member'] },
  { name: '마이즈너 테크닉 정규 6기 · 특별 클래스', note: '이인영 액팅코치 · 12/28(월) 개강 · 월 18:00~21:00', tracks: ['new', 'member'] },
  { name: '출연영상 클래스', tracks: ['new', 'member'] },
  { name: '출연영상 심화 클래스', note: '출연영상 1회 이상 수료자', tracks: ['new', 'member'] },
  { name: '출연영상 1달 완성 클래스', note: '출연영상 1회 이상 수료자', tracks: ['member'] },
  { name: '액터스 리더 클래스 시즌4', note: '테스트 8주 · 이인영 코치 워크숍', tracks: ['member'] },
  { name: '오디션 테크닉 클래스', tracks: ['member'] },
  { name: '개인 레슨', note: '1:1', tracks: ['member'] },
  { name: '마이즈너 테크닉 액팅코치 육성 과정', note: '신설 · 오직 1기수', tracks: ['new', 'member'] },
]

/** 기존 멤버 — 지금 수업 그대로 다음 달도 이어갈 때 */
export const KEEP_GOING = '수업 유지 (지금 클래스 그대로)'

/** 신규 — 수업 대신 상담만 원할 때 */
export const CONSULT_OPTIONS = ['방문 상담', '전화 상담']

/** 지금 듣고 있는 클래스 (기존 멤버) */
export const CURRENT_CLASS_OPTIONS = [
  '베이직 클래스',
  '마이즈너 테크닉 정규 클래스',
  '출연영상 클래스',
  '출연영상 심화 클래스',
  '출연영상 1달 완성 클래스',
  '오디션 테크닉 클래스',
  '액터스 리더 클래스',
  '개인 레슨',
  '레피티션 스터디',
]

export const ACTIVITY_OPTIONS = ['연기 입문자 (연기 경험 없음)', '연기학원 다니는 중', '연영과 졸업', '배우로 활동 중']
export const MEISNER_OPTIONS = ['6개월 이상 훈련했음', '접해본 적 있음', '아예 없음']

/** 희망 시간대 — 낮 = 12:00 시작, 저녁 = 18:00 시작 (베이직은 토 12:00 / 15:00) */
export const TIME_OPTIONS = [
  { value: '낮 타임', note: '12:00 시작 · 베이직은 토 12:00~15:00' },
  { value: '저녁 타임', note: '18:00 시작 · 베이직은 토 15:00~18:00' },
  { value: '둘 다 상관없음', note: '' },
]

export const EXTRA_SERVICE_OPTIONS = ['프로필·출연영상 수정 서비스 (출연영상 5만 · 프로필 3만)', '레피티션 스터디']
export const OTHER_SERVICE_OPTIONS = ['1:1 개인 상담 (무료)', ...EXTRA_SERVICE_OPTIONS]

export const SOURCE_OPTIONS = ['인스타그램', '네이버 블로그', '액터길드', '필름메이커스', 'OTR', '네이버·구글 검색', 'AI 추천', '지인소개']

/** 결제 안내 (구글폼과 동일) */
export const PAYMENT_INFO = {
  bank: '하나은행 274-910338-13807',
  holder: '권동원(유익액터스)',
  note: '계좌이체 또는 카드결제(수업 당일 스튜디오) · 매월 10일까지',
}
