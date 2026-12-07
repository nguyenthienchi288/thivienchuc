import { motion } from 'framer-motion';
import { type SlideProps } from '../config/deckConfig';
import { NotebookFrame } from '../components/NotebookFrame';

export function Slide10NamingRules({ step, showNotebookFrame }: SlideProps) {
  const rules = [
    { num: '1', text: 'Chỉ gồm chữ cái Anh (A-Z, a-z), số 0-9 và dấu _.' },
    { num: '2', text: 'Không bắt đầu bằng chữ số.' },
    { num: '3', text: 'Phân biệt chữ HOA và chữ thường (true khác True).' }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 min-h-0 flex flex-col justify-between gap-8"
    >
      <h1 className="text-[68px] [.mobile-stage_&]:text-[34px] font-extrabold leading-[1.12] text-slate-900 pb-5 border-b border-slate-200">
        3 Quy tắc đặt tên biến
      </h1>

      <div className="flex-1 flex flex-col justify-center">
        <NotebookFrame variant="block" visible={showNotebookFrame} className="w-full">
          <div className="flex flex-col gap-8 [.mobile-stage_&]:gap-5">
            {rules.map((r, idx) => (
              <div
                key={r.num}
                className={`flex items-baseline gap-8 [.mobile-stage_&]:gap-4 transition-opacity duration-200 ${
                  step >= idx ? 'opacity-100' : 'opacity-20'
                }`}
              >
                <span className="w-20 h-20 [.mobile-stage_&]:w-12 [.mobile-stage_&]:h-12 rounded-2xl bg-blue-700 text-white font-mono text-[52px] [.mobile-stage_&]:text-[24px] font-extrabold flex items-center justify-center shrink-0">
                  {r.num}
                </span>
                <p className="text-[52px] [.mobile-stage_&]:text-[22px] font-semibold leading-[1.32] text-slate-900">
                  {r.text}
                </p>
              </div>
            ))}
          </div>
        </NotebookFrame>
      </div>
    </motion.div>
  );
}
