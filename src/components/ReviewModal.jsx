import { useState } from 'react';
import Modal from './Modal';
import { PLASTIC_INFO } from '../data/plasticInfo';
import { soundManager } from '../utils/sound';

/** Ôn lại các món vừa sai: đúng thì qua món, sai thì xem lý do và món đó quay lại cuối hàng. */
export default function ReviewModal({ items, categories, onClose, t, lang = 'vi' }) {
  const [queue, setQueue] = useState(items);
  const [answer, setAnswer] = useState(null); // null | true | false
  const L = (vi, en) => (lang === 'en' ? en : vi);
  const item = queue[0];
  const info = item && PLASTIC_INFO[item.id];

  const pick = (category) => {
    const ok = category === item.category;
    if (ok) soundManager.playCorrect(0);
    else soundManager.playWrong();
    setAnswer(ok);
  };
  const next = () => {
    setQueue(([head, ...rest]) => (answer ? rest : [...rest, head]));
    setAnswer(null);
  };
  const close = (e) => e.currentTarget.closest('dialog').close();

  return (
    <Modal label={L('Ôn lại món sai', 'Review mistakes')} onClose={onClose} className="w-full max-w-md p-3">
      <div className="max-h-[85dvh] overflow-y-auto rounded-3xl bg-white p-4 text-center text-slate-800 shadow-xl dark:bg-slate-800 dark:text-slate-100">
        <div className="flex items-center justify-between">
          <span className="text-sm font-extrabold text-slate-500 dark:text-slate-400">
            {L(`Còn ${queue.length} món`, `${queue.length} left`)}
          </span>
          <button type="button" autoFocus onClick={close} aria-label={L('Đóng', 'Close')} className="h-11 w-11 rounded-full text-lg font-black">
            ✕
          </button>
        </div>

        {!item ? (
          <>
            <p className="my-4 text-2xl font-black text-emerald-600">✅ {L('Đã nắm hết rồi!', 'All mastered!')}</p>
            <button type="button" onClick={close} className="min-h-12 w-full rounded-full bg-emerald-600 font-black text-white">
              {L('Xong', 'Done')}
            </button>
          </>
        ) : (
          <>
            <div className="text-6xl">{item.emoji}</div>
            <p className="mb-3 text-xl font-black">{lang === 'en' ? item.nameEn : item.name}</p>
            {answer === null ? (
              <div className="grid grid-cols-2 gap-2">
                {categories.map((c) => (
                  <button key={c} type="button" onClick={() => pick(c)} className="min-h-12 rounded-2xl border-2 border-slate-300 font-extrabold active:scale-95 dark:border-slate-600">
                    {t?.bins?.[c] || c}
                  </button>
                ))}
              </div>
            ) : (
              <div role="status">
                <p className={`rounded-2xl px-3 py-2 font-bold ${answer ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'}`}>
                  {answer ? L('✅ Đúng rồi! ', '✅ Correct! ') : L('❌ Chưa đúng. ', '❌ Not yet. ')}
                  {lang === 'en' ? item.wrongHintEn : item.wrongHint}
                </p>
                {info && (
                  <p className="mt-2 rounded-2xl bg-amber-50 px-3 py-2 text-left text-sm font-semibold text-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
                    {info[0] && <strong className="mr-1">{L('Nhựa', 'Plastic')} {info[0]}.</strong>}
                    🧼 {lang === 'en' ? info[2] : info[1]}
                  </p>
                )}
                <button type="button" onClick={next} className="mt-3 min-h-12 w-full rounded-full bg-emerald-600 font-black text-white">
                  {L('Tiếp tục', 'Next')}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}
