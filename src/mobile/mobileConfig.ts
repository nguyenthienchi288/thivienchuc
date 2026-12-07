export const MOBILE_CONFIG = {
  maxPortraitWidth: 640,
  swipeThresholdPx: 56,
  swipeMaxVerticalPx: 44,
  enableSwipeNavigation: true,
  enableSafariCameraScanner: true,
  enablePythonSheet: true,
  showVersionTag: true
} as const;

export const MOBILE_LABELS = {
  prevBtn: 'Trước',
  menuBtn: 'Mục lục',
  pythonBtn: 'Python',
  nextStepBtn: 'Bước tiếp',
  nextSlideBtn: 'Slide sau',
  doneBtn: 'Hết bài',
  notebookBadge: 'GHI BÀI',
  switchDesktopBtn: 'Xem bản máy chiếu (16:9)',
  backToMobileBtn: 'Bản di động'
} as const;

export function formatMobileTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
