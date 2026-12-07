export type SlideKey =
  | 'cover'
  | 'outline'
  | 'opening-code'
  | 'opening-circle'
  | 'part1'
  | 'guide1'
  | 'concept'
  | 'ram'
  | 'assign1'
  | 'assign2'
  | 'rules'
  | 'keywords'
  | 'ex1-names'
  | 'ex1-values'
  | 'part2'
  | 'guide2'
  | 'marbles'
  | 'ops7'
  | 'priority'
  | 'strings'
  | 'ex2-expr'
  | 'quiz'
  | 'time'
  | 'summary';

export type QuizAnswerLetter = 'A' | 'B' | 'C' | 'D';
export type PrintLayoutMode = 'a5-2up' | 'a4-1up';
export type QuizGroupId = 'practice' | 'application';
export type QuizScanResultsMap = Record<string, Record<number, QuizAnswerLetter>>;

export interface SlideMilestone {
  at: number;
  text: string;
}

export interface SlideMeta {
  key: SlideKey;
  title: string;
  steps: number;
  timer: number;
  label: string;
  milestones?: SlideMilestone[];
  shellSnippets?: string[];
}

export interface ActiveSlideMeta extends SlideMeta {
  id: number;
  nav: string;
}

export interface RamDemoItem {
  code: string;
  typeKey: 'int' | 'float' | 'str';
  typeLabel: string;
}

export interface ConveyorVar {
  name: string;
  before: string;
  after: string;
}

export interface ConveyorModeItem {
  code: string;
  vars: ConveyorVar[];
  rhs: string;
  note: string;
}

export interface QuizQuestionItem {
  q: string;
  opts: [string, string, string, string];
  ans: 0 | 1 | 2 | 3;
  explain: string;
  shell: string[];
  codeOptions?: boolean;
}

export interface QuizGroupConfig {
  id: QuizGroupId;
  slideKey: SlideKey;
  title: string;
  shortLabel: string;
  contextBanner?: string;
  defaultTimerSeconds: number;
  questions: QuizQuestionItem[];
}

export interface WorksheetCenterItem {
  lead: string;
  lines: string[];
  mono?: boolean;
}

export interface WorksheetGuideConfig {
  slideTitle: string;
  faceLabel: string;
  sheetTitle: string;
  sgkRef: string;
  sideItems: string[];
  centerItems: WorksheetCenterItem[];
}

export interface MarblePreset {
  key: string;
  label: string;
  total: number;
  cap: number;
  fracLabel: string;
  floatStr: string;
  halfText: string;
}

export interface OperatorPreset {
  label: string;
  aLabel: string;
  bLabel: string;
  isFloat: boolean;
  left: string[];
  right: string[];
}

export interface SlideProps {
  step: number;
  setStep: (step: number) => void;
  runShell: (lines: string[], resetFirst?: boolean) => void;
  startTimer: (seconds?: number, label?: string) => void;
  timerRemaining: number;
  timerRunning: boolean;
  toggleTimer: () => void;
  resetTimer: () => void;
  showNotebookFrame: boolean;
}

export const DECK_CONFIG = {
  stageWidth: 1920,
  stageHeight: 1080,
  aspectRatio: '16:9',
  minContentFontSize: 50,
  autoHideHud: true,
  hudHoverTrigger: false,
  showSlideNumber: true,
  showKeywordsSlide: true,
  showInlineWorksheetTimer: true,
  enableVisualAnimations: true,
  animationSpeed: 1,

  notebookFrameConfig: {
    defaultVisible: true,
    badgeLabel: 'GHI BÀI',
    assignBasicNote: 'Cú pháp: <biến> = <biểu thức>  (tính vế phải trước, gán vào vế trái)',
    assignMultiNotes: {
      parallel: 'Gán đồng thời: <v1>, <v2>, ... = <gt1>, <gt2>, ...  (số lượng hai vế bằng nhau)',
      update: 'Dấu = là lệnh gán (cập nhật giá trị mới), khác dấu bằng Toán học'
    },
    stringsSummary:
      'Phép nối (+): ghép hai xâu thành một xâu mới   |   Phép lặp (*): lặp xâu n lần (n <= 0 cho xâu rỗng "")'
  },

  webcamQuizConfig: {
    enabled: true,
    defaultTotalDesks: 24,
    maxDesks: 40,
    confirmFrames: 3,
    dictionaryName: 'ARUCO_4X4_1000',
    hideChoicesWhileScanning: true,
    defaultPrintLayout: 'a5-2up' as PrintLayoutMode
  },

  cover: {
    kicker: 'TIN HỌC 10  |  KẾT NỐI TRI THỨC',
    title: 'BÀI 17: BIẾN VÀ LỆNH GÁN'
  },

  outline: [
    { slideKey: 'opening-code' as SlideKey, num: '01', label: 'Khởi động' },
    { slideKey: 'part1' as SlideKey,        num: '02', label: 'Biến & Lệnh gán' },
    { slideKey: 'part2' as SlideKey,        num: '03', label: 'Phép toán cơ bản' },
    { slideKey: 'quiz' as SlideKey,         num: '04', label: 'Luyện tập – Vận dụng' }
  ],

  opening: {
    pi: 3.14159,
    piText: '3.14159',
    defaultRadius: 5,
    nextRadius: 12,
    question: 'Dùng tên đại diện pi, r mang lại lợi ích gì?',
    benefits: [
      'Tránh gõ nhầm 3.14159',
      'Tái sử dụng ở nhiều công thức',
      'Đổi dữ liệu: chỉ sửa 1 dòng'
    ],
    conclusion: 'Tên vùng nhớ lưu dữ liệu gọi là Biến.'
  },

  ramDemos: [
    { code: '5', typeKey: 'int', typeLabel: 'Kiểu số nguyên' },
    { code: '5.5', typeKey: 'float', typeLabel: 'Kiểu số thực' },
    { code: '"Tin học"', typeKey: 'str', typeLabel: 'Kiểu xâu kí tự' }
  ] as RamDemoItem[],

  assignBasicModes: [
    {
      code: 'x = y = 1',
      vars: [
        { name: 'x', before: '?', after: '1' },
        { name: 'y', before: '?', after: '1' }
      ],
      rhs: '1',
      note: 'Tính Vế phải trước, gán 1 vào cả x và y.'
    },
    {
      code: 'z = x / y',
      vars: [
        { name: 'x', before: '10', after: '10' },
        { name: 'y', before: '4', after: '4' },
        { name: 'z', before: '?', after: '2.5' }
      ],
      rhs: '10 / 4 = 2.5',
      note: 'Tính 10 / 4 = 2.5 rồi lưu vào biến z.'
    }
  ] as ConveyorModeItem[],

  assignMultiModes: [
    {
      code: 'x, y, z = 10, 5, 1',
      vars: [
        { name: 'x', before: '?', after: '10' },
        { name: 'y', before: '?', after: '5' },
        { name: 'z', before: '?', after: '1' }
      ],
      rhs: '10, 5, 1',
      note: 'Số lượng biến hai vế phải bằng nhau.'
    },
    {
      code: 'x = x + 1',
      vars: [{ name: 'x', before: '5', after: '6' }],
      rhs: '5 + 1 = 6',
      note: 'Dấu = là lệnh gán, khác dấu bằng Toán học.'
    }
  ] as ConveyorModeItem[],

  worksheetGuides: {
    guide1: {
      slideTitle: 'Hướng dẫn Phiếu học tập số 1 (Mặt 1)',
      faceLabel: 'MẶT 1',
      sheetTitle: 'PHIẾU HỌC TẬP SỐ 1 — BIẾN, LỆNH GÁN & TÊN BIẾN',
      sgkRef: 'SGK trang 91–93 | Thang 10đ',
      sideItems: ['Câu 1: Hợp lệ / Lỗi', 'Câu 2: x = ? ; y = ?', 'Câu 3: a = ? ; b = ?'],
      centerItems: [
        { lead: 'Câu 1 (4đ)', lines: ['Chọn tên biến hợp lệ & giải thích lỗi'], mono: false },
        { lead: 'Câu 2 (3đ)', lines: ['x = 10   |   y = x**2 - 1', 'x = x / 2 + y'], mono: true },
        { lead: 'Câu 3 (3đ)', lines: ['a, b = 2, 3', 'a, b = a + b, a - b'], mono: true }
      ]
    } as WorksheetGuideConfig,
    guide2: {
      slideTitle: 'Hướng dẫn Phiếu học tập số 2 (Mặt 2)',
      faceLabel: 'MẶT 2',
      sheetTitle: 'Lật sang MẶT 2 — CÁC PHÉP TOÁN CƠ BẢN & ƯU TIÊN',
      sgkRef: 'SGK trang 93–94 | Thang 10đ',
      sideItems: ['Câu 1: /, //, %, **', 'Câu 2: Đúng / Sai', 'Câu 3: Xâu +, *'],
      centerItems: [
        { lead: 'Câu 1 (3đ)', lines: ['14 / 4  |  14 // 4  |  14 % 4  |  2 ** 3'], mono: true },
        { lead: 'Câu 2 (4đ)', lines: ['Kiểm tra Đúng / Sai biểu thức & chỉ lỗi'], mono: false },
        { lead: 'Câu 3 (3đ)', lines: ['"" * 20 + "010"  và  "10" + "0" * 5'], mono: true }
      ]
    } as WorksheetGuideConfig,
    peerCriteria: [
      { num: '1.', text: 'Nháp cá nhân' },
      { num: '2.', text: 'Thống nhất bàn' },
      { num: '3.', text: 'Chấm chéo (10đ)' }
    ],
    phaseConfig: {
      totalSeconds: 240,
      phase1Seconds: 60,
      phase2Seconds: 180
    }
  },

  marbleDivision: {
    context: 'Chia 14 viên bi vào các khay (mỗi khay 4 chỗ)',
    presets: [
      { key: '14-4', label: '14 ÷ 4', total: 14, cap: 4, fracLabel: '2/4 = 0.5', floatStr: '3.5', halfText: '0.5' },
      { key: '10-3', label: '10 ÷ 3', total: 10, cap: 3, fracLabel: '1/3 ≈ 0.33', floatStr: '3.33', halfText: '0.33' },
      { key: '11-4', label: '11 ÷ 4', total: 11, cap: 4, fracLabel: '3/4 = 0.75', floatStr: '2.75', halfText: '0.75' }
    ] as MarblePreset[],
    cards: [
      { stepIndex: 1, expr: '14 // 4 = 3', caption: 'Thương nguyên (số khay đầy)', tone: 'blue' as const },
      { stepIndex: 2, expr: '14 % 4 = 2', caption: 'Số dư (số bi lẻ)', tone: 'amber' as const },
      { stepIndex: 3, expr: '14 / 4 = 3.5', caption: 'Chia thực (tổng số khay)', tone: 'blue' as const }
    ]
  },

  operatorsDemo: {
    leftMeta: [
      { op: '+', name: 'Cộng' },
      { op: '-', name: 'Trừ' },
      { op: '*', name: 'Nhân' },
      { op: '/', name: 'Chia thực' }
    ],
    rightMeta: [
      { op: '//', name: 'Thương nguyên' },
      { op: '%', name: 'Số dư' },
      { op: '**', name: 'Lũy thừa' }
    ],
    presets: [
      {
        label: '5 và 2',
        aLabel: '5',
        bLabel: '2',
        isFloat: false,
        left: ['5 + 2 = 7', '5 - 2 = 3', '5 * 2 = 10', '5 / 2 = 2.5'],
        right: ['5 // 2 = 2', '5 % 2 = 1', '5 ** 2 = 25']
      },
      {
        label: '14 và 4',
        aLabel: '14',
        bLabel: '4',
        isFloat: false,
        left: ['14 + 4 = 18', '14 - 4 = 10', '14 * 4 = 56', '14 / 4 = 3.5'],
        right: ['14 // 4 = 3', '14 % 4 = 2', '14 ** 4 = 38416']
      },
      {
        label: '5.0 và 2',
        aLabel: '5.0',
        bLabel: '2',
        isFloat: true,
        left: ['5.0 + 2 = 7.0', '5.0 - 2 = 3.0', '5.0 * 2 = 10.0', '5.0 / 2 = 2.5'],
        right: ['5.0 // 2 = 2.0', '5.0 % 2 = 1.0', '5.0 ** 2 = 25.0']
      }
    ] as OperatorPreset[]
  },

  priorityDemo: {
    tiers: [
      { num: '1', label: 'Ngoặc tròn', op: '( )', dir: '', highlight: false },
      { num: '2', label: 'Lũy thừa', op: '**', dir: 'Phải → Trái', highlight: true },
      { num: '3', label: '', op: '*  /  //  %', dir: 'Trái → Phải', highlight: false },
      { num: '4', label: '', op: '+  -', dir: 'Trái → Phải', highlight: false }
    ],
    exampleHeading: 'Ví dụ: Lũy thừa ** tính từ Phải sang Trái',
    step1Label: 'Bước 1: Tính phải trước',
    step2Label: 'Bước 2: 2 ** 3 = 8',
    wrongTag: '[ SAI nếu tính trái trước ]',
    wrongExpr: '(4 ** 2) ** 3  =  16 ** 3  =  4096'
  },

  commonKeywords: ['if', 'else', 'for', 'while', 'return', 'global', 'True', 'False', 'None', 'def'],

  exercise1Names: [
    { letter: 'A', name: '_name', valid: true, reason: 'Hợp lệ' },
    { letter: 'B', name: '12abc', valid: false, reason: 'Đầu bằng số' },
    { letter: 'C', name: 'My country', valid: false, reason: 'Có dấu cách' },
    { letter: 'D', name: 'm123&b', valid: false, reason: 'Chứa kí tự &' },
    { letter: 'E', name: 'xyzABC', valid: true, reason: 'Hợp lệ' }
  ],

  operatorsLeft: [
    { op: '+', ex: '5 + 2 = 7' },
    { op: '-', ex: '5 - 2 = 3' },
    { op: '*', ex: '5 * 2 = 10' },
    { op: '/', ex: '14 / 4 = 3.5' }
  ],

  operatorsRight: [
    { op: '//', ex: '14 // 4 = 3' },
    { op: '%', ex: '14 % 4 = 2' },
    { op: '**', ex: '2 ** 3 = 8' }
  ],

  quizGroups: {
    practice: {
      id: 'practice',
      slideKey: 'quiz',
      title: 'Hoạt động 3: Luyện tập (5 câu A/B/C/D)',
      shortLabel: 'Luyện tập',
      defaultTimerSeconds: 20,
      questions: [
        {
          q: 'Tên biến nào sau đây HỢP LỆ trong Python?',
          opts: ['10Tin', 'ho ten', 'diem_TB', 'tong%1'],
          ans: 2,
          explain:
            'diem_TB chỉ gồm chữ cái tiếng Anh, dấu gạch dưới _, không bắt đầu bằng số và không có kí tự đặc biệt.',
          shell: ['diem_TB = 9.5', 'diem_TB']
        },
        {
          q: 'Giá trị của biểu thức 17 // 5 + 17 % 5 là bao nhiêu?',
          opts: ['5.4', '5', '6', '7'],
          ans: 1,
          explain: '17 // 5 = 3 (thương nguyên) và 17 % 5 = 2 (số dư), nên 3 + 2 = 5.',
          shell: ['17 // 5', '17 % 5', '17 // 5 + 17 % 5']
        },
        {
          q: 'Thực hiện lệnh s = "10" * 2 + "A3" cho kết quả s là?',
          opts: ['"20A3"', '"1010A3"', 'Báo lỗi', '"102A3"'],
          ans: 1,
          explain: 'Phép * ưu tiên hơn +: "10" * 2 = "1010", sau đó nối với "A3" thành "1010A3".',
          shell: ['s = "10" * 2 + "A3"', 's']
        },
        {
          q: 'Sau x, y = 10, 7 và x, y = y, x thì giá trị x, y là?',
          opts: ['10, 7', '7, 7', '7, 10', '10, 10'],
          ans: 2,
          explain: 'Gán đồng thời tính vế phải (7, 10) trước rồi gán vào x, y nên hoán đổi được giá trị hai biến.',
          shell: ['x, y = 10, 7', 'x, y = y, x', 'x, y']
        },
        {
          q: 'Với a, b = 10, 3, lệnh Python nào viết ĐÚNG cho biểu thức (a + b)² + (a − b) × 10?',
          opts: [
            'kq = (a + b)^2 + (a - b) * 10',
            'kq = (a + b)**2 + (a - b)10',
            'kq = (a + b)**2 + (a - b) * 10',
            'kq = [a + b]**2 + (a - b) * 10'
          ],
          ans: 2,
          explain:
            'Lũy thừa dùng **, phép nhân bắt buộc ghi *, chỉ dùng ngoặc tròn (). Kết quả: 13**2 + 7*10 = 169 + 70 = 239.',
          shell: ['a, b = 10, 3', 'kq = (a + b)**2 + (a - b) * 10', 'kq'],
          codeOptions: true
        }
      ]
    },
    application: {
      id: 'application',
      slideKey: 'time',
      title: 'Hoạt động 4: Vận dụng – Quy đổi 684500 giây',
      shortLabel: 'Vận dụng',
      contextBanner:
        'Bài toán: Đổi ss = 684500 giây sang ngày, giờ, phút, giây  (1 ngày = 86400s | 1 giờ = 3600s | 1 phút = 60s)',
      defaultTimerSeconds: 25,
      questions: [
        {
          q: 'Câu lệnh nào tính ĐÚNG số ngày nguyên từ ss = 684500 giây?',
          opts: [
            'ngay = ss / 86400',
            'ngay = ss // 86400',
            'ngay = ss % 86400',
            'ngay = 86400 // ss'
          ],
          ans: 1,
          explain: 'Chia lấy thương nguyên //: 684500 // 86400 = 7 ngày (còn dư 79700 giây).',
          shell: ['ss = 684500', 'ngay = ss // 86400', 'du_ngay = ss % 86400', 'ngay, du_ngay'],
          codeOptions: true
        },
        {
          q: 'Phần giây dư sau khi tách ngày là (ss % 86400). Lệnh nào tính ĐÚNG số giờ?',
          opts: [
            'gio = (ss // 86400) // 3600',
            'gio = (ss % 86400) % 3600',
            'gio = (ss % 86400) // 3600',
            'gio = ss // 3600'
          ],
          ans: 2,
          explain: 'Lấy phần dư 79700 chia nguyên cho 3600: 79700 // 3600 = 22 giờ (còn dư 500 giây).',
          shell: ['ss = 684500', 'gio = (ss % 86400) // 3600', 'du_gio = (ss % 86400) % 3600', 'gio, du_gio'],
          codeOptions: true
        },
        {
          q: 'Phần dư cuối còn 500 giây. Cặp lệnh nào tính ĐÚNG số phút và số giây lẻ?',
          opts: [
            'phut = 500 // 60 ; giay = 500 % 60',
            'phut = 500 % 60 ; giay = 500 // 60',
            'phut = 500 / 60 ; giay = 500 % 60',
            'phut = 500 // 60 ; giay = 500 / 60'
          ],
          ans: 0,
          explain:
            '500 // 60 = 8 phút, 500 % 60 = 20 giây -> Kết quả trọn vẹn: 684500 giây = 7 ngày 22 giờ 8 phút 20 giây.',
          shell: [
            'ss = 684500',
            'ngay = ss // 86400',
            'gio = (ss % 86400) // 3600',
            'phut = ((ss % 86400) % 3600) // 60',
            'giay = ((ss % 86400) % 3600) % 60',
            'ngay, gio, phut, giay'
          ],
          codeOptions: true
        }
      ]
    }
  } as Record<QuizGroupId, QuizGroupConfig>,

  slides: [
    { key: 'cover', title: 'Trang bìa', steps: 0, timer: 2700, label: 'Toàn tiết' },
    { key: 'outline', title: 'Bố cục bài học', steps: 0, timer: 60, label: 'Giới thiệu' },
    {
      key: 'opening-code',
      title: 'Khởi động (1/2): So sánh lệnh',
      steps: 1,
      timer: 60,
      label: 'Quan sát 01:00',
      shellSnippets: ['pi = 3.14159', 'r = 12', 'chu_vi = 2 * pi * r', 'dien_tich = pi * r * r', 'print(chu_vi, dien_tich)']
    },
    {
      key: 'opening-circle',
      title: 'Khởi động (2/2): Hình tròn & Hỏi',
      steps: 3,
      timer: 60,
      label: 'Suy nghĩ 01:00',
      shellSnippets: ['pi = 3.14159', 'r = 12', 'chu_vi = 2 * pi * r', 'dien_tich = pi * r * r', 'print(chu_vi, dien_tich)']
    },
    { key: 'part1', title: 'Phần 1: Biến và Lệnh gán', steps: 0, timer: 30, label: 'Phần 1' },
    {
      key: 'guide1',
      title: 'Hướng dẫn Phiếu học tập số 1 (Mặt 1)',
      steps: 2,
      timer: 240,
      label: 'Cá nhân (1p)',
      milestones: [{ at: 180, text: 'Cặp đôi (3p)' }]
    },
    { key: 'concept', title: 'Khái niệm Biến', steps: 2, timer: 120, label: 'Khái niệm' },
    {
      key: 'ram',
      title: 'Hộp vùng nhớ RAM & Kiểu dữ liệu',
      steps: 2,
      timer: 120,
      label: 'Hộp RAM',
      shellSnippets: ['n = 5', 'n = 5.5', 'n = "Tin học"']
    },
    {
      key: 'assign1',
      title: 'Lệnh gán (1/2): Phải → Trái',
      steps: 3,
      timer: 120,
      label: 'Lệnh gán 1',
      shellSnippets: ['x = y = 1', 'print(x, y)', 'x = 10; y = 4', 'z = x / y', 'print(z)']
    },
    {
      key: 'assign2',
      title: 'Lệnh gán (2/2): Nhiều biến & Cập nhật',
      steps: 3,
      timer: 120,
      label: 'Lệnh gán 2',
      shellSnippets: ['x, y, z = 10, 5, 1', 'print(x, y, z)', 'x = 5', 'x = x + 1', 'print(x)']
    },
    { key: 'rules', title: '3 Quy tắc đặt tên biến', steps: 2, timer: 120, label: '3 Quy tắc' },
    {
      key: 'keywords',
      title: 'Từ khóa & Kiểm tra tên biến',
      steps: 1,
      timer: 120,
      label: 'Từ khóa',
      shellSnippets: ['_name = 1', 'true = 2', 'global = 3']
    },
    {
      key: 'ex1-names',
      title: 'Bài tập P1 (1/2): Tên biến',
      steps: 2,
      timer: 120,
      label: 'Bài tập 1',
      shellSnippets: ['_name = 1', 'xyzABC = 2', '12abc = 3', 'm123&b = 4']
    },
    {
      key: 'ex1-values',
      title: 'Bài tập P1 (2/2): Giá trị biến',
      steps: 6,
      timer: 180,
      label: 'Bài tập 2',
      shellSnippets: ['x = 10', 'y = x**2 - 1', 'x = x / 2 + y', 'print(x, y)', 'a, b = 2, 3', 'a, b = a+b, a-b', 'print(a, b)']
    },
    { key: 'part2', title: 'Phần 2: Phép toán cơ bản', steps: 0, timer: 30, label: 'Phần 2' },
    {
      key: 'guide2',
      title: 'Hướng dẫn Phiếu học tập số 2 (Mặt 2)',
      steps: 2,
      timer: 240,
      label: 'Cá nhân (1p)',
      milestones: [{ at: 180, text: 'Cặp đôi (3p)' }]
    },
    {
      key: 'marbles',
      title: 'Chia khay bi: /, // và %',
      steps: 3,
      timer: 180,
      label: 'Khay bi',
      shellSnippets: ['14 // 4', '14 % 4', '14 / 4']
    },
    {
      key: 'ops7',
      title: '7 Phép toán số học',
      steps: 2,
      timer: 120,
      label: '7 Phép toán',
      shellSnippets: ['14 / 4', '14 // 4', '14 % 4', '2 ** 3', '5.0 + 2']
    },
    {
      key: 'priority',
      title: 'Thứ tự ưu tiên phép toán',
      steps: 3,
      timer: 180,
      label: 'Ưu tiên',
      shellSnippets: ['4 ** 2 ** 3', '(4 ** 2) ** 3']
    },
    {
      key: 'strings',
      title: 'Phép toán trên Xâu (str)',
      steps: 3,
      timer: 180,
      label: 'Phép toán Xâu',
      shellSnippets: ['"Tin " + "học 10"', '"A3" * 3', '"A3" * 0', '"A3" * -2']
    },
    {
      key: 'ex2-expr',
      title: 'Bài tập P2: Biểu thức số & Xâu',
      steps: 11,
      timer: 240,
      label: 'Suy nghĩ (1p)',
      milestones: [{ at: 180, text: 'Trao đổi (3p)' }],
      shellSnippets: ['(12 - 10 // 2) ** 2 - 1', '(13 + 45 ** 2)(30 // 12 - 5 / 2)', '"" * 20 + "010"', '"10" + "0" * 5']
    },
    {
      key: 'quiz',
      title: 'HĐ 3: Luyện tập (5 câu A/B/C/D – Webcam)',
      steps: 9,
      timer: 20,
      label: 'Luyện tập 20s',
      shellSnippets: ['diem_TB = 9.5', 'diem_TB']
    },
    {
      key: 'time',
      title: 'HĐ 4: Vận dụng – Quy đổi 684500s (3 câu)',
      steps: 5,
      timer: 25,
      label: 'Vận dụng 25s',
      shellSnippets: ['ss = 684500', 'ngay = ss // 86400', 'du_ngay = ss % 86400', 'ngay, du_ngay']
    },
    { key: 'summary', title: 'Tổng kết & Nhiệm vụ về nhà', steps: 0, timer: 60, label: 'Tổng kết 01:00' }
  ] as SlideMeta[]
};

export function getActiveSlides(showKeywords = DECK_CONFIG.showKeywordsSlide): ActiveSlideMeta[] {
  const filtered = DECK_CONFIG.slides.filter((s) => showKeywords || s.key !== 'keywords');
  return filtered.map((s, idx) => {
    const id = idx + 1;
    return {
      ...s,
      id,
      nav: `${String(id).padStart(2, '0')}. ${s.title}`
    };
  });
}

export function getSpringTransition() {
  if (!DECK_CONFIG.enableVisualAnimations) return { duration: 0 };
  const spd = Math.max(0.4, DECK_CONFIG.animationSpeed || 1);
  return { type: 'spring' as const, stiffness: 260 * spd, damping: 26 };
}

export function getTweenTransition(baseSec = 0.25) {
  if (!DECK_CONFIG.enableVisualAnimations) return { duration: 0 };
  const spd = Math.max(0.4, DECK_CONFIG.animationSpeed || 1);
  return { duration: baseSec / spd, ease: 'easeOut' as const };
}
