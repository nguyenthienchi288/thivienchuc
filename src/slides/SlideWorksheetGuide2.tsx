import { motion } from 'framer-motion';
import { type SlideProps } from '../config/deckConfig';
import { WorksheetLayoutVisual } from '../components/visuals/WorksheetLayoutVisual';

export function SlideWorksheetGuide2({ step, setStep }: SlideProps) {
  const revealed = step >= 1;
  const tasks = [
    { lead: 'NV 1 (3đ):', text: 'Tính /, //, %, **' },
    { lead: 'NV 2 (4đ):', text: 'Đúng/Sai biểu thức' },
    { lead: 'NV 3 (3đ):', text: 'Phép toán xâu +, *' }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 flex flex-col justify-between gap-5"
    >
      <h1 className="text-[34px] md:text-[58px] font-extrabold leading-[1.12] text-slate-900 pb-4 border-b border-slate-200">
        Hướng dẫn Phiếu học tập số 2 (Mặt 2)
      </h1>

      <WorksheetLayoutVisual
        faceLabel="MẶT 2"
        sgkRef="SGK trang 93–94"
        reminderText="Lật sang Mặt 2 tờ phiếu của bàn"
      />

      <div
        onClick={() => setStep(revealed ? 0 : 1)}
        className={`cursor-pointer flex flex-col gap-3 transition-opacity duration-200 ${
          revealed ? 'opacity-100' : 'opacity-15'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-[24px] md:text-[38px] font-extrabold text-slate-600 leading-none">
            3 nhiệm vụ Mặt 2 — Thang điểm 10
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {tasks.map((t) => (
            <div
              key={t.lead}
              className="rounded-2xl border-2 border-slate-300 border-l-8 border-l-blue-700 bg-slate-50 px-6 py-4 flex flex-col gap-1 justify-center"
            >
              <span className="text-[24px] md:text-[44px] font-extrabold text-blue-700 leading-[1.18]">
                {t.lead}
              </span>
              <span className="text-[24px] md:text-[44px] font-bold text-slate-900 leading-[1.18]">
                {t.text}
              </span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
