import { useState } from 'react';
import Modal from './Modal';
import MemoryGame, { Triangle } from './MemoryGame';
import { PLASTIC_CODES, PLASTIC_INFO } from '../data/plasticInfo';
import { WASTE_ITEMS } from '../data/wasteItems';
import { soundManager } from '../utils/sound';

const ROUNDS = 5;
const QUIZ_POOL = WASTE_ITEMS.map((item) => ({ item, n: Number(PLASTIC_INFO[item.id]?.[0]?.match(/#(\d)/)?.[1]) })).filter((q) => q.n && !/PVC|PLA/.test(q.item.name)); // tên đã chứa đáp án thì không đố
const newQuiz = () => [...QUIZ_POOL].sort(() => Math.random() - 0.5).slice(0, ROUNDS);

function CodeCard({ data, t, lang }) {
  const [examples, tip] = data[lang] || data.vi;
  return (
    <div className="rounded-2xl border-2 p-3 text-left" style={{ borderColor: data.color }}>
      <p className="text-lg font-black">
        {lang === 'en' ? 'No.' : 'Số'} {data.n} · {data.code}
      </p>
      <p className="font-bold">{examples}</p>
      <p className="mt-1 text-sm font-semibold text-slate-600 dark:text-slate-300">{tip}</p>
      <p className="mt-2 font-black text-emerald-700 dark:text-emerald-400">🗑️ {t?.bins?.[data.bin]}</p>
    </div>
  );
}

/** "Soi đáy chai": tra cứu 7 mã nhựa và đố nhanh món này số mấy. */
export default function PlasticModal({ onClose, t, lang = 'vi' }) {
  const L = (vi, en) => (lang === 'en' ? en : vi);
  const [open, setOpen] = useState(null); // mã đang xem
  const [quiz, setQuiz] = useState(null); // null = đang tra cứu
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [memory, setMemory] = useState(false);
  const question = quiz?.[index];

  const start = () => {
    setQuiz(newQuiz());
    setIndex(0);
    setPicked(null);
    setScore(0);
  };
  const answer = (n) => {
    if (n === question.n) {
      soundManager.playCorrect(0);
      setScore((s) => s + 1);
    } else soundManager.playWrong();
    setPicked(n);
  };

  const codes = (onPick) => (
    <div className="grid grid-cols-4 gap-2">
      {PLASTIC_CODES.map((c) => (
        <button
          key={c.n}
          type="button"
          onClick={() => onPick(c.n)}
          aria-label={`${c.n} ${c.code}`}
          aria-pressed={!quiz && open === c.n}
          className={`flex min-h-16 flex-col items-center rounded-2xl border-2 py-1 text-xs font-black active:scale-95 ${!quiz && open === c.n ? 'border-amber-400 bg-amber-100 dark:bg-amber-950/60' : 'border-slate-200 dark:border-slate-600'}`}
        >
          <Triangle n={c.n} color={c.color} />
          {c.code}
        </button>
      ))}
    </div>
  );
  const primary = 'mt-3 min-h-12 w-full rounded-full bg-emerald-600 font-black text-white active:scale-95';

  return (
    <Modal label={L('Soi đáy chai', 'Check the bottom')} onClose={onClose} className="w-full max-w-md p-3">
      <div className="max-h-[88dvh] overflow-y-auto rounded-3xl bg-white p-4 text-center text-slate-800 shadow-xl dark:bg-slate-800 dark:text-slate-100">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-lg font-black">🔎 {L('Soi đáy chai', 'Check the bottom')}</h2>
          <button type="button" autoFocus onClick={(e) => e.currentTarget.closest('dialog').close()} aria-label={L('Đóng', 'Close')} className="h-11 w-11 rounded-full text-lg font-black">
            ✕
          </button>
        </div>

        {memory && <MemoryGame t={t} lang={lang} onBack={() => setMemory(false)} />}

        {!quiz && !memory && (
          <>
            <p className="mb-3 text-sm font-bold text-slate-600 dark:text-slate-300">
              {L('Lật đáy chai, tìm số trong tam giác rồi bấm số đó.', 'Flip the bottle, find the number in the triangle, tap it.')}
            </p>
            {codes(setOpen)}
            {open && <div className="mt-3" role="status"><CodeCard data={PLASTIC_CODES[open - 1]} t={t} lang={lang} /></div>}
            <button type="button" onClick={start} className={primary}>
              🎯 {L(`Đố nhanh ${ROUNDS} câu`, `${ROUNDS}-question quiz`)}
            </button>
            <button type="button" onClick={() => setMemory(true)} className="mt-2 min-h-12 w-full rounded-full border-2 border-emerald-600 font-black text-emerald-700 active:scale-95 dark:text-emerald-300">
              🃏 {L('Lật thẻ ghép cặp', 'Flip and match')}
            </button>
          </>
        )}

        {question && (
          <>
            <p className="text-sm font-extrabold text-slate-500 dark:text-slate-400">{L('Câu', 'Question')} {index + 1}/{ROUNDS}</p>
            <div className="text-6xl">{question.item.emoji}</div>
            <p className="mb-3 text-lg font-black">
              {lang === 'en' ? question.item.nameEn : question.item.name}: {L('nhựa số mấy?', 'which number?')}
            </p>
            {picked === null ? (
              codes(answer)
            ) : (
              <div role="status">
                <p className={`mb-2 font-black ${picked === question.n ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {picked === question.n ? L('✅ Đúng rồi!', '✅ Correct!') : L(`❌ Chưa đúng, là số ${question.n}.`, `❌ Not quite, it is ${question.n}.`)}
                </p>
                <CodeCard data={PLASTIC_CODES[question.n - 1]} t={t} lang={lang} />
                <button type="button" onClick={() => { setPicked(null); setIndex((i) => i + 1); }} className={primary}>
                  {L('Tiếp tục', 'Next')}
                </button>
              </div>
            )}
          </>
        )}

        {quiz && !question && (
          <>
            <p className="my-4 text-2xl font-black text-emerald-600">🎉 {L(`Đúng ${score}/${ROUNDS} câu`, `${score}/${ROUNDS} correct`)}</p>
            <button type="button" onClick={start} className={primary}>🔄 {L('Đố lại', 'Try again')}</button>
            <button type="button" onClick={() => setQuiz(null)} className="mt-2 min-h-12 w-full rounded-full border-2 border-slate-300 font-extrabold dark:border-slate-600">
              {L('Xem lại 7 loại nhựa', 'Back to the 7 types')}
            </button>
          </>
        )}
      </div>
    </Modal>
  );
}
