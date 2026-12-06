import { motion } from 'framer-motion';
import { type SlideProps } from '../config/deckConfig';

export function Slide06VarConcept({ step }: SlideProps) {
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
      className="flex-1 flex flex-col justify-between gap-10"
    >
      <h1 className="text-[40px] md:text-[68px] font-extrabold leading-[1.12] text-slate-900 pb-5 border-b border-slate-200">
        Khái niệm Biến
      </h1>

      <div className="flex-1 flex flex-col justify-center gap-8">
        <p className="text-[32px] md:text-[54px] font-extrabold text-blue-700 leading-[1.2]">
          Khái niệm biến:
        </p>

        <ul className="list-disc pl-16 space-y-9">
          {bullets.map((text, idx) => (
            <li
              key={text}
              className={`text-[28px] md:text-[52px] font-semibold leading-[1.35] transition-opacity duration-200 ${
                step >= idx ? 'opacity-100 text-slate-900' : 'opacity-20 text-slate-400'
              }`}
            >
              {text}
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}
