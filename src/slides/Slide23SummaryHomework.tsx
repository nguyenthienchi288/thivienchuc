import { motion } from 'framer-motion';

export function Slide23SummaryHomework() {
  const bullets = [
    { lead: 'Biến & Lệnh gán:', text: 'Tên vùng nhớ; gán Phải sang Trái.' },
    { lead: 'Tên biến:', text: 'Chữ Anh, số, _; không đầu số; tránh từ khóa.' },
    { lead: 'Phép toán:', text: 'Số (+ - * / // % **) và Xâu (+, *).' },
    { lead: 'Về nhà:', text: 'Viết tệp .py hình tròn; đọc trước Bài 18.' }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 flex flex-col justify-between gap-10"
    >
      <h1 className="text-[40px] md:text-[66px] font-extrabold leading-[1.12] text-slate-900 pb-5 border-b border-slate-200">
        Tổng kết &amp; Nhiệm vụ về nhà
      </h1>

      <div className="flex-1 flex flex-col justify-center">
        <ul className="list-disc pl-12 space-y-8">
          {bullets.map((b) => (
            <li key={b.lead} className="text-[28px] md:text-[52px] font-semibold leading-[1.32] text-slate-800">
              <strong className="text-blue-700">{b.lead}</strong> {b.text}
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}
