/**
 * 매달 수업 신청 페이지(/apply) 설정 — 구글폼 대체 (2026-12-02)
 *
 * 매달 이 파일 한 곳만 고친다:
 *   1) YEAR_MONTH · TITLE · DEADLINE_LABEL
 *   2) APPLY_NEWS (이번 달 소식 카드 · 팝업 내용)
 *   3) CLASS_OPTIONS (이번 달 신청 받는 클래스)
 *
 * 신청은 Supabase `enrollments` 테이블에 클래스 1개당 1행으로 저장된다
 * (user_id 없음 · 결제대기). 관리자 화면 /admin/enrollments 에서 확인.
 * 금액(amount)은 할인 규정이 사람마다 달라 0으로 저장 — 대표가 결제 확인 때 정한다.
 */

/** 신청 받는 달 (YYYY-MM) — enrollments.year_month 로 저장 */
export const APPLY_YEAR_MONTH = '2026-12'

/** 페이지 제목 */
export const APPLY_TITLE = '12월 수업 신청'

/** 마감 안내 — 정해지면 '12월 ○일(○) 자정' 형식으로. null 이면 표시 안 함 */
export const APPLY_DEADLINE_LABEL: string | null = '12월 10일(목) 자정' // 2026-12-06 대표 «10일까지로 전체 다 바꿔»

/** 신청을 받는 중인지 — false 면 폼 대신 마감 안내만 보인다 */
export const APPLY_OPEN = true

/** 개편·수강료 자세한 안내 (노션 공개 페이지) — 없으면 null */
export const APPLY_DETAIL_URL: string | null = 'https://puzzle-pick-ffc.notion.site/42971cf4488e81089091e6084cbbcf71'

/**
 * 이번 달 소식 — 카드 한 장씩, 누르면 자세한 내용이 팝업으로 뜬다.
 * 카드 위에는 사진 대신 큰 글자(badge). 금액은 적지 않는다(노션 안내 페이지가 기준).
 */

/**
 * 이 페이지에 써도 되는 사진 — 이 목록에 있는 것만 화면에 나온다.
 * 대표 12/2: «사진 이상한 거, 적절하지 않은 거 올리지 마»
 *  → 뒷모습·말하다 찍힌 얼굴·초점 나간 사람·외부 단체사진·어수선한 방 사진은 넣지 않는다.
 */
export const APPLY_OK_PHOTOS: string[] = ['/class-photos/reel-1120.jpg', '/apply/coach-headshot.webp']

/** 첫 화면 사진 한 장 */
export const APPLY_HERO_PHOTO = { src: '/class-photos/reel-1120.jpg', alt: 'KD4 출연영상 클래스 촬영 현장' }
export interface ApplyNews {
  key: string
  title: string
  short: string
  /** 카드 위 큰 글자 */
  badge: string
  /** 팝업 본문 — 한 줄씩 */
  lines: string[]
  /** 팝업 맨 위 한눈에 표 — [이름, 값] (수업·시간·정원) */
  facts?: [string, string][]
  /** 팝업 안 흐름 그림 (화살표로 이어짐) */
  flow?: string[]
  /** 팝업 안 코치 소개 */
  coach?: ApplyCoach
  /** 코치가 둘일 때 두 번째 (리더 시즌4 = 8주 뒤 대표 직강) */
  coach2?: ApplyCoach
  /** 팝업 안 협업 감독 소개 */
  directors?: ApplyCoach[]
}

export interface ApplyCoach { name: string; role: string; photo?: string; career: string[] }

const COACH_LEE = {
  name: '이인영 헤드코치',
  role: '영국 마이즈너 테크닉 헤드코치',
  photo: '/apply/coach-headshot.webp',
  career: [
    '영국 The Royal Central School of Speech and Drama 배우 트레이닝·코칭 석사(MFA)',
    '영국 East 15 Acting School 및 The Royal Central School of Speech and Drama 액팅 코치',
    '런던 The ActorTects 설립 · 2017년부터 영국과 한국에서 액팅 코치로 활동',
    '더블케이 연극학교, 세종대, 동국대, 경희대 워크숍·특강 진행',
  ],
}


// 2026-12-06 대표 «대표 직강이면 대표 코치 소개 넣어야 하고 상세에 전체 코치 소개 있어야지»
// 이력은 lib/classes.ts 강사 프로필(DIRECTOR·SEBIN·HYUNJAE)과 캐스팅 카드에 이미 실린 내용만. 사진은 APPLY_OK_PHOTOS 규칙대로 싣지 않는다.
const COACH_KWON: ApplyCoach = {
  name: '권동원 대표',
  role: '대표 직강 · 액팅 코치 · 현역 배우',
  career: [
    'Disney+ 무빙2 (2026) · Netflix 중증외상센터 (2025)',
    'LA Meisner Workshop 수료 · 한국 마이즈너 테크닉 아카데미 수료',
    '유익액터스 대표 · 영화 경계선 제작·주연',
    'K-웹드라마 어워드 연기상 수상 · LG 크리에이터 특별상',
    '프로 배우 400명+ 액팅 코칭',
  ],
}
const COACH_SEBIN: ApplyCoach = {
  name: '주세빈 액팅 코치',
  role: 'KD4 액팅 코치 · 오디션 테크닉',
  career: [
    'TV조선 "닥터신" 주연 · JTBC "디 엠파이어: 법의제국" 주연',
    'tvN "여신강림" · OCN "미스터 기간제"',
    '동국대학교 연극영화과 졸업 · 동국대학교 MFA 재학중',
  ],
}
const COACH_HYUNJAE: ApplyCoach = {
  name: '이현재 액팅 코치',
  role: 'KD4 액팅 코치',
  career: [
    '중국 iQIYI(아이치이) 영화부문 신인상 — 한국인 최초 수상',
    'NETFLIX "드라마월드2" · tvN "닥치고 꽃미남 밴드" 주연',
    '청주대학교 예술대학원 연극영화학과 박사수료',
  ],
}
const COACH_WOOJIN: ApplyCoach = {
  name: '박우진 액팅 코치',
  role: '베이직 낮반 · 토 12:00~15:00',
  career: ['KBS "욕망의 덫" · MBC "가족관계증명서" · ENA "존버 닥터" 출연'],
}
const COACH_SUMIN: ApplyCoach = {
  name: '홍수민 액팅 코치',
  role: '베이직 저녁반 · 토 15:00~18:00',
  career: [],
}
// 2026-12-06 대표: 출연영상·1달 클래스에 협업 감독 약력 — 노션 «2027 KD4 클래스 개편 안내»에 실린 내용 그대로
export const APPLY_REEL_DIRECTORS: ApplyCoach[] = [
  { name: '박우건 감독', role: '출연영상 협업 감독', career: ['2020 미쟝센 단편영화제 「4만번의 구타」 부문 최우수작품상'] },
  { name: '이상현 감독', role: '출연영상 협업 감독 · 필름도모 운영', career: [
    '단편 「쉿」(2011) 대단한단편영화제 대단한배우상',
    '단편 「첩첩산중」(2016) 인디포럼 · 아시아나국제단편영화제 · 미쟝센단편영화제',
  ] },
]
/** ⓘ 자세히 아래에 붙는 협업 감독 소개 — lib/classes.ts 의 nameKo 기준 */
export const APPLY_CLASS_DIRECTORS: Record<string, ApplyCoach[]> = {
  '출연영상 클래스': APPLY_REEL_DIRECTORS,
}
/** ⓘ 자세히(클래스 소개 팝업) 아래에 붙는 코치 소개 — lib/classes.ts 의 nameKo 기준 */
export const APPLY_CLASS_COACHES: Record<string, ApplyCoach[]> = {
  '베이직 클래스': [COACH_WOOJIN, COACH_SUMIN],
  '출연영상 클래스': [COACH_KWON],
  '오디션 테크닉 클래스': [COACH_SEBIN],
  '개인 레슨': [COACH_SEBIN, COACH_HYUNJAE],
}

export const APPLY_NEWS: ApplyNews[] = [
  {
    key: 'meisner6',
    title: '마이즈너 정규 6기',
    short: '특별 클래스 · 12/28(월) 개강',
    badge: '6기',
    facts: [['수업', '매주 월요일'], ['시간', '18:00~21:00'], ['정원', '8명']],
    lines: [
      '영국에서 마이즈너 테크닉 헤드코치로 활동하는 이인영 헤드코치가 직접 진행하는 특별 클래스예요.',
      '12월 28일(월) 개강 · 3개월 · 12회 과정',
      '3월 29일 종강 (2/8 · 3/1 휴강)',
      '수강료는 4회 기준 39만 원씩 3회 납부예요. (총 117만 원)',
      '기수제 원팀 수업이라 중간 드랍은 어려워요.',
      '수업 녹음 · 녹화와 수업 내용의 외부 공유는 할 수 없어요.',
    ],
    coach: COACH_LEE,
  },
  {
    key: 'leader4',
    title: '리더 클래스 시즌4',
    short: '8주 평가 테스트 · 최종 10명 선정',
    badge: '시즌4',
    facts: [['수업', '매주 화요일'], ['시간', '18:00~21:00'], ['정원', '10명']],
    // 2026-12-06 대표: 8주 평가 테스트(뷰포인트·미하일 체홉·마이즈너 심화 워크숍 → 씬 워크) → 최종 합격자 10명 → 그다음 수업부터 대표 직강
    lines: [
      '5개월 과정 · 1월 시작',
      // 2026-12-03~05 메일: 이인영 코치가 리더클래스 8회(회당 3시간) 진행 확정 · 녹음·녹화·외부 공유 금지는 모집 때 함께 안내
      '처음 8주는 이인영 헤드코치가 진행하는 평가 테스트 기간이에요. 뷰포인트 · 미하일 체홉 · 마이즈너 테크닉 심화 워크숍을 한 뒤 씬 워크로 이어져요.',
      '8주 테스트가 끝나면 최종 합격자 10명을 선정해요.',
      '그다음 수업부터는 권동원 대표가 직접 진행해요.',
      '월 수강료 25만 원',
      '캐스팅 디렉터 · 조감독 비공식 오디션 기회가 있어요.',
      '이인영 헤드코치 수업은 녹음 · 녹화와 수업 내용의 외부 공유를 할 수 없어요.',
    ],
    flow: ['심화 워크숍', '씬 워크', '최종 10명 선정', '대표 직강'],
    coach: COACH_LEE,
    coach2: COACH_KWON,
  },
  {
    key: 'coach',
    title: '마이즈너 테크닉 액팅코치 육성 과정',
    short: '신설 · 오직 1기수',
    badge: '신설',
    // 2026-12-06 대표: 이름 = «액팅코치 육성 과정» · 일정은 12월 중 확정 일자 안내 · 수요일 낮 수업
    facts: [['수업', '수요일 낮'], ['일정', '12월 중 안내'], ['기간', '12주'], ['수강료', '월 45만 원 × 3개월']],
    lines: [
      '영국 The Royal Central School of Speech and Drama의 액팅코치 커리큘럼을 그대로 가져왔어요. 이인영 헤드코치가 진행해요.',
      '수요일 낮 수업 · 일정은 12월 중 확정 일자를 안내해 드려요.',
      '12주 · 총 36시간 (주 1회 3시간)',
      '이수하면 KD4 마이즈너 테크닉 정규·베이직 클래스 강사로 계약하고 수업을 배정해 드려요.',
      '수업 녹음 · 녹화와 수업 내용의 외부 공유는 할 수 없어요.',
    ],
    flow: ['12주 코치 과정', '수료', 'KD4 파트너 강사'],
    coach: COACH_LEE,
  },
  {
    key: 'reel1m',
    title: '출연영상 1달 완성 클래스',
    short: '고퀄리티 영상 제작 · 3만 원 할인 3가지',
    facts: [['수업', '상시'], ['방식', '영상만 제작'], ['정원', '팀 매칭']],
    badge: '1달',
    lines: [
      // 2026-12-06 대표: 할인·확대를 명확히 + «파트너 사전 매칭 2인 신청 시 각 3만 원 할인» 추가
      '수업 없이 한 달 동안 출연영상만 만드는 클래스예요. 고퀄리티 영상 제작으로 확대했어요.',
      '할인 ① 다른 수업과 동시에 수강하면 3만 원 할인',
      '할인 ② 수강 기간을 합쳐 1년 이상인 멤버는 3만 원 할인',
      '할인 ③ 파트너를 미리 정해 2인이 함께 신청하면 각 3만 원 할인',
      '할인은 중복으로 받을 수 있어요. (합계 최대 5만 원)',
    ],
    directors: APPLY_REEL_DIRECTORS,
  },
]

export type ApplyTrack = 'new' | 'member'

/** 클래스 목록의 묶음 — 위에서부터 이 순서로 보인다 */
export const CLASS_GROUPS = [
  { key: 'hobby', label: '취미 클래스', hint: '연기가 처음이어도 괜찮아요' },
  { key: 'meisner', label: '마이즈너 테크닉', hint: '기수제 · 정해진 기간 동안' },
  { key: 'reel', label: '영상 포트폴리오', hint: '촬영한 결과물이 남아요' },
  { key: 'audition', label: '오디션', hint: '' },
] as const
export type ApplyClassGroup = (typeof CLASS_GROUPS)[number]['key']
export type ApplyClassIcon = 'sprout' | 'pair' | 'camera' | 'calendar' | 'flag' | 'clapper' | 'person' | 'cap'

/** «지금 활동 상태» 답에 따라 «추천» 표시를 붙일 클래스 */
export const APPLY_RECOMMEND: Record<string, string> = {
  '연기 입문자 (연기 경험 없음)': '베이직 클래스 (낮)',
}

export interface ApplyClassOption {
  /** enrollments.class_name 으로 저장되는 이름 */
  name: string
  /** 화면에 보이는 이름 — 없으면 name 그대로 (저장되는 이름은 바뀌지 않는다) */
  label?: string
  /** 이름 옆 작은 꼬리표 — 기간·시작 시기 */
  tag?: string
  /** 이름 아래 작은 설명 */
  note?: string
  /** 어느 구분에서 보일지 */
  tracks: ApplyTrack[]
  /** 목록 왼쪽 작은 글자 타일 (신청 완료 화면 등에서 씀) */
  tile?: string
  /** 목록에서 어느 묶음 아래에 보일지 — CLASS_GROUPS 의 key */
  group: ApplyClassGroup
  /** 목록 왼쪽 그림 */
  icon: ApplyClassIcon
  /** ⓘ 자세히 — lib/classes.ts 의 nameKo */
  detailClass?: string
  /** ⓘ 자세히 — APPLY_NEWS 의 key */
  detailNews?: string
}

export const CLASS_OPTIONS: ApplyClassOption[] = [
  // 2026-12-06 대표: 묶음 = 취미 클래스 / 마이즈너 테크닉(정규 6기 3개월 · 액팅코치 양성 과정 3개월 · 리더 시즌4 5개월 1월 시작) — 기간을 꼬리표로
  // 2026-12-06 대표: 처음 신청하는 사람이 세부적으로 고르게 — 베이직 낮(토 12~15)·저녁(토 15~18) / 마이즈너 6기·7기 / 출연영상 27기. 2026-12-07 대표: 7기 = 대표 직강·4개월·1월 중순·수 또는 목 저녁 / 27기 = 1월 초중순·금요일 낮. 정확한 날짜는 확정 뒤 채운다.
  { name: '베이직 클래스 (낮)', label: '베이직 클래스 · 낮반', group: 'hobby', icon: 'sprout', note: '박우진 액팅 코치\n토 12:00~15:00', tracks: ['new', 'member'], tile: '입문', detailClass: '베이직 클래스' },
  { name: '베이직 클래스 (저녁)', label: '베이직 클래스 · 저녁반', group: 'hobby', icon: 'sprout', note: '홍수민 액팅 코치\n토 15:00~18:00', tracks: ['new', 'member'], tile: '입문', detailClass: '베이직 클래스' },
  { name: '마이즈너 테크닉 정규 6기 · 특별 클래스', label: '마이즈너 정규 6기 · 특별 클래스', tag: '3개월', group: 'meisner', icon: 'pair', note: '이인영 헤드코치 · 12/28(월) 개강\n월 18:00~21:00', tracks: ['new', 'member'], tile: '6기', detailNews: 'meisner6' },
  { name: '마이즈너 테크닉 정규 7기', label: '마이즈너 정규 7기', tag: '4개월', group: 'meisner', icon: 'pair', note: '권동원 대표 직강 · 1월 중순 개강\n수요일 또는 목요일 저녁 · 확정되면 먼저 안내', tracks: ['new', 'member'], tile: '7기' },
  { name: '마이즈너 테크닉 액팅 코치 과정', label: '마이즈너 테크닉 액팅코치 육성 과정', tag: '3개월', group: 'meisner', icon: 'cap', note: '이인영 헤드코치 · 수요일 낮 수업\n일정은 12월 중 확정 일자 안내 · 신설 · 오직 1기수', tracks: ['member'], tile: '신설', detailNews: 'coach' },
  { name: '액터스 리더 클래스 시즌4', label: '리더 클래스 시즌4', tag: '5개월 · 1월 시작', group: 'meisner', icon: 'flag', note: '이인영 헤드코치 8주 평가 테스트\n화 18:00~21:00', tracks: ['member'], tile: '시즌4', detailNews: 'leader4' },
  { name: '출연영상 클래스', label: '출연영상 클래스 27기', tag: '강화', group: 'reel', icon: 'camera', note: '권동원 대표 직강 · 1월 초중순 개강 · 금요일 낮\n박우건 · 이상현 감독 협업으로 강화', tracks: ['new', 'member'], tile: '영상', detailClass: '출연영상 클래스' },
  // 2026-12-02 대표 «출연영상 심화는 일단 다 없애놔» — 잠깐 숨김. 다시 열 때 주석만 풀면 된다.
  // { name: '출연영상 심화 클래스', group: 'reel', icon: 'camera', note: '출연영상 1회 이상 수료자', tracks: ['new', 'member'], tile: '심화', detailClass: '출연영상 심화 클래스' },
  { name: '출연영상 1달 완성 클래스', tag: '상시 신청', group: 'reel', icon: 'calendar', note: '수업 없이 영상만 · 한 달 완성\n파트너와 2인 신청하면 각 3만 원 할인', tracks: ['new', 'member'], tile: '1달', detailNews: 'reel1m' },
  { name: '오디션 테크닉 클래스', group: 'audition', icon: 'clapper', note: '주세빈 액팅 코치\n오디션 독백 만들기 · 독백 영상 촬영 제공', tracks: ['new', 'member'], tile: '오디션', detailClass: '오디션 테크닉 클래스' },
  { name: '개인 레슨', tag: '1:1', group: 'audition', icon: 'person', note: '주세빈 · 이현재 액팅 코치\n코치와 일정을 맞춰 진행', tracks: ['new', 'member'], tile: '1:1', detailClass: '개인 레슨' },
]

/** 기존 멤버 — 지금 수업 그대로 다음 달도 이어갈 때 */
export const KEEP_GOING = '수업 유지 (지금 클래스 그대로)'

/** 기존 멤버 — 다음 달을 쉬어 갈 때 (2026-12-06 대표). 고르면 사유를 적는 화면으로 넘어간다 */
export const REST_NEXT = '다음 달 휴면 신청'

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
]

/** «지금 듣고 있는 클래스» 화면의 묶음 — key 는 CLASS_GROUPS 와 같게(묶음 이름·설명을 같이 쓴다), 이름은 CURRENT_CLASS_OPTIONS 와 같게 */
export const CURRENT_CLASS_GROUPS: { key: ApplyClassGroup; items: string[] }[] = [
  { key: 'hobby', items: ['베이직 클래스'] },
  { key: 'meisner', items: ['마이즈너 테크닉 정규 클래스', '액터스 리더 클래스'] },
  { key: 'reel', items: ['출연영상 클래스', '출연영상 심화 클래스', '출연영상 1달 완성 클래스'] },
  { key: 'audition', items: ['오디션 테크닉 클래스', '개인 레슨'] },
]

export const ACTIVITY_OPTIONS = ['연기 입문자 (연기 경험 없음)', '연기학원 다니는 중', '연영과 졸업', '배우로 활동 중']
export const MEISNER_OPTIONS = ['6개월 이상 훈련했음', '접해본 적 있음', '아예 없음']

/** 희망 시간대 — 낮 = 12:00 시작, 저녁 = 18:00 시작 (베이직은 토 12:00 / 15:00) */
export const TIME_OPTIONS = [
  { value: '낮 타임', label: '낮', note: '12:00 시작', basic: '토 12:00~15:00' },
  { value: '저녁 타임', label: '저녁', note: '18:00 시작', basic: '토 15:00~18:00' },
  { value: '둘 다 상관없음', label: '둘 다 OK', note: '아무 때나', basic: '' },
]

/** 안 되는 요일 고르기 */
export const WEEKDAYS = ['월', '화', '수', '목', '금', '토', '일']

// 2026-12-06 대표: 레피티션 스터디는 지금 운영하지 않아 뺌
export const EXTRA_SERVICE_OPTIONS = ['프로필·출연영상 수정 서비스 (출연영상 5만 · 프로필 3만)']
export const OTHER_SERVICE_OPTIONS = ['1:1 개인 상담 (무료)', ...EXTRA_SERVICE_OPTIONS]

export const SOURCE_OPTIONS = ['인스타그램', '네이버 블로그', '액터길드', '필름메이커스', 'OTR', '네이버·구글 검색', 'AI 추천', '지인소개']

/** 계좌이체 안내 (구글폼과 같은 계좌) */
export const PAYMENT_INFO = {
  bank: '하나은행 274-910338-13807',
  holder: '권동원(유익액터스)',
  note: '매월 10일까지 보내 주세요',
}

/**
 * 수강료 결제 방법 — 신청자가 고른다 (2026-12-02 대표: «계좌이체가 먼저가 아니라 고르게»).
 * 카드결제 = 적어 준 연락처로 결제 링크를 보내 준다 · 계좌이체 = 현금영수증 받을 번호를 받는다.
 */
export const PAY_OPTIONS = ['카드결제', '계좌이체'] as const
export type PayMethod = (typeof PAY_OPTIONS)[number]
