import { motion } from 'framer-motion';
import { type SlideProps } from '../config/deckConfig';
import { NotebookFrame } from '../components/NotebookFrame';

export function Slide06VarConcept({ step, showNotebookFrame }: SlideProps) {
  const bullets = [
    'Là tên của vùng nhớ dùng để lưu trữ dữ liệu.',
    'Giá trị có thể thay đổi khi chạy chương trình.',
    'Python tự xác định kiểu dữ liệu khi gán giá trị.'
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 min-h-0 flex flex-col justify-between gap-8"
    >
      <h1 className="text-[68px] [.mobile-stage_&]:text-[34px] font-extrabold leading-[1.12] text-slate-900 pb-5 border-b border-slate-200">
        Khái niệm Biến
      </h1>

      <div className="flex-1 flex flex-col justify-center">
        <NotebookFrame variant="block" visible={showNotebookFrame} className="w-full">
          <p className="text-[54px] [.mobile-stage_&]:text-[28px] font-extrabold text-blue-700 leading-[1.2] mb-7">
            Khái niệm biến:
          </p>

          <ul className="list-disc pl-14 [.mobile-stage_&]:pl-6 space-y-8 [.mobile-stage_&]:space-y-4">
            {bullets.map((text, idx) => (
              <li
                key={text}
                className={`text-[52px] [.mobile-stage_&]:text-[24px] font-semibold leading-[1.32] transition-opacity duration-200 ${
                  step >= idx ? 'opacity-100 text-slate-900' : 'opacity-20 text-slate-400'
                }`}
              >
                {text}
              </li>
            ))}
          </ul>
        </NotebookFrame>
      </div>
    </motion.div>
  );
}
