import { useEffect, useState } from 'react';
import {
  DECK_CONFIG,
  type QuizAnswerLetter,
  type QuizScanResultsMap,
  type SlideKey,
  type SlideProps
} from '../config/deckConfig';
import {
  MobileAssignmentVerticalVisual,
  MobileCircleCodeCompare,
  MobileCircleDiagram,
  MobileCoverGraphic,
  MobileIdentifierScanner,
  MobileMarbleTray2x2,
  MobileNotebookCard,
  MobilePriorityPyramid,
  MobileRamLockerVisual,
  MobileStringTrainVisual,
  MobileWorksheetTabs
} from './MobileVisuals';
import { MobileQuizView } from './MobileQuizView';

interface MobileSlideRendererProps extends SlideProps {
  slideKey: SlideKey;
  onJumpSlide: (slideKey: SlideKey) => void;
  scannerOpen: boolean;
  onOpenScanner: () => void;
  onCloseScanner: () => void;
  onOpenScoreboard: () => void;
  onOpenPrintModal: () => void;
  totalDesks: number;
  onChangeTotalDesks: (nextTotal: number) => void;
  quizScanResults: QuizScanResultsMap;
  onUpdateQuizScanResults: (resultKey: string, next: Record<number, QuizAnswerLetter>) => void;
  onClearQuizScanResults: (resultKey: string) => void;
}

function MobileSectionTitle({ children }: { children: string }) {
  return (
    <h1 className="text-[24px] font-extrabold leading-[1.18] text-[#0F172A] pb-2.5 border-b border-slate-200">
      {children}
    </h1>
  );
}

function MobileKeywordsSlide({ step }: { step: number }) {
  const [nameInput, setNameInput] = useState('_name');

  useEffect(() => {
    if (step === 1) setNameInput('global');
  }, [step]);

  return (
    <div className="flex flex-col gap-4">
      <MobileSectionTitle>Từ khóa &amp; Kiểm tra tên biến</MobileSectionTitle>

      <div className="space-y-2">
        <div className="text-[15px] font-extrabold text-[#0F172A]">Từ khóa thường gặp</div>
        <div className="grid grid-cols-2 gap-2">
          {DECK_CONFIG.commonKeywords.map((kw) => (
            <button
              key={kw}
              type="button"
              onClick={() => setNameInput(kw)}
              className={`min-h-[44px] rounded-xl border-2 font-mono text-[17px] font-extrabold ${
                nameInput === kw
                  ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                  : 'bg-blue-50 border-blue-200 text-[#1D4ED8]'
              }`}
            >
              {kw}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="text-[15px] font-extrabold text-[#0F172A]">Máy quét kiểm tra tên biến</div>
        <input
          type="text"
          value={nameInput}
          onChange={(e) => setNameInput(e.target.value)}
          placeholder="Nhập tên biến..."
          autoComplete="off"
          spellCheck={false}
          className="w-full min-h-[46px] font-mono text-[16px] font-bold px-3.5 py-2.5 border-2 border-slate-300 focus:border-[#1D4ED8] rounded-xl outline-none bg-white text-[#0F172A]"
        />
        <MobileIdentifierScanner value={nameInput} revealStatus />
      </div>
    </div>
  );
}

function MobileEx1ValuesSlide({ step, setStep }: { step: number; setStep: (s: number) => void }) {
  const q2Lines = [
    { targetStep: 1, code: 'x = 10' },
    { targetStep: 2, code: 'y = x**2 - 1' },
    { targetStep: 3, code: 'x = x / 2 + y' }
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200">
        <h1 className="text-[22px] font-extrabold text-[#0F172A] leading-tight">
          Bài tập: Tính giá trị biến
        </h1>
        <button
          type="button"
          onClick={() => setStep(step < 6 ? step + 1 : 0)}
          className="min-h-[44px] px-3.5 rounded-xl bg-[#1D4ED8] text-white text-[13px] font-extrabold shrink-0"
        >
          {step >= 6 ? 'Chạy lại' : `Bước (${step}/6)`}
        </button>
      </div>

      {/* Câu 2 */}
      <div className="rounded-2xl bg-white border border-slate-200 p-3.5 space-y-3">
        <div className="text-[17px] font-extrabold text-[#0F172A]">Câu 2</div>
        <div className="space-y-1.5">
          {q2Lines.map((ln) => (
            <button
              key={ln.code}
              type="button"
              onClick={() => setStep(ln.targetStep)}
              className={`w-full min-h-[44px] text-left font-mono text-[16px] font-bold px-3.5 py-2 rounded-xl border-l-4 ${
                step === ln.targetStep
                  ? 'bg-blue-50 border-[#1D4ED8] text-[#0F172A]'
                  : 'bg-slate-50 border-slate-300 text-slate-700'
              }`}
            >
              {ln.code}
            </button>
          ))}
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 font-mono text-[15px] font-extrabold space-y-1">
          {step === 0 && <span className="text-slate-500 font-sans">Chạm từng dòng lệnh để theo dõi RAM</span>}
          {step === 1 && <div className="text-[#1D4ED8]">x = 10 -&gt; Lưu 10</div>}
          {step === 2 && <div className="text-[#1D4ED8]">y = 10**2 - 1 = 99</div>}
          {step >= 3 && (
            <>
              <div className="text-[#1D4ED8]">10 / 2 = 5.0 (/ luôn ra float)</div>
              <div className="text-[#047857]">x = 5.0 + 99 = 104.0</div>
            </>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5 font-mono text-center">
          <div className="rounded-xl border-2 border-[#1D4ED8] bg-white overflow-hidden">
            <div className="bg-[#1D4ED8] text-white text-[13px] font-extrabold py-0.5">x</div>
            <div className="py-2 text-[20px] font-extrabold text-[#0F172A]">
              {step === 0 ? '?' : step < 3 ? '10' : '104.0'}
            </div>
          </div>
          <div className="rounded-xl border-2 border-[#1D4ED8] bg-white overflow-hidden">
            <div className="bg-[#1D4ED8] text-white text-[13px] font-extrabold py-0.5">y</div>
            <div className="py-2 text-[20px] font-extrabold text-[#0F172A]">
              {step < 2 ? '?' : '99'}
            </div>
          </div>
        </div>
      </div>

      {/* Câu 3 */}
      <div className="rounded-2xl bg-white border border-slate-200 p-3.5 space-y-3">
        <div className="text-[17px] font-extrabold text-[#0F172A]">Câu 3</div>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => setStep(4)}
            className={`w-full min-h-[44px] text-left font-mono text-[16px] font-bold px-3.5 py-2 rounded-xl border-l-4 ${
              step === 4 ? 'bg-blue-50 border-[#1D4ED8] text-[#0F172A]' : 'bg-slate-50 border-slate-300 text-slate-700'
            }`}
          >
            a, b = 2, 3
          </button>
          <button
            type="button"
            onClick={() => setStep(step === 5 ? 6 : 5)}
            className={`w-full min-h-[44px] text-left font-mono text-[16px] font-bold px-3.5 py-2 rounded-xl border-l-4 ${
              step >= 5 ? 'bg-blue-50 border-[#1D4ED8] text-[#0F172A]' : 'bg-slate-50 border-slate-300 text-slate-700'
            }`}
          >
            a, b = a + b, a - b
          </button>
        </div>

        {step >= 4 && (
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 font-mono text-[15px] font-extrabold space-y-1">
            {step === 4 && <div className="text-[#1D4ED8]">a = 2, b = 3</div>}
            {step >= 5 && (
              <>
                <div className="text-[#1D4ED8]">a + b = 2 + 3 = 5 -&gt; a</div>
                <div className="text-[#B45309]">a - b = 2 - 3 = -1 -&gt; b</div>
              </>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5 font-mono text-center">
          <div className="rounded-xl border-2 border-[#047857] bg-white overflow-hidden">
            <div className="bg-[#047857] text-white text-[13px] font-extrabold py-0.5">a</div>
            <div className="py-2 text-[20px] font-extrabold text-[#0F172A]">
              {step < 4 ? '?' : step < 6 ? '2' : '5'}
            </div>
          </div>
          <div className="rounded-xl border-2 border-[#047857] bg-white overflow-hidden">
            <div className="bg-[#047857] text-white text-[13px] font-extrabold py-0.5">b</div>
            <div className="py-2 text-[20px] font-extrabold text-[#0F172A]">
              {step < 4 ? '?' : step < 6 ? '3' : '-1'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MobileOps7Slide({
  step,
  setStep,
  showNotebookFrame
}: {
  step: number;
  setStep: (s: number) => void;
  showNotebookFrame: boolean;
}) {
  const { leftMeta, rightMeta, presets } = DECK_CONFIG.operatorsDemo;
  const presetIdx = Math.min(presets.length - 1, step);
  const activePreset = presets[presetIdx];
  const rows = [
    ...leftMeta.map((m, i) => ({ ...m, res: activePreset.left[i] })),
    ...rightMeta.map((m, i) => ({ ...m, res: activePreset.right[i] }))
  ];

  return (
    <div className="flex flex-col gap-3.5">
      <MobileSectionTitle>7 Phép toán số học</MobileSectionTitle>

      <div className="grid grid-cols-3 gap-2">
        {presets.map((p, idx) => (
          <button
            key={p.label}
            type="button"
            onClick={() => setStep(idx)}
            className={`min-h-[44px] rounded-xl border-2 text-[14px] font-extrabold ${
              idx === presetIdx
                ? p.isFloat
                  ? 'bg-[#047857] border-[#047857] text-white'
                  : 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                : 'bg-white border-slate-300 text-slate-800'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <MobileNotebookCard visible={showNotebookFrame}>
        <div className="space-y-2">
          {rows.map((r) => (
            <div
              key={r.op}
              className="rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2"
            >
              <div className="flex items-baseline gap-2.5">
                <span className="w-8 font-mono text-[18px] font-extrabold text-[#1D4ED8]">{r.op}</span>
                <span className="text-[14px] font-bold text-slate-600">{r.name}</span>
              </div>
              <span
                className={`font-mono text-[16px] font-extrabold ${
                  activePreset.isFloat ? 'text-[#047857]' : 'text-[#0F172A]'
                }`}
              >
                {r.res}
              </span>
            </div>
          ))}

          <div
            className={`rounded-xl border-l-4 px-3.5 py-2.5 text-[15px] font-extrabold ${
              activePreset.isFloat
                ? 'bg-emerald-50 border-[#047857] text-[#047857]'
                : 'bg-blue-50 border-[#1D4ED8] text-[#1D4ED8]'
            }`}
          >
            Có float -&gt; kết quả là float
          </div>
        </div>
      </MobileNotebookCard>
    </div>
  );
}

function MobileEx2ExprSlide({ step, setStep }: { step: number; setStep: (s: number) => void }) {
  const isStringPhase = step >= 7;
  const [fixedMul, setFixedMul] = useState(false);

  return (
    <div className="flex flex-col gap-3.5">
      <MobileSectionTitle>Bài tập: Biểu thức số &amp; Xâu</MobileSectionTitle>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setStep(0)}
          className={`min-h-[44px] rounded-xl border-2 text-[14px] font-extrabold ${
            !isStringPhase
              ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
              : 'bg-white border-slate-300 text-slate-800'
          }`}
        >
          Câu 2: Số học
        </button>
        <button
          type="button"
          onClick={() => setStep(7)}
          className={`min-h-[44px] rounded-xl border-2 text-[14px] font-extrabold ${
            isStringPhase
              ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
              : 'bg-white border-slate-300 text-slate-800'
          }`}
        >
          Câu 3: Xâu
        </button>
      </div>

      {!isStringPhase ? (
        <div className="space-y-3">
          <div className="rounded-2xl bg-white border border-slate-300 border-l-4 border-l-[#1D4ED8] p-3.5 space-y-2.5">
            <div className="font-mono text-[17px] font-extrabold text-[#0F172A]">
              a) (12 - 10 // 2) ** 2 - 1
            </div>
            <div className="space-y-1.5 font-mono text-[14px] font-bold">
              {step >= 1 && <div className="px-3 py-1.5 rounded-lg bg-blue-50 text-[#1D4ED8]">B1 (//): (12 - 5) ** 2 - 1</div>}
              {step >= 2 && <div className="px-3 py-1.5 rounded-lg bg-blue-50 text-[#1D4ED8]">B2 (ngoặc): 7 ** 2 - 1</div>}
              {step >= 3 && <div className="px-3 py-1.5 rounded-lg bg-blue-50 text-[#1D4ED8]">B3 (**): 49 - 1</div>}
              {step >= 4 && <div className="px-3 py-1.5 rounded-lg bg-emerald-50 text-[#047857] font-extrabold">Kết quả = 48</div>}
            </div>
            <button
              type="button"
              onClick={() => setStep(step < 4 ? step + 1 : 1)}
              className="min-h-[44px] w-full rounded-xl bg-slate-100 border border-slate-300 text-[14px] font-extrabold text-slate-800"
            >
              {step < 4 ? 'Mở bước tiếp câu a' : 'Xem lại câu a'}
            </button>
          </div>

          <div className="rounded-2xl bg-white border border-slate-300 border-l-4 border-l-[#B91C1C] p-3.5 space-y-2.5">
            <div className="font-mono text-[16px] font-extrabold text-[#0F172A] break-words">
              b) {fixedMul ? '(13 + 45**2) * (30//12 - 5/2)' : '(13 + 45**2)(30//12 - 5/2)'}
            </div>
            {step >= 5 && (
              <div
                className={`rounded-xl px-3 py-2 text-[14px] font-extrabold ${
                  fixedMul ? 'bg-emerald-50 text-[#047857]' : 'bg-red-50 text-[#B91C1C]'
                }`}
              >
                {fixedMul ? 'Đã sửa hợp lệ bằng cách thêm dấu *' : 'Thiếu dấu * giữa )( -> TypeError'}
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                if (step < 5) setStep(6);
                else setFixedMul((v) => !v);
              }}
              className="min-h-[44px] w-full rounded-xl bg-[#047857] text-white text-[14px] font-extrabold"
            >
              {step < 5 ? 'Kiểm tra lỗi câu b' : fixedMul ? 'Xem lại lỗi thiếu *' : 'Sửa bằng cách thêm *'}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="rounded-2xl bg-white border border-slate-300 border-l-4 border-l-[#1D4ED8] p-3.5 space-y-2">
            <div className="font-mono text-[17px] font-extrabold text-[#0F172A]">
              a) &quot;&quot; * 20 + &quot;010&quot;
            </div>
            {step >= 8 && <div className="font-mono text-[14px] font-bold text-[#B45309]">&quot;&quot; * 20 = &quot;&quot; (xâu rỗng)</div>}
            {step >= 9 && <div className="font-mono text-[16px] font-extrabold text-[#047857]">Kết quả: &apos;010&apos;</div>}
          </div>

          <div className="rounded-2xl bg-white border border-slate-300 border-l-4 border-l-[#1D4ED8] p-3.5 space-y-2">
            <div className="font-mono text-[17px] font-extrabold text-[#0F172A]">
              b) &quot;10&quot; + &quot;0&quot; * 5
            </div>
            {step >= 10 && <div className="font-mono text-[14px] font-bold text-[#1D4ED8]">Làm * trước: &quot;0&quot; * 5 = &quot;00000&quot;</div>}
            {step >= 11 && <div className="font-mono text-[16px] font-extrabold text-[#047857]">Kết quả: &apos;1000000&apos;</div>}
          </div>

          <button
            type="button"
            onClick={() => setStep(step < 11 ? step + 1 : 8)}
            className="min-h-[44px] w-full rounded-xl bg-[#1D4ED8] text-white text-[14px] font-extrabold"
          >
            {step < 11 ? 'Mở bước tiếp phần Xâu' : 'Xem lại từ bước 1'}
          </button>
        </div>
      )}
    </div>
  );
}

export function MobileSlideRenderer(props: MobileSlideRendererProps) {
  const { slideKey, step, setStep, showNotebookFrame, onJumpSlide } = props;

  switch (slideKey) {
    case 'cover':
      return (
        <div className="flex flex-col justify-center gap-5 py-2">
          <div className="text-[14px] font-extrabold tracking-[0.14em] text-[#1D4ED8] uppercase">
            {DECK_CONFIG.cover.kicker}
          </div>
          <h1 className="text-[36px] font-extrabold leading-[1.12] tracking-tight text-[#0F172A]">
            {DECK_CONFIG.cover.title}
          </h1>
          <div className="w-24 h-1.5 bg-[#1D4ED8] rounded-full" />
          <MobileCoverGraphic />
        </div>
      );

    case 'outline':
      return (
        <div className="flex flex-col gap-4">
          <MobileSectionTitle>Bố cục bài học</MobileSectionTitle>
          <div className="flex flex-col gap-3">
            {DECK_CONFIG.outline.map((item) => (
              <button
                key={item.slideKey}
                type="button"
                onClick={() => onJumpSlide(item.slideKey)}
                className="w-full min-h-[60px] text-left rounded-2xl border border-slate-200 bg-white active:border-[#1D4ED8] px-4 py-3.5 flex items-baseline gap-4"
              >
                <span className="font-mono text-[22px] font-extrabold text-[#1D4ED8]">{item.num}</span>
                <span className="text-[20px] font-bold text-[#0F172A]">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      );

    case 'opening-code': {
      const cfg = DECK_CONFIG.opening;
      const isChanged = step >= 1;
      const rVal = isChanged ? cfg.nextRadius : cfg.defaultRadius;
      return (
        <div className="flex flex-col gap-4">
          <MobileSectionTitle>So sánh hai cách tính hình tròn</MobileSectionTitle>
          <MobileCircleCodeCompare
            piText={cfg.piText}
            radius={rVal}
            isChanged={isChanged}
            onToggle={() => setStep(isChanged ? 0 : 1)}
          />
        </div>
      );
    }

    case 'opening-circle': {
      const cfg = DECK_CONFIG.opening;
      const isChanged = step >= 1;
      const rVal = isChanged ? cfg.nextRadius : cfg.defaultRadius;
      return (
        <div className="flex flex-col gap-4">
          <MobileSectionTitle>Ý nghĩa của tên đại diện</MobileSectionTitle>
          <MobileCircleDiagram
            radius={rVal}
            pi={cfg.pi}
            isChanged={isChanged}
            onToggle={() => setStep(isChanged ? 0 : 1)}
          />
          <p className="text-[19px] font-extrabold text-[#0F172A] leading-snug">{cfg.question}</p>
          {step >= 2 && (
            <ul className="list-disc pl-6 space-y-2 text-[17px] font-semibold text-slate-700">
              {cfg.benefits.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          )}
          {step >= 3 && (
            <div className="rounded-r-xl bg-blue-50 border-l-4 border-[#1D4ED8] px-4 py-3 text-[18px] font-extrabold text-[#0F172A]">
              {cfg.conclusion}
            </div>
          )}
        </div>
      );
    }

    case 'part1':
      return (
        <div className="flex flex-col justify-center gap-4 py-8">
          <div className="text-[18px] font-extrabold tracking-[0.12em] text-[#1D4ED8] uppercase">
            PHẦN 1
          </div>
          <h1 className="text-[36px] font-extrabold leading-[1.12] text-[#0F172A]">
            BIẾN VÀ LỆNH GÁN
          </h1>
          <div className="w-24 h-1.5 bg-[#1D4ED8] rounded-full" />
        </div>
      );

    case 'guide1':
      return (
        <div className="flex flex-col gap-4">
          <MobileSectionTitle>{DECK_CONFIG.worksheetGuides.guide1.slideTitle}</MobileSectionTitle>
          <MobileWorksheetTabs
            config={DECK_CONFIG.worksheetGuides.guide1}
            step={step}
            setStep={setStep}
            startTimer={props.startTimer}
            timerRemaining={props.timerRemaining}
            timerRunning={props.timerRunning}
            toggleTimer={props.toggleTimer}
            resetTimer={props.resetTimer}
          />
        </div>
      );

    case 'concept': {
      const bullets = [
        'Là tên của vùng nhớ dùng để lưu trữ dữ liệu.',
        'Giá trị có thể thay đổi khi chạy chương trình.',
        'Python tự xác định kiểu dữ liệu khi gán giá trị.'
      ];
      return (
        <div className="flex flex-col gap-4">
          <MobileSectionTitle>Khái niệm Biến</MobileSectionTitle>
          <MobileNotebookCard visible={showNotebookFrame}>
            <p className="text-[18px] font-extrabold text-[#1D4ED8] mb-3">Khái niệm biến:</p>
            <ul className="list-disc pl-5 space-y-3">
              {bullets.map((text, idx) => (
                <li
                  key={text}
                  className={`text-[18px] font-semibold leading-snug transition-opacity ${
                    step >= idx ? 'opacity-100 text-[#0F172A]' : 'opacity-25 text-slate-400'
                  }`}
                >
                  {text}
                </li>
              ))}
            </ul>
          </MobileNotebookCard>
        </div>
      );
    }

    case 'ram':
      return (
        <div className="flex flex-col gap-4">
          <MobileSectionTitle>Hộp vùng nhớ RAM &amp; Kiểu dữ liệu</MobileSectionTitle>
          <MobileRamLockerVisual step={step} setStep={setStep} />
        </div>
      );

    case 'assign1': {
      const isExpr = step >= 2;
      const mode = DECK_CONFIG.assignBasicModes[isExpr ? 1 : 0];
      const applied = step === 1 || step >= 3;
      return (
        <div className="flex flex-col gap-3.5">
          <MobileSectionTitle>Lệnh gán: Phải sang Trái</MobileSectionTitle>
          <MobileAssignmentVerticalVisual
            variant={isExpr ? 'expr' : 'chain'}
            mode={mode}
            applied={applied}
            onAdvance={() => setStep(step < 3 ? step + 1 : 0)}
          />
          <MobileNotebookCard visible={showNotebookFrame} compact>
            <p className="text-[15px] font-bold text-[#0F172A] leading-snug">
              {DECK_CONFIG.notebookFrameConfig.assignBasicNote}
            </p>
          </MobileNotebookCard>
        </div>
      );
    }

    case 'assign2': {
      const isUpdate = step >= 2;
      const mode = DECK_CONFIG.assignMultiModes[isUpdate ? 1 : 0];
      const parallelApplied = step >= 1;
      const updateStage = step <= 2 ? 1 : 2;
      const note = isUpdate
        ? DECK_CONFIG.notebookFrameConfig.assignMultiNotes.update
        : DECK_CONFIG.notebookFrameConfig.assignMultiNotes.parallel;
      return (
        <div className="flex flex-col gap-3.5">
          <MobileSectionTitle>Gán nhiều biến &amp; Gán cập nhật</MobileSectionTitle>
          <MobileAssignmentVerticalVisual
            variant={isUpdate ? 'update' : 'parallel'}
            mode={mode}
            applied={parallelApplied}
            updateStage={isUpdate ? (updateStage as 1 | 2) : 0}
            onAdvance={() => setStep(step < 3 ? step + 1 : 0)}
          />
          <MobileNotebookCard visible={showNotebookFrame} compact>
            <p className="text-[15px] font-bold text-[#0F172A] leading-snug">{note}</p>
          </MobileNotebookCard>
        </div>
      );
    }

    case 'rules': {
      const rules = [
        { num: '1', text: 'Chỉ gồm chữ cái Anh (A-Z, a-z), số 0-9 và dấu _.' },
        { num: '2', text: 'Không bắt đầu bằng chữ số.' },
        { num: '3', text: 'Phân biệt chữ HOA và chữ thường (true khác True).' }
      ];
      return (
        <div className="flex flex-col gap-4">
          <MobileSectionTitle>3 Quy tắc đặt tên biến</MobileSectionTitle>
          <MobileNotebookCard visible={showNotebookFrame}>
            <div className="space-y-3.5">
              {rules.map((r, idx) => (
                <div
                  key={r.num}
                  className={`flex items-start gap-3 transition-opacity ${
                    step >= idx ? 'opacity-100' : 'opacity-25'
                  }`}
                >
                  <span className="w-9 h-9 rounded-xl bg-[#1D4ED8] text-white font-mono text-[18px] font-extrabold flex items-center justify-center shrink-0">
                    {r.num}
                  </span>
                  <p className="text-[17px] font-semibold text-[#0F172A] leading-snug">{r.text}</p>
                </div>
              ))}
            </div>
          </MobileNotebookCard>
        </div>
      );
    }

    case 'keywords':
      return <MobileKeywordsSlide step={step} />;

    case 'ex1-names': {
      const showValid = step >= 1;
      const showInvalid = step >= 2;
      return (
        <div className="flex flex-col gap-3.5">
          <MobileSectionTitle>Bài tập: Phân loại tên biến</MobileSectionTitle>
          <div className="space-y-2.5">
            {DECK_CONFIG.exercise1Names.map((item) => {
              const reveal = (item.valid && showValid) || (!item.valid && showInvalid);
              return (
                <div
                  key={item.name}
                  className="rounded-2xl border border-slate-200 bg-white p-3.5 flex items-start gap-3"
                >
                  <span className="font-mono text-[18px] font-extrabold text-[#1D4ED8] pt-1">
                    {item.letter}.
                  </span>
                  <div className="flex-1 min-w-0">
                    <MobileIdentifierScanner value={item.name} compact revealStatus={reveal} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    case 'ex1-values':
      return <MobileEx1ValuesSlide step={step} setStep={setStep} />;

    case 'part2':
      return (
        <div className="flex flex-col justify-center gap-4 py-8">
          <div className="text-[18px] font-extrabold tracking-[0.12em] text-[#1D4ED8] uppercase">
            PHẦN 2
          </div>
          <h1 className="text-[36px] font-extrabold leading-[1.12] text-[#0F172A]">
            PHÉP TOÁN CƠ BẢN
          </h1>
          <div className="w-24 h-1.5 bg-[#1D4ED8] rounded-full" />
        </div>
      );

    case 'guide2':
      return (
        <div className="flex flex-col gap-4">
          <MobileSectionTitle>{DECK_CONFIG.worksheetGuides.guide2.slideTitle}</MobileSectionTitle>
          <MobileWorksheetTabs
            config={DECK_CONFIG.worksheetGuides.guide2}
            step={step}
            setStep={setStep}
            startTimer={props.startTimer}
            timerRemaining={props.timerRemaining}
            timerRunning={props.timerRunning}
            toggleTimer={props.toggleTimer}
            resetTimer={props.resetTimer}
          />
        </div>
      );

    case 'marbles':
      return (
        <div className="flex flex-col gap-4">
          <MobileSectionTitle>Chia khay bi: /, // và %</MobileSectionTitle>
          <MobileMarbleTray2x2 step={step} setStep={setStep} />
        </div>
      );

    case 'ops7':
      return <MobileOps7Slide step={step} setStep={setStep} showNotebookFrame={showNotebookFrame} />;

    case 'priority':
      return (
        <div className="flex flex-col gap-4">
          <MobileSectionTitle>Thứ tự ưu tiên phép toán</MobileSectionTitle>
          <MobilePriorityPyramid step={step} setStep={setStep} showNotebookFrame={showNotebookFrame} />
        </div>
      );

    case 'strings':
      return (
        <div className="flex flex-col gap-3.5">
          <MobileSectionTitle>Phép toán trên xâu (str)</MobileSectionTitle>
          <MobileStringTrainVisual step={step} setStep={setStep} />
          <MobileNotebookCard visible={showNotebookFrame} compact>
            <p className="text-[14px] font-bold text-[#0F172A] leading-snug">
              {DECK_CONFIG.notebookFrameConfig.stringsSummary}
            </p>
          </MobileNotebookCard>
        </div>
      );

    case 'ex2-expr':
      return <MobileEx2ExprSlide step={step} setStep={setStep} />;

    case 'quiz':
      return (
        <MobileQuizView
          group={DECK_CONFIG.quizGroups.practice}
          step={step}
          setStep={setStep}
          runShell={props.runShell}
          timerRemaining={props.timerRemaining}
          timerRunning={props.timerRunning}
          toggleTimer={props.toggleTimer}
          resetTimer={props.resetTimer}
          scannerOpen={props.scannerOpen}
          onOpenScanner={props.onOpenScanner}
          onCloseScanner={props.onCloseScanner}
          onOpenScoreboard={props.onOpenScoreboard}
          onOpenPrintModal={props.onOpenPrintModal}
          totalDesks={props.totalDesks}
          onChangeTotalDesks={props.onChangeTotalDesks}
          quizScanResults={props.quizScanResults}
          onUpdateQuizScanResults={props.onUpdateQuizScanResults}
          onClearQuizScanResults={props.onClearQuizScanResults}
        />
      );

    case 'time':
      return (
        <MobileQuizView
          group={DECK_CONFIG.quizGroups.application}
          step={step}
          setStep={setStep}
          runShell={props.runShell}
          timerRemaining={props.timerRemaining}
          timerRunning={props.timerRunning}
          toggleTimer={props.toggleTimer}
          resetTimer={props.resetTimer}
          scannerOpen={props.scannerOpen}
          onOpenScanner={props.onOpenScanner}
          onCloseScanner={props.onCloseScanner}
          onOpenScoreboard={props.onOpenScoreboard}
          onOpenPrintModal={props.onOpenPrintModal}
          totalDesks={props.totalDesks}
          onChangeTotalDesks={props.onChangeTotalDesks}
          quizScanResults={props.quizScanResults}
          onUpdateQuizScanResults={props.onUpdateQuizScanResults}
          onClearQuizScanResults={props.onClearQuizScanResults}
        />
      );

    case 'summary': {
      const bullets = [
        { lead: 'Biến & Lệnh gán:', text: 'Tên vùng nhớ; gán từ Phải sang Trái.' },
        { lead: 'Tên biến:', text: 'Chữ Anh, số, _; không đầu số; phân biệt hoa/thường.' },
        { lead: 'Phép toán:', text: 'Số (+ - * / // % **) và Xâu (+, *).' },
        { lead: 'Về nhà:', text: 'Viết tệp .py đổi giây & hình tròn; đọc Mục 3 – Từ khóa (SGK tr.95).' }
      ];
      return (
        <div className="flex flex-col gap-4">
          <MobileSectionTitle>Tổng kết &amp; Nhiệm vụ về nhà</MobileSectionTitle>
          <div className="space-y-2.5">
            {bullets.map((b) => (
              <div
                key={b.lead}
                className="rounded-2xl bg-white border border-slate-200 border-l-4 border-l-[#1D4ED8] p-3.5 text-[16px] font-semibold text-slate-800 leading-snug"
              >
                <strong className="text-[#1D4ED8] font-extrabold">{b.lead}</strong> {b.text}
              </div>
            ))}
          </div>
        </div>
      );
    }
  }
}
