import { TrashBinSvg } from './SvgAssets';

// rác văng ra khi bật nắp
const TRASH = {
  recycle: ['🍾', '🥫', '📦'],
  organic: ['🍌', '🍎', '🥬'],
  inorganic: ['🍬', '🥤', '🛍️'],
  ewaste: ['🔋', '📱', '🔌'],
};

/** Trang đầu: tiêu đề, nút vào menu, hàng thùng rác. */
export default function StartScreen({ onEnter, t, lang = 'vi' }) {
  return (
    <main className="flex h-[100dvh] w-full select-none flex-col items-center [justify-content:safe_center] gap-[4dvh] overflow-y-auto bg-[#FFFDF5] px-5 pb-6 pt-20 text-center transition-colors [&>*]:shrink-0 dark:bg-slate-900">
      <header className="max-w-xl">
        <h1 className="text-[clamp(1.7rem,min(8vw,7dvh),3.5rem)] font-black leading-tight text-slate-800 dark:text-slate-100">
          {t?.appTitle || 'TRẠM GIẢI PHÁP:'}
          <span className="block text-emerald-600 dark:text-emerald-400">{t?.appSubtitle || 'PHÂN LOẠI TỐC ĐỘ'}</span>
        </h1>
      </header>

      <button type="button" className="btn-start w-full max-w-md sm:max-w-lg" onClick={onEnter}>
        {t?.startWelcome || 'BẮT ĐẦU'}
      </button>

      <div className="flex w-full max-w-md flex-col items-center gap-3 rounded-3xl border-2 border-emerald-100 bg-white/95 p-4 shadow-md sm:max-w-lg dark:border-slate-700 dark:bg-slate-800/90">
        <div className="flex items-end justify-center gap-2">
          {['recycle', 'organic', 'inorganic', 'ewaste'].map((c) => (
            // chuột: rê vào là bay; cảm ứng và bàn phím: chạm/Enter. Hết animation thì gỡ class để bay lại được.
            <button
              key={c}
              type="button"
              aria-label={`${lang === 'en' ? 'Pop the lid' : 'Bật nắp thùng'}: ${t?.bins?.[c] || c}`}
              onPointerEnter={(e) => e.pointerType === 'mouse' && e.currentTarget.classList.add('lid-fly')}
              onClick={(e) => e.currentTarget.classList.add('lid-fly')}
              onAnimationEnd={(e) => e.currentTarget.classList.remove('lid-fly')}
              className="relative cursor-pointer rounded-xl"
            >
              <TrashBinSvg category={c} className="h-[12dvh] max-h-28 w-auto" />
              {TRASH[c].map((emoji, i) => (
                <span key={emoji} aria-hidden="true" className="bin-trash" style={{ '--dx': `${(i - 1) * 34 + 6}px`, '--up': `${-18 - (i % 2) * 22}%` }}>
                  {emoji}
                </span>
              ))}
            </button>
          ))}
        </div>
        <p className="font-bold text-slate-600 dark:text-slate-300">
          {lang === 'en' ? 'Sort it right, keep our school green.' : 'Bỏ đúng thùng, giữ trường mình xanh.'}
        </p>
      </div>
    </main>
  );
}
