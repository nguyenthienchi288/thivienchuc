export interface SlideMilestone {
  at: number;
  text: string;
}

export interface SlideMeta {
  id: number;
  nav: string;
  steps: number;
  timer: number;
  label: string;
  milestones?: SlideMilestone[];
  shellSnippets?: string[];
}

export interface RamDemoItem {
  code: string;
  type: string;
  out: string;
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
}

export interface SlideProps {
  step: number;
  setStep: (step: number) => void;
  runShell: (lines: string[], resetFirst?: boolean) => void;
  startTimer: (seconds?: number, label?: string) => void;
  timerRemaining: number;
}

export const DECK_CONFIG = {
  stageWidth: 1920,
  stageHeight: 1080,
  aspectRatio: '16:9',
  minContentFontSize: 50,
  autoHideHud: true,
  showSlideNumber: true,
  enableVisualAnimations: true,
  animationSpeed: 1,

  cover: {
    kicker: 'TIN HỌC 10  |  KẾT NỐI TRI THỨC',
    title: 'BÀI 17: BIẾN VÀ LỆNH GÁN'
  },

  outline: [
    { slide: 3,  num: '01', label: 'Khởi động' },
    { slide: 5,  num: '02', label: 'Biến & Lệnh gán' },
    { slide: 14, num: '03', label: 'Phép toán cơ bản' },
    { slide: 20, num: '04', label: 'Luyện tập & Vận dụng' }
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
    { code: '5', type: 'int', out: '5' },
    { code: '5.5', type: 'float', out: '5.5' },
    { code: '"Tin học"', type: 'str', out: 'Tin học' }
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

  commonKeywords: ['if', 'else', 'for', 'while', 'return', 'global', 'True', 'False', 'None', 'def'],

  exercise1Names: [
    { name: '_name', valid: true, reason: 'Hợp lệ' },
    { name: '12abc', valid: false, reason: 'Bắt đầu số' },
    { name: 'My country', valid: false, reason: 'Có dấu cách' },
    { name: 'global', valid: false, reason: 'Từ khóa' },
    { name: 'xyzABC', valid: true, reason: 'Hợp lệ' },
    { name: 'true', valid: true, reason: 'Hợp lệ' }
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

  quizQuestions: [
    {
      q: 'Tên biến nào KHÔNG hợp lệ?',
      opts: ['_if', 'nolocal', 'return', 'true'],
      ans: 2,
      explain: 'C: return là từ khóa của Python.',
      shell: ['_if = 1', 'nolocal = 2', 'true = 3', 'return = 4']
    },
    {
      q: 'Giá trị của 17 // 5 + 17 % 5 là?',
      opts: ['5.4', '5', '6', '7'],
      ans: 1,
      explain: 'B: 3 + 2 = 5.',
      shell: ['17 // 5', '17 % 5', '17 // 5 + 17 % 5']
    },
    {
      q: 'Kết quả của s = "10" * 2 + "A3"?',
      opts: ['"20A3"', '"1010A3"', 'Lỗi', '"102A3"'],
      ans: 1,
      explain: 'B: * trước + nên ra "1010A3".',
      shell: ['s = "10" * 2 + "A3"', 's']
    },
    {
      q: 'Sau x, y = 10, 7 và x, y = y, x?',
      opts: ['10, 7', '7, 7', '7, 10', '10, 10'],
      ans: 2,
      explain: 'C: Hoán đổi đồng thời ra 7, 10.',
      shell: ['x, y = 10, 7', 'x, y = y, x', 'print(x, y)']
    }
  ] as QuizQuestionItem[],

  timeConversionLines: [
    'ss = 684500',
    'ngay = ss // 86400',
    'gio = (ss % 86400) // 3600',
    'phut = ((ss % 86400) % 3600) // 60',
    'giay = ((ss % 86400) % 3600) % 60'
  ],

  slides: [
    { id: 1,  nav: '01. Trang bìa',                        steps: 0, timer: 2700, label: 'Toàn tiết' },
    { id: 2,  nav: '02. Bố cục bài học',                   steps: 0, timer: 60,   label: 'Giới thiệu' },
    {
      id: 3, nav: '03. Khởi động (1/2): So sánh lệnh', steps: 1, timer: 60, label: 'Quan sát 01:00',
      shellSnippets: ['pi = 3.14159', 'r = 12', 'chu_vi = 2 * pi * r', 'dien_tich = pi * r * r', 'print(chu_vi, dien_tich)']
    },
    {
      id: 4, nav: '04. Khởi động (2/2): Hình tròn & Hỏi', steps: 3, timer: 60, label: 'Suy nghĩ 01:00',
      shellSnippets: ['pi = 3.14159', 'r = 12', 'chu_vi = 2 * pi * r', 'dien_tich = pi * r * r', 'print(chu_vi, dien_tich)']
    },
    { id: 5,  nav: '05. Phần 1: Biến và Lệnh gán',         steps: 0, timer: 30,   label: 'Phần 1' },
    { id: 6,  nav: '06. Khái niệm Biến & Kiểu dữ liệu',    steps: 2, timer: 120,  label: 'Khái niệm' },
    {
      id: 7, nav: '07. Hộp vùng nhớ RAM: type & print', steps: 2, timer: 120, label: 'Hộp RAM',
      shellSnippets: ['n = 5', 'type(n)', 'n = 5.5', 'type(n)', 'n = "Tin học"', 'type(n)', 'print(n)']
    },
    {
      id: 8, nav: '08. Lệnh gán (1/2): Phải → Trái', steps: 3, timer: 120, label: 'Lệnh gán 1',
      shellSnippets: ['x = y = 1', 'print(x, y)', 'x = 10; y = 4', 'z = x / y', 'print(z)', 'type(z)']
    },
    {
      id: 9, nav: '09. Lệnh gán (2/2): Nhiều biến & Cập nhật', steps: 3, timer: 120, label: 'Lệnh gán 2',
      shellSnippets: ['x, y, z = 10, 5, 1', 'print(x, y, z)', 'x = 5', 'x = x + 1', 'print(x)']
    },
    { id: 10, nav: '10. 3 Quy tắc đặt tên biến',           steps: 2, timer: 120,  label: '3 Quy tắc' },
    {
      id: 11, nav: '11. Từ khóa & Kiểm tra tên biến', steps: 1, timer: 120, label: 'Từ khóa',
      shellSnippets: ['_name = 1', 'true = 2', 'global = 3']
    },
    { id: 12, nav: '12. Bài tập P1 (1/2): Tên biến',       steps: 2, timer: 120,  label: 'Bài tập 1' },
    {
      id: 13, nav: '13. Bài tập P1 (2/2): Giá trị biến', steps: 2, timer: 180, label: 'Bài tập 2',
      shellSnippets: ['x = 10; y = x**2 - 1; x = x//2 + y%2', 'print(x, y)', 'a, b = 2, 3; a, b = a+b, a-b', 'print(a, b)']
    },
    { id: 14, nav: '14. Phần 2: Phép toán cơ bản',         steps: 0, timer: 30,   label: 'Phần 2' },
    {
      id: 15, nav: '15. Chia khay bi: /, // và %', steps: 2, timer: 180, label: 'Khay bi',
      shellSnippets: ['14 / 4', '14 // 4', '14 % 4']
    },
    {
      id: 16, nav: '16. 7 Phép toán số học', steps: 1, timer: 120, label: '7 Phép toán',
      shellSnippets: ['14 / 4', '14 // 4', '14 % 4', '2 ** 3', '5 + 2.0']
    },
    {
      id: 17, nav: '17. Thứ tự ưu tiên phép toán', steps: 3, timer: 180, label: 'Ưu tiên',
      shellSnippets: ['4 ** 2 ** 3', '(4 ** 2) ** 3']
    },
    {
      id: 18, nav: '18. Phép toán trên Xâu (str)', steps: 3, timer: 180, label: 'Phép toán Xâu',
      shellSnippets: ['"Tin " + "học 10"', '"A3" * 3', '"A3" * 0', '"A3" * -2']
    },
    {
      id: 19, nav: '19. Bài tập P2: Biểu thức số & Xâu', steps: 3, timer: 240, label: 'Suy nghĩ (1p)',
      milestones: [{ at: 180, text: 'Trao đổi (3p)' }],
      shellSnippets: ['(12 - 10 // 2) ** 2 - 1', '(13 + 45 ** 2)(30 // 12 - 5 / 2)', '"" * 20 + "010"', '"1" + "0" * 5']
    },
    {
      id: 20, nav: '20. Luyện tập (1/2): Trắc nghiệm A/B/C/D', steps: 7, timer: 15, label: 'Phản xạ 15s',
      shellSnippets: ['17 // 5 + 17 % 5', 's = "10" * 2 + "A3"', 's', 'x, y = 10, 7; x, y = y, x', 'print(x, y)']
    },
    {
      id: 21, nav: '21. Luyện tập (2/2): Toán → Python', steps: 4, timer: 180, label: 'Chuyển công thức',
      shellSnippets: ['a, b, c = 2, 3, 4', 'kq = (a + b + c) * (a**2 + b**2 - c) / 2', 'kq', 'type(kq)']
    },
    {
      id: 22, nav: '22. Vận dụng: Quy đổi 684500 giây', steps: 5, timer: 240, label: 'Vận dụng',
      shellSnippets: [
        'ss = 684500',
        'ngay = ss // 86400',
        'gio = (ss % 86400) // 3600',
        'phut = ((ss % 86400) % 3600) // 60',
        'giay = ((ss % 86400) % 3600) % 60',
        'print(ngay, "ngày", gio, "giờ", phut, "phút", giay, "giây")'
      ]
    },
    { id: 23, nav: '23. Tổng kết & Nhiệm vụ về nhà',      steps: 0, timer: 60,   label: 'Tổng kết 01:00' }
  ] as SlideMeta[]
};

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
