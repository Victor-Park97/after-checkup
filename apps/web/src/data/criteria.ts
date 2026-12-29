export type Sex = "male" | "female";

/** 정책 4장의 단계. 배열 순서가 P4-1의 표시 순서다. */
export const STAGES = [
  "urgent",
  "suspected",
  "hold",
  "unknown",
  "noCriteria",
  "borderline",
  "treating",
  "normal",
] as const;
export type Stage = (typeof STAGES)[number];

export type Disease =
  | "hypertension"
  | "diabetes"
  | "dyslipidemia"
  | "depression"
  | "psychosis"
  | "hepatitisC"
  | "copd";

type Source = {
  title: string;
  year: number;
  location: string;
  effectiveFrom: string | null;
  url?: string;
};

const NOTICE = {
  title: "건강검진 실시기준(보건복지부고시 제2026-6호)",
  year: 2026,
  // 고시는 1월 7일에 시행됐지만 부칙 제2조가 1월 1일부터 적용한다.
  effectiveFrom: "2026-01-01",
  url: "https://www.law.go.kr/LSW/flDownload.do?flSeq=160753137",
};

export const SOURCES = {
  screeningOverall: { ...NOTICE, location: "별표 4, 38쪽" },
  screeningTable: { ...NOTICE, location: "별표 4의 별첨, 39쪽" },
  screeningTable2: { ...NOTICE, location: "별표 4의 별첨, 40쪽" },
  oralTable: { ...NOTICE, location: "별표 4의 별첨, 41쪽" },
  resultForm: { ...NOTICE, location: "결과통보서 양식, 66쪽" },
  cancer: {
    title: "암검진 실시기준(보건복지부고시 제2025-220호)",
    year: 2025,
    location: "별표 2",
    effectiveFrom: "2026-01-01",
    url: "https://www.law.go.kr/LSW/flDownload.do?flSeq=159919375",
  },
  hypertension: {
    title: "대한고혈압학회 진료지침",
    year: 2026,
    location: "129쪽",
    effectiveFrom: null,
  },
  diabetes: {
    title: "대한당뇨병학회 진료지침",
    year: 2025,
    location: "표 3-2.1",
    effectiveFrom: null,
  },
  lipid: {
    title: "한국지질·동맥경화학회 진료지침",
    year: 2026,
    location: "54쪽",
    effectiveFrom: null,
  },
  anemia: {
    title: "WHO 혈색소 기준 지침",
    year: 2024,
    location: "표 3",
    effectiveFrom: null,
  },
  kidney: {
    title: "KDIGO 만성콩팥병 진료지침",
    year: 2024,
    location: "5.1.1, 그림 48",
    effectiveFrom: null,
  },
  liver: {
    title: "미국소화기학회 간 수치 이상 평가 지침",
    year: 2017,
    location: "29쪽",
    effectiveFrom: null,
  },
} satisfies Record<string, Source>;
export type SourceId = keyof typeof SOURCES;

/** min과 max는 포함, above와 below는 포함하지 않는다. */
export type Band = {
  stage: Stage;
  label?: string;
  min?: number;
  max?: number;
  above?: number;
  below?: number;
};

export type NumberCriteria = {
  name: string;
  unit: string;
  source: SourceId;
  bands: Band[] | Record<Sex, Band[]>;
  /** 고시 표의 구간이 이 자릿수로 나뉜 검사에만 둔다(P3-9). */
  digits?: number;
  /** 검사에서 나올 수 있는 범위(P3-6). 없으면 0보다 큰 값만 받는다. */
  possible?: Pick<Band, "min" | "max">;
  urgent?: Pick<Band, "min" | "below"> & { source: SourceId };
  disease?: Disease;
};

export const NUMBER_TESTS = {
  bmi: {
    name: "체질량지수",
    unit: "kg/m²",
    source: "screeningTable",
    digits: 1,
    bands: [
      { stage: "borderline", label: "저체중", below: 18.5 },
      { stage: "normal", min: 18.5, max: 24.9 },
      { stage: "borderline", label: "과체중", min: 25, max: 29.9 },
      { stage: "suspected", label: "비만", min: 30 },
    ],
  },
  waist: {
    name: "허리둘레",
    unit: "cm",
    source: "screeningTable",
    bands: {
      male: [
        { stage: "normal", below: 90 },
        { stage: "suspected", label: "복부비만", min: 90 },
      ],
      female: [
        { stage: "normal", below: 85 },
        { stage: "suspected", label: "복부비만", min: 85 },
      ],
    },
  },
  hemoglobin: {
    name: "혈색소",
    unit: "g/dL",
    source: "screeningTable",
    digits: 1,
    bands: {
      male: [
        { stage: "suspected", below: 12 },
        { stage: "borderline", min: 12, max: 12.9 },
        { stage: "normal", min: 13, max: 16.5 },
      ],
      female: [
        { stage: "suspected", below: 10 },
        { stage: "borderline", min: 10, max: 11.9 },
        { stage: "normal", min: 12, max: 15.5 },
      ],
    },
    urgent: { below: 8, source: "anemia" },
  },
  glucose: {
    name: "공복혈당",
    unit: "mg/dL",
    source: "screeningTable",
    digits: 0,
    bands: [
      { stage: "normal", below: 100 },
      { stage: "borderline", min: 100, max: 125 },
      { stage: "suspected", min: 126 },
    ],
    urgent: { below: 54, source: "diabetes" },
    disease: "diabetes",
  },
  totalCholesterol: {
    name: "총콜레스테롤",
    unit: "mg/dL",
    source: "screeningTable",
    digits: 0,
    bands: [
      { stage: "normal", below: 200 },
      { stage: "borderline", min: 200, max: 239 },
      { stage: "suspected", min: 240 },
    ],
    disease: "dyslipidemia",
  },
  hdl: {
    name: "HDL 콜레스테롤",
    unit: "mg/dL",
    source: "screeningTable",
    digits: 0,
    bands: [
      { stage: "suspected", below: 40 },
      { stage: "borderline", min: 40, max: 59 },
      { stage: "normal", min: 60 },
    ],
    disease: "dyslipidemia",
  },
  triglyceride: {
    name: "중성지방",
    unit: "mg/dL",
    source: "screeningTable",
    digits: 0,
    bands: [
      { stage: "normal", below: 150 },
      { stage: "borderline", min: 150, max: 199 },
      { stage: "suspected", min: 200 },
    ],
    urgent: { min: 500, source: "lipid" },
    disease: "dyslipidemia",
  },
  ldl: {
    name: "LDL 콜레스테롤",
    unit: "mg/dL",
    source: "screeningTable",
    digits: 0,
    bands: [
      { stage: "normal", below: 130 },
      { stage: "borderline", min: 130, max: 159 },
      { stage: "suspected", min: 160 },
    ],
    disease: "dyslipidemia",
  },
  ast: {
    name: "AST",
    unit: "U/L",
    source: "screeningTable",
    digits: 0,
    bands: [
      { stage: "normal", max: 40 },
      { stage: "borderline", min: 41, max: 50 },
      { stage: "suspected", min: 51 },
    ],
    urgent: { min: 200, source: "liver" },
  },
  alt: {
    name: "ALT",
    unit: "U/L",
    source: "screeningTable",
    digits: 0,
    bands: [
      { stage: "normal", max: 35 },
      { stage: "borderline", min: 36, max: 45 },
      { stage: "suspected", min: 46 },
    ],
    urgent: { min: 175, source: "liver" },
  },
  ggt: {
    name: "감마지티피",
    unit: "U/L",
    source: "screeningTable",
    digits: 0,
    bands: {
      male: [
        { stage: "normal", min: 11, max: 63 },
        { stage: "borderline", min: 64, max: 77 },
        { stage: "suspected", min: 78 },
      ],
      female: [
        { stage: "normal", min: 8, max: 35 },
        { stage: "borderline", min: 36, max: 45 },
        { stage: "suspected", min: 46 },
      ],
    },
  },
  creatinine: {
    name: "혈청 크레아티닌",
    unit: "mg/dL",
    source: "screeningTable",
    bands: [
      { stage: "normal", max: 1.5 },
      { stage: "suspected", above: 1.5 },
    ],
  },
  egfr: {
    name: "신사구체여과율",
    unit: "mL/min/1.73m²",
    source: "screeningTable",
    bands: [
      { stage: "suspected", below: 60 },
      { stage: "normal", min: 60 },
    ],
    urgent: { below: 30, source: "kidney" },
  },
  boneDensity: {
    name: "골밀도 T점수",
    unit: "",
    source: "screeningTable2",
    possible: {},
    bands: [
      { stage: "suspected", label: "골다공증", max: -2.5 },
      { stage: "borderline", label: "골감소증", above: -2.5, below: -1 },
      { stage: "normal", min: -1 },
    ],
  },
  legFunction: {
    name: "하지기능",
    unit: "초",
    source: "screeningTable2",
    digits: 0,
    bands: [
      { stage: "normal", max: 10 },
      { stage: "borderline", min: 11, max: 19 },
      { stage: "suspected", min: 20 },
    ],
  },
  balanceEyesClosed: {
    name: "평형성(눈 감음)",
    unit: "초",
    source: "screeningTable2",
    digits: 0,
    possible: { min: 0 },
    bands: [
      { stage: "suspected", max: 5 },
      { stage: "borderline", min: 6, max: 14 },
      { stage: "normal", min: 15 },
    ],
  },
  balanceEyesOpen: {
    name: "평형성(눈 뜸)",
    unit: "초",
    source: "screeningTable2",
    digits: 0,
    possible: { min: 0 },
    bands: [
      { stage: "suspected", max: 9 },
      { stage: "borderline", min: 10, max: 19 },
      { stage: "normal", min: 20 },
    ],
  },
  cognition: {
    name: "인지기능(KDSQ-C)",
    unit: "점",
    source: "screeningTable2",
    digits: 0,
    possible: { min: 0, max: 30 },
    bands: [
      { stage: "normal", label: "특이소견 없음", max: 5 },
      { stage: "suspected", label: "인지기능 저하 의심", min: 6 },
    ],
  },
  plaque: {
    name: "치면세균막(PHP)",
    unit: "점",
    source: "oralTable",
    possible: { min: 0, max: 5 },
    bands: [
      { stage: "normal", label: "우수", below: 1 },
      { stage: "borderline", label: "보통", min: 1, below: 3 },
      { stage: "suspected", label: "개선 필요", min: 3 },
    ],
  },
} satisfies Record<string, NumberCriteria>;
export type NumberTestId = keyof typeof NUMBER_TESTS;

/** 소견의 단계는 고시의 판정이 아니라 이 서비스가 정한 구분이다(P10-1). 흉부 촬영과 요단백, 구강은 고시를 따른다. */
type FindingCriteria = {
  name: string;
  source: SourceId;
  findings: Record<string, Stage>;
  disease?: Disease;
};

export const FINDING_TESTS = {
  urineProtein: {
    name: "요단백",
    source: "screeningTable",
    findings: {
      음성: "normal",
      약양성: "borderline",
      "양성(+1)": "suspected",
      "양성(+2)": "suspected",
      "양성(+3)": "suspected",
      "양성(+4)": "suspected",
    },
  },
  chestXray: {
    name: "흉부 촬영",
    source: "screeningTable",
    findings: {
      정상: "normal",
      "비활동성 폐결핵": "borderline",
      "질환 의심": "suspected",
      기타: "suspected",
      "사진 불량": "hold",
    },
  },
  oral: {
    name: "구강",
    source: "screeningOverall",
    findings: {
      양호: "normal",
      주의: "borderline",
      "질환 의심": "suspected",
      "치료 필요": "suspected",
    },
  },
  hepatitisB: {
    name: "B형간염",
    source: "resultForm",
    findings: {
      "항체 있음": "normal",
      "항체 없음": "borderline",
      "보유자 의심": "suspected",
      판정보류: "hold",
    },
  },
  hepatitisC: {
    name: "C형간염",
    source: "resultForm",
    findings: { "항체 없음": "normal", "항체 있음": "suspected" },
    disease: "hepatitisC",
  },
  fallRisk: {
    name: "낙상",
    source: "resultForm",
    findings: { 정상: "normal", "낙상 고위험자": "borderline" },
  },
  dailyLiving: {
    name: "일상생활 수행능력",
    source: "resultForm",
    findings: { 정상: "normal", "일상생활 도움 필요": "borderline" },
  },
  urination: {
    name: "배뇨장애",
    source: "resultForm",
    findings: { 정상: "normal", "배뇨장애 의심": "suspected" },
  },
  stomach: {
    name: "위내시경",
    source: "cancer",
    findings: {
      "이상소견 없음 또는 위염": "normal",
      양성질환: "borderline",
      "위암 의심": "suspected",
      기타: "borderline",
    },
  },
  stoolBlood: {
    name: "분변잠혈",
    source: "cancer",
    findings: { "잠혈 없음": "normal", "잠혈 있음": "suspected" },
  },
  colonoscopy: {
    name: "대장내시경",
    source: "cancer",
    findings: {
      "이상소견 없음": "normal",
      대장용종: "borderline",
      "대장암 의심": "suspected",
      기타: "borderline",
    },
  },
  liver: {
    name: "간초음파",
    source: "cancer",
    findings: {
      "간암 의심 소견 없음": "normal",
      "3개월 이내 추적검사": "suspected",
      "간암 의심": "suspected",
      기타: "borderline",
    },
  },
  breast: {
    name: "유방 촬영",
    source: "cancer",
    findings: {
      "이상소견 없음": "normal",
      양성질환: "normal",
      "유방암 의심": "suspected",
      판정유보: "hold",
    },
  },
  cervix: {
    name: "자궁경부 세포",
    source: "cancer",
    findings: {
      "이상소견 없음": "normal",
      "반응성 소견 및 감염성 질환": "borderline",
      "비정형 세포 이상": "borderline",
      "전구단계 의심": "suspected",
      "자궁경부암 의심": "suspected",
      기타: "borderline",
    },
  },
  lungCt: {
    name: "폐 CT",
    source: "cancer",
    findings: {
      "이상소견 없음": "normal",
      "양성 결절": "borderline",
      "경계성 결절": "borderline",
      "폐암 의심": "suspected",
      "폐암 매우 의심": "suspected",
      기타: "borderline",
      "판독이 어려움": "hold",
    },
  },
} satisfies Record<string, FindingCriteria>;
export type FindingTestId = keyof typeof FINDING_TESTS;

export type TestResult =
  | { test: NumberTestId; value: number }
  | { test: FindingTestId; finding: string }
  | { test: "bloodPressure"; systolic: number; diastolic: number }
  | { test: "hearing"; method: "tone" | "whisper"; left: number; right: number }
  | { test: "lungFunction"; ratio: number; fev1: number; fvc: number }
  | { test: "depression"; total: number; item9: number }
  | { test: "psychosis"; frequency: number; distress: number }
  | { test: "vision"; left: number; right: number };

export const SYSTOLIC: Band[] = [
  { stage: "normal", below: 120 },
  { stage: "borderline", min: 120, max: 139 },
  { stage: "suspected", min: 140 },
];
export const DIASTOLIC: Band[] = [
  { stage: "normal", below: 80 },
  { stage: "borderline", min: 80, max: 89 },
  { stage: "suspected", min: 90 },
];
export const URGENT_BLOOD_PRESSURE = { systolic: 180, diastolic: 110 };

export const DEPRESSION: Band[] = [
  { stage: "normal", label: "우울 증상 없음", max: 4 },
  { stage: "borderline", label: "가벼운 우울 증상", min: 5, max: 9 },
  { stage: "suspected", label: "중간 정도 우울증 의심", min: 10, max: 19 },
  { stage: "suspected", label: "심한 우울증 의심", min: 20 },
];
