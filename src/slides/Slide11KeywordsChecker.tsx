import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { DECK_CONFIG, type SlideProps } from '../config/deckConfig';
import { IdentifierScannerVisual } from '../components/visuals/IdentifierScannerVisual';

export function Slide11KeywordsChecker({ step }: SlideProps) {
  const [nameInput, setNameInput] = useState('_name');

  useEffect(() => {
    if (step === 1) setNameInput('global');
  }, [step]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 flex flex-col justify-between gap-8"
    >
      <h1 className="text-[38px] md:text-[64px] font-extrabold leading-[1.12] text-slate-900 pb-5 border-b border-slate-200">
        Từ khóa &amp; Kiểm tra tên biến
      </h1>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        {/* Left: 10 Common Keywords at 50px */}
        <div className="flex flex-col gap-6">
          <h2 className="text-[30px] md:text-[52px] font-bold text-slate-900">
            Từ khóa thường gặp
          </h2>
          <div className="grid grid-cols-2 gap-4">
            {DECK_CONFIG.commonKeywords.map((kw) => (
              <button
                key={kw}
                type="button"
                onClick={() => setNameInput(kw)}
                className={`font-mono text-[26px] md:text-[50px] font-bold py-2.5 px-5 rounded-xl border-2 text-center transition-colors leading-tight ${
                  nameInput === kw
                    ? 'bg-blue-700 text-white border-blue-700'
                    : 'bg-blue-50 text-blue-700 border-blue-200 hover:border-blue-700'
                }`}
              >
                {kw}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Scanner Visual + Live Input */}
        <div className="md:border-l md:border-slate-200 md:pl-12 flex flex-col gap-7">
          <h2 className="text-[30px] md:text-[52px] font-bold text-slate-900">
            Máy quét kiểm tra tên biến
          </h2>

          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Nhập tên biến..."
            className="w-full font-mono text-[28px] md:text-[52px] font-bold px-6 py-4 border-2 border-slate-300 focus:border-blue-700 rounded-2xl outline-none bg-white text-slate-900"
          />

          <IdentifierScannerVisual value={nameInput} revealStatus />
        </div>
      </div>
    </motion.div>
  );
}
