export interface ClassItem {
  step: string;
  nameKo: string;
  nameEn: string;
  quote: string;
  subtitle?: string;
  note?: string;
  bullets: string[];
  schedule: string;
  duration: string;
  capacity: string;
  course?: string;
  price: string;
  originalPrice?: string;       // 할인 전 원가 (할인 중일 때만, 2026-05-30 봄맞이 종료로 모두 제거)
  promoLabel?: string;           // 프로모션 라벨 (현재 미사용, 다음 프로모션 시 부활 가능)
  lumpSumDiscount?: number;      // 전체 수강료 일시납 시 추가 할인액
  remainingSeats?: number;       // (2026-05-30 비활성) 잔여석 수치 — UI 미표시, HOT 뱃지로 대체
  hot?: boolean;                 // 🔥 HOT 뱃지 (인기 클래스)
  instructor?: string;
  highlight?: boolean;
  isNewMemberOpen?: boolean;    // 신규 신청 가능 클래스
  isHobby?: boolean;            // 취미반 딱지
  category?: "step2" | "step3" | "extra"; // 이후 클래스 분류
  /** 클래스 카드 맨 위 수업 사진 (16:9). 2026-11-20 대표 «얼굴 다 공개하고 컬러 만들어뒀던거 그걸로 배포해» → 얼굴 공개 + 5장 색 톤 통일(베이직·출연영상은 흑백 원본에 AI로 색만 입힘). public/class-photos/ */
  photo?: string;
  photoAlt?: string;
  /** 예정된 새 가격 (2027 수강료 조정, 2026-11-10 대표). 아래 withScheduledPrice 참고 */
  nextPrice?: string;
  /** 새 가격으로 바뀌는 시각(ISO). 없으면 자동으로 안 바뀌고 예고 문구만 보인다(리더 = 시즌4 시작일 미정) */
  priceChangeAt?: string;
  /** 가격 아래 예고 문구 — priceChangeAt이 지나면 자동으로 사라진다 */
  priceChangeNote?: string;
  /** 잠깐 숨김 — true 면 클래스 소개·신청 목록·사이트맵에서 빠진다 (가격 조회·기존 신청 처리는 그대로). 다시 보이려면 이 줄만 지운다 */
  hidden?: boolean;
}

/** 프로모션 마감일 — 다음 프로모션 시작 시 미래 시각으로 갱신 (2026-05-30 봄맞이 종료)
 * ⚠️ 현재 과거 날짜(2026-05-31) — 사용 클래스 없음(originalPrice 모두 미설정)이므로 무해.
 *    다음 프로모션 시 미래 날짜로 반드시 업데이트할 것 (과거 priceValidUntil → Google 경고) */
export const PROMO_DEADLINE = '2026-05-31T23:59:59'

/** 2027 수강료 조정 시각 (2026-11-10 대표 «웹사이트도 수정해»). 정본 = KD4-HUB/05-content/announcements/수강료조정_2027_발송프롬프트.md
 *  이 시각부터 nextPrice가 price가 되고 예고 문구는 사라진다. 정적 페이지는 app/api/cron/price-change가 다시 그린다. */
export const PRICE_CHANGE_AT = '2027-01-01T00:00:00+09:00'
const PRICE_CHANGE_NOTE = (next: string) => `🔔 2027년 1월 1일부터 ${next} · 12월 31일까지 등록하면 현재 금액`

const CLASS_DATA: ClassItem[] = [
  {
    step: "STEP 1",
    nameKo: "베이직 클래스",
    photo: "/class-photos/basic-1120.jpg",
    photoAlt: "베이직 클래스 — 함께 움직이며 웃는 멤버들",
    nameEn: "Basic Class",
    quote: "취미로 가볍게 시작하는 연기",
    subtitle: "취미 클래스 · 연기 입문",
    note: "연기 경험 없어도 OK · 취미 참여 환영",
    bullets: [
      "감정 해방 훈련 / 충동·본능 회복",
      "마이즈너 테크닉 기초",
      "독백 / 장면연기",
      "소수정예"
    ],
    schedule: "월 4회",
    duration: "3시간",
    capacity: "6명",
    price: "250,000",
    instructor: "박우진·홍수민 액팅 코치", // 2026-12-01 대표: 낮반 박우진 · 저녁반 홍수민
    isNewMemberOpen: true,
    isHobby: true,
  },
  {
    step: "STEP 1",
    nameKo: "마이즈너 테크닉 정규 클래스",
    // 2026-11-19 대표 «레피티션 사진 1번으로»: 마이즈너 테크닉 2기 영상 캡처(1280×720). 새 이름 = 이미지 캐시가 옛 사진을 안 내보내게
    photo: "/class-photos/meisner-repetition-1120.jpg",
    photoAlt: "마이즈너 테크닉 정규 클래스 — 짝을 지어 마주 보고 레피티션 훈련을 하는 멤버들",
    nameEn: "Meisner Technique Class",
    quote: "막혀있던 감정의 둑을 터뜨리는 수업, 배우로 다시 태어나는 시간",
    subtitle: "마이즈너 테크닉 / 장면연기",
    bullets: [
      "Repetition · Activity&door 7단계 실습",
      "메모라이징 / 마이즈너식 텍스트 분석",
      "감정 해방 / 충동·본능 회복 / 연기하지 않는 연기"
    ],
    schedule: "월 4회",
    duration: "4시간",
    capacity: "8명",
    course: "4개월 코스",
    price: "350,000",
    nextPrice: "390,000",
    priceChangeAt: PRICE_CHANGE_AT,
    priceChangeNote: PRICE_CHANGE_NOTE("월 390,000원"),
    instructor: "권동원 대표",
    highlight: true,
    isNewMemberOpen: true,
    lumpSumDiscount: 100000,
    hot: true,
  },
  {
    step: "STEP 1",
    nameKo: "출연영상 클래스",
    photo: "/class-photos/reel-1120.jpg",
    photoAlt: "출연영상 클래스 — 카메라 앞에서 연기하는 멤버",
    nameEn: "Reel Production Class",
    quote: "실제 영화 현장의 퀄리티로 당신의 포트폴리오를 만듭니다.",
    subtitle: "마이즈너 테크닉 / 포트폴리오 제작",
    bullets: [
      "마이즈너 테크닉 훈련",
      "맞춤형 시나리오 / 전문 영화팀 제작",
      "현직 배우 100여명 참여한 시그니처 클래스",
      "완성된 출연영상으로 캐스팅 연계"
    ],
    schedule: "월 4회",
    duration: "4시간",
    capacity: "8명",
    course: "3개월 코스",
    price: "400,000",
    nextPrice: "475,000",
    priceChangeAt: PRICE_CHANGE_AT,
    priceChangeNote: PRICE_CHANGE_NOTE("월 475,000원"),
    instructor: "권동원 대표",
    highlight: true,
    isNewMemberOpen: true,
    lumpSumDiscount: 100000,
    hot: true,
  },
  {
    step: "STEP 2",
    nameKo: "출연영상 심화 클래스",
    // 2026-12-02 대표 «출연영상 심화는 일단 다 없애놔 · 클래스소개 페이지에서도 잠깐 숨겨놔».
    // 다시 열 때: 이 줄 지우기 + lib/apply-config.ts CLASS_OPTIONS 주석 풀기 + app/benefits «대표 직강» 목록 · app/llms.txt 4번 줄에 다시 넣기.
    hidden: true,
    category: "step2",
    nameEn: "Advanced Class",
    quote: "수료자만 선택할 수 있는 두 가지 트랙",
    bullets: [
      "고급 장면 연기",
      "맞춤형 시나리오 / 전문 영화팀 제작",
      "캐스팅 연계"
    ],
    schedule: "월 4회",
    duration: "4시간",
    capacity: "6명",
    course: "2개월",
    price: "450,000",
    instructor: "권동원 대표", // 대표 직강 (2026-10-06)
  },
  {
    step: "STEP 2",
    nameKo: "출연영상 1달 완성 클래스",
    category: "step2",
    nameEn: "1 Month Film Class",
    quote: "수업 없이 영상만 — 1개월 완성",
    subtitle: "1month · 영상만 제작",
    bullets: [
      "수업 없이 영상만 제작",
      "레퍼런스 취합",
      "시나리오 전달",
      "현장 촬영"
    ],
    schedule: "상시",
    duration: "영상 제작 전용",
    capacity: "제한 없음 (팀 매칭)", // 2026-12-02 대표 «1달클래스는 팀매칭이라 정원없어»
    price: "400,000",
    // 2026-11-10 대표 «1달 영상반은 43만원으로» — 월 단위가 아닌 1회 비용
    nextPrice: "430,000",
    priceChangeAt: PRICE_CHANGE_AT,
    priceChangeNote: PRICE_CHANGE_NOTE("430,000원"),
  },
  {
    step: "STEP 3",
    nameKo: "액터스 리더 클래스",
    photo: "/class-photos/leader-1120.jpg",
    photoAlt: "액터스 리더 클래스 — 멤버들 앞에서 장면 연기를 하는 멤버",
    category: "step3",
    nameEn: "Actor's Leader Class",
    quote: "KD4가 엄선한 정예 멤버 10명, 캐스팅 전폭 지원",
    bullets: [
      "선별된 인원 참여 / 장면연기 Competition",
      "캐스팅 디렉터·조감독 비공식 오디션",
      "지속적 성장 지원"
    ],
    schedule: "월 4회",
    duration: "3시간",
    capacity: "10명",
    course: "5개월 시즌제",
    price: "200,000",
    // 2026-11-10 대표 «리더클래스는 25만원»·«시즌 4부터 오름, 기존 멤버 동결» — 시즌4 시작일이 정해지면 priceChangeAt 추가
    nextPrice: "250,000",
    priceChangeNote: "🔔 시즌4부터 월 250,000원",
  },
  {
    // 2026-10-13 대표: 정규 클래스 이수 조건 폐지 — 신규도 바로 신청 (상담 폼·신규 등록·/classes «신규 멤버 클래스»에 노출)
    step: "STEP 1",
    nameKo: "오디션 테크닉 클래스",
    photo: "/class-photos/audition-1120.jpg",
    photoAlt: "오디션 테크닉 클래스 — 카메라 앞에서 연기하고 모니터로 바로 확인하는 멤버들",
    nameEn: "Audition Technique Class",
    quote: "캐스팅 관계자의 시선을 멈추게 할 독백 만들기",
    bullets: [
      "배우 브랜딩, 애티튜드 만들기",
      "오디션 독백 만들기 / 오디션 테크닉",
      "캐스팅 연계",
      "독백 영상 촬영 제공"
    ],
    schedule: "월 4회",
    // 2026-09-17 대표 지시: 3시간 → 4시간, 인원에 따라 유동적
    duration: "4시간",
    capacity: "6명",
    price: "250,000",
    nextPrice: "290,000",
    priceChangeAt: PRICE_CHANGE_AT,
    priceChangeNote: PRICE_CHANGE_NOTE("월 290,000원"),
    // 2026-09-17 대표 확정: 오디션 테크닉은 주세빈 액팅 코치 단독 진행
    instructor: "주세빈 액팅 코치",
    isNewMemberOpen: true,
  },
  // 움직임 클래스 — 2026-12-01 대표 «지금 운영 안 함»으로 사이트에서 삭제 (다시 열면 이 자리에 복구)
  {
    step: "별도",
    nameKo: "개인 레슨",
    category: "extra",
    nameEn: "Personal Class",
    quote: "나만을 위한 집중 훈련",
    bullets: [
      "오디션 준비 / 감정의 해방",
      "집중 연기 훈련 / 완전한 1:1 맞춤 지도"
    ],
    schedule: "월 4회",
    duration: "2시간 (1:1)",
    capacity: "1:1",
    price: "400,000",
    nextPrice: "450,000",
    priceChangeAt: PRICE_CHANGE_AT,
    priceChangeNote: PRICE_CHANGE_NOTE("월 450,000원"),
    instructor: "주세빈·이현재 액팅 코치"
  }
];

/** 예정된 가격을 «읽는 순간» 시각으로 고른다 — priceChangeAt이 지나면 price = nextPrice, 예고 문구는 없음.
 *  모듈을 읽을 때 한 번 계산하면 서버가 켜져 있는 동안 옛 가격이 남으므로 getter로 둔다.
 *  priceChangeAt이 없으면 가격은 그대로, 예고 문구만 계속 보인다. */
function withScheduledPrice(c: ClassItem): ClassItem {
  if (!c.nextPrice) return c
  const before = c.price
  const after = c.nextPrice
  const note = c.priceChangeNote
  const at = c.priceChangeAt ? new Date(c.priceChangeAt).getTime() : null
  const switched = () => at !== null && Date.now() >= at
  return Object.defineProperties({ ...c }, {
    price: { get: () => (switched() ? after : before), enumerable: true, configurable: true },
    priceChangeNote: { get: () => (switched() ? undefined : note), enumerable: true, configurable: true },
  })
}

export const CLASSES: ClassItem[] = CLASS_DATA.map(withScheduledPrice)

/** 화면에 보여 줄 클래스 — 숨김(hidden) 뺀 것. 목록·카드·사이트맵은 이걸 쓴다 (가격 조회·기존 신청 처리는 CLASSES 그대로) */
export const VISIBLE_CLASSES: ClassItem[] = CLASSES.filter((c) => !c.hidden)

/** 숨긴 클래스의 전용 페이지 주소 — 관련 링크·사이트맵에서 뺀다 */
const CLASS_PATHS: Record<string, string> = { '출연영상 심화 클래스': '/advanced-reel-class' }
export const HIDDEN_CLASS_PATHS: string[] = CLASSES.filter((c) => c.hidden && CLASS_PATHS[c.nameKo]).map((c) => CLASS_PATHS[c.nameKo])

/** 퍼스널 브랜딩 서비스(출연영상 편집·프로필 편집) — 의도적으로 CLASSES 밖에 별도 보관.
 *  CLASSES에 합치면 app/classes(공개 가격표 페이지 + layout.tsx의 JSON-LD 구조화 데이터)와
 *  app/enroll("클래스 추가·변경" 탭, CLASSES 비필터 전체 노출)에 새 항목으로 노출됨(2026-07-30 확인).
 *  그래서 app/api/enrollments/route.ts 서버 검증에서만 CLASSES와 함께 조회해 사용한다.
 *  nameKo·price는 components/enroll/EnrollForm.tsx 로컬 BRANDING_SERVICES와 반드시 동일하게 유지
 *  (nameKo가 어긋나면 서버 조회 실패 → 즉시 400 재발. 클라이언트가 보내는 문자열이 곧 조회 키다).
 *  quote 문구 출처: app/benefits/page.tsx CAREER_SERVICES(기존 공개 문구 그대로 재사용, 신규 카피 아님).
 *  DB는 문제 없음: enrollments.enrollment_type CHECK에 '퍼스널 브랜딩 서비스'가 이미 포함되어 있고
 *  (migrations/2026-06-13_enrollment_type_check_fix.sql), 라이브 적용도 확인됨
 *  (2026-07-30 읽기전용 실측 — 구 CHECK로는 불가능한 '수업 유지' row가 2026-07-22자로 존재). */
export const BRANDING_SERVICES: ClassItem[] = [
  {
    step: "서비스",
    nameKo: "출연영상 편집 서비스",
    nameEn: "Film Editing Service",
    quote: "촬영한 출연영상을 캐스팅 디렉터에게 보낼 수 있도록, 업계 문법에 맞게 편집해 드립니다.",
    bullets: ["촬영한 출연영상을 캐스팅 디렉터에게 보낼 수 있도록, 업계 문법에 맞게 편집해 드립니다."],
    schedule: "일정 협의",
    duration: "결과물 납품",
    capacity: "-",
    price: "50,000",
  },
  {
    step: "서비스",
    nameKo: "프로필 편집 서비스",
    nameEn: "Profile Editing Service",
    quote: "오디션 또는 캐스팅 디렉터 제출 시 바로 사용할 수 있도록, 업계 문법에 맞게 제작해 드립니다.",
    bullets: ["오디션 또는 캐스팅 디렉터 제출 시 바로 사용할 수 있도록, 업계 문법에 맞게 제작해 드립니다."],
    schedule: "일정 협의",
    duration: "결과물 납품",
    capacity: "-",
    price: "30,000",
  },
];

/* ──────────────────────────────────────────────────────────────
 * 권동원 대표 이력 템플릿
 *  - kd4.club 메인(app/page.tsx L661-751)을 정답지로 삼음
 *  - 필요할 때 언제든 DIRECTOR.xxx 로 참조
 *    · profileFlat: 메인 PROFILE 섹션과 동일한 9줄 평탄 배열
 *    · credentials: 그룹별 분류 (career/awards/channels/education)
 *    · filmography: 드라마/영화/CF 분류
 *    · highlights: Join 등 짧은 랜딩용 5줄 요약
 *    · quote: 강사 인용문 (이탤릭 표시용)
 *    · photo: public/director.jpg 로컬 경로
 * ────────────────────────────────────────────────────────────── */

export interface DirectorProfile {
  name: string;
  title: string;
  photo: string;
  quote: string;
  credentials: {
    career: string[];
    awards: string[];
    channels: string[];
    education: string[];
  };
  filmography: {
    drama: string[];
    film: string[];
    cf: string[];
  };
  profileFlat: string[];
  highlights: string[];
}

export const DIRECTOR: DirectorProfile = {
  name: "권동원",
  title: "KD4 대표 · 액팅 코치 · 현역 배우",
  photo: "/director.jpg",
  quote:
    "같이 현장에서 일하는 동료로서 훈련을 리드합니다. 이론만이 아니라 지금 촬영장에서 통하는 연기와 노하우를 공유합니다.",

  credentials: {
    career: ["유익액터스 대표", "경계선 제작·주연", "프로 배우 400명+ 액팅 코칭"],
    awards: ["K-웹드라마 어워드 연기상 수상", "LG 크리에이터 특별상"],
    channels: ["Youtube 2000만뷰+"],
    education: [
      "LA Meisner Workshop 수료",
      "한국 마이즈너 테크닉 아카데미 수료",
      "건명원 / The Chora 졸업",
    ],
  },

  filmography: {
    drama: [
      "Disney+ 무빙2 (2026)",
      "나의 유죄 인간 (2026)",
      "금쪽같은 내 스타 (2025)",
      "Netflix 중증외상센터 (2025)",
      "세작 (2024)",
    ],
    film: ["경계선 (2025, 제작·주연)", "강철비2 (2021)"],
    cf: ["MSD 제약 키트루다 (2025)", "현대 인증중고차 (2024)"],
  },

  // 메인 페이지 PROFILE 섹션 원본 순서 (평탄)
  profileFlat: [
    "프로 배우 400명+ 액팅 코칭",
    "유익액터스 대표",
    "경계선 제작·주연",
    "K-웹드라마 어워드 연기상 수상",
    "LG 크리에이터 특별상",
    "YouTube 2000만뷰+",
    "건명원 / The Chora 졸업",
    "LA Meisner Workshop 수료",
    "한국 마이즈너 테크닉 아카데미 수료",
  ],

  // Join 등 짧은 랜딩용 하이라이트 5줄 (메인 이력을 축약·그룹핑)
  highlights: [
    "Disney+ 무빙2 (2026) · Netflix 중증외상센터 (2025)",
    "LA Meisner Workshop 수료 · 한국 마이즈너 테크닉 아카데미 수료",
    "유익액터스 대표 · 영화 경계선 제작·주연",
    "K-웹드라마 어워드 연기상 수상 · LG 크리에이터 특별상",
    "프로 배우 400명+ 액팅 코칭 · Youtube 2000만뷰+",
  ],
};

/* ──────────────────────────────────────────────────────────────
 * 강사 프로필 (acting-coaches 강사 페이지)
 * 출처: 대표가 전달한 강사 본인 프로필 자료만 — 임의 추측 입력 금지
 *    · SEBIN: 주세빈 프로필.pdf(2026-07-21) + 채팅 명시 값(주연/조연 표기)
 *    · HYUNJAE: 2026-07-21 대표 전달 프로필 텍스트·사진 (연락처는 비게시)
 * 필드는 강사마다 제공 자료가 달라 선택형 — 없는 값은 표시 안 함
 * ────────────────────────────────────────────────────────────── */

export interface InstructorProfile {
  name: string;
  nameEn: string;
  title: string;
  photo: string;
  /** 사진 원본 비율 — CSS aspectRatio 값 (크롭 없이 표시) */
  photoAspect: string;
  birth?: string;
  height?: string;
  weight?: string;
  talent?: string[];
  awards?: string[];
  education: string[];
  filmographySections: { label: string; items: string[] }[];
}

/** 권동원 — 강사 페이지 수평 팀 표시용 (DIRECTOR 정본에서 파생, 중복 입력 없음) */
export const DONGWON_COACH: InstructorProfile = {
  name: DIRECTOR.name,
  nameEn: "Kwon Dongwon",
  title: "KD4 대표 · 액팅 코치",
  photo: DIRECTOR.photo,
  photoAspect: "3 / 2",
  education: [...DIRECTOR.credentials.education],
  awards: [...DIRECTOR.credentials.awards],

  filmographySections: [
    { label: "DRAMA", items: [...DIRECTOR.filmography.drama] },
    { label: "FILM", items: [...DIRECTOR.filmography.film] },
    { label: "CF", items: [...DIRECTOR.filmography.cf] },
    { label: "CAREER", items: [...DIRECTOR.credentials.career, ...DIRECTOR.credentials.channels] },
  ],
};

export const SEBIN: InstructorProfile = {
  name: "주세빈",
  nameEn: "Joo Se Bin",
  title: "KD4 액팅 코치 · 오디션 테크닉",
  photo: "/sebin-joo.jpg",
  photoAspect: "532 / 771",
  birth: "1997.10.09",
  height: "164cm",
  weight: "41kg",
  talent: ["영어 (고급)", "승마", "춤", "노래", "발레"],
  education: ["동국대학교 연극영화과 졸업", "동국대학교 MFA 재학중"],

  filmographySections: [
    {
      label: "DRAMA",
      items: [
        "TV조선 \"닥터신\" 주연",
        "JTBC \"디 엠파이어: 법의제국\" 주연",
        "카카오TV \"다시, 플라이\"",
        "tvN \"여신강림\"",
        "OCN \"미스터 기간제\"",
      ],
    },
    {
      label: "PLAY",
      items: ["연극 \"찔레꽃\"", "연극 \"밑바닥에서\"", "연극 \"꽃의 비밀\"", "연극 \"순우삼촌\""],
    },
    { label: "CF", items: ["아모레퍼시픽 프리메라", "아리얼", "LG OLED TV", "Ulkin(얼킨) 외 다수"] },
    { label: "MOVIE", items: ["상업영화 \"무무무\" 개봉 예정"] },
  ],
};

export const HYUNJAE: InstructorProfile = {
  name: "이현재",
  nameEn: "Lee Hyunjae",
  title: "KD4 액팅 코치",
  photo: "/hyunjae-lee.jpg",
  photoAspect: "1214 / 1832",
  awards: ["중국 iQIYI(아이치이) 영화부문 신인상 — 한국인 최초 수상"],
  education: ["청주대학교 예술대학원 연극영화학과 박사수료"],

  filmographySections: [
    {
      label: "OVERSEAS FILM & DRAMA",
      items: [
        "영화 \"연애 중의 도시\" 주연 (프로듀싱: 이와이 슌지 감독)",
        "영화 \"우애동유\" Sean 역 (촬영: 크리스토퍼 도일 감독)",
        "웹드라마 \"모델의왕\" 주연 (대만 제작사)",
        "후난위성TV 사극드라마 \"사미인\" 초나라 장수 굴유 역",
        "영화 \"남신시대2\" 주연",
        "영화 \"가장간불견지전영대사\" 주연",
        "영화 \"소시대 4: 영혼진두\" 주연",
        "영화 \"소시대 3: 자금시대\" 주연 (신인상 수상작)",
      ],
    },
    {
      label: "KOREA FILM & DRAMA",
      items: [
        "NETFLIX \"드라마월드2\" 특별출연 (연출: 크리스 마틴 감독)",
        "KBS2 특집시트콤 \"그녀를 찾아줘\" 주연",
        "웹드라마 \"뷰티 살롱M\" 주연",
        "KBS2 \"직장의 신\" 훌리세사 역",
        "tvN \"닥치고 꽃미남 밴드\" 주연",
        "채널A \"컬러 오브 우먼\" 제이슨허 역",
        "영화 \"플레이\" 주연",
      ],
    },
    {
      label: "CF",
      items: [
        "한국 — SK-II, 노스페이스, 삼성 갤럭시 라운드, 코오롱 SPASSO, 에뛰드 하우스, 신한카드, 맥스웰하우스 콜롬비아나, 노스페이스 화이트라벨, Nikon, 롯데리아, 콜드스톤, H&T, UGIZ, 르노삼성 QM6, FFEFFSTUDIO, MANITSUIT(맨잇슈트), ZEN, LG안마의자",
        "중국 — 안약(쩐쉬밍), GQ·BAZZAR TV APP",
      ],
    },
    {
      label: "VARIETY & ETC",
      items: [
        "MBC \"라디오스타\"",
        "MBC every1 \"무작정 패밀리3\"",
        "중국 강소위성TV \"리얼히어로\"",
        "제17회 상하이 국제 영화제 레드카펫",
      ],
    },
  ],
};
