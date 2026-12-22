import { useEffect, useMemo, useState } from 'react';
import ReviewModal from './ReviewModal';
import { LEVELS } from '../hooks/useGameEngine';
import { getRankByScore } from '../data/ranks';
import { DEMO_ID } from '../config';

const IDLE_MS = 30000;
const CONFETTI_COLORS = ['#10B981', '#FACC15', '#38BDF8', '#FB923C', '#FB7185', '#A3E635'];

export default function ResultScreen({ score, correctCount, onRestart, onHome, onIdle, studentId, mistakes = [], t, lang = 'vi', level = 'normal' }) {
  const rank = getRankByScore(score, lang);
  const [review, setReview] = useState(false);

  // Kiosk: không ai chạm trong IDLE_MS thì về màn đầu cho người kế tiếp
  useEffect(() => {
    if (review) return undefined; // đang đọc phần ôn thì không tự về
    let timer;
    const arm = () => {
      clearTimeout(timer);
      timer = setTimeout(onIdle, IDLE_MS);
    };
    arm();
    const events = ['pointerdown', 'keydown'];
    events.forEach((e) => window.addEventListener(e, arm));
    return () => {
      clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, arm));
    };
  }, [onIdle, review]);
  // Kỷ lục lưu cục bộ; state giữ giá trị cũ để huy hiệu không biến mất sau khi ghi
  const [prevBest] = useState(() => {
    try { return Number(localStorage.getItem(`best_score_${level}`)) || 0; } catch { return 0; }
  });
  const isRecord = studentId !== DEMO_ID && score > prevBest; // lượt demo không tính kỷ lục
  useEffect(() => {
    if (isRecord) try { localStorage.setItem(`best_score_${level}`, String(score)); } catch { /* bỏ qua: chế độ riêng tư */ }
  }, [isRecord, score, level]);
  const confetti = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        left: Math.random() * 100,
        width: 6 + Math.random() * 6,
        round: i % 3 === 0,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        style: {
          '--delay': `${Math.random() * 1.2}s`,
          '--dur': `${2.4 + Math.random() * 1.8}s`,
          '--drift': `${(Math.random() - 0.5) * 160}px`,
          '--spin': `${(Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 540)}deg`,
        },
      })),
    [],
  );

  return (
    <main className="result-screen relative flex h-[100dvh] w-full select-none flex-col items-center [justify-content:safe_center] gap-[2.2dvh] overflow-y-auto bg-[#FFFDF5] px-4 pb-6 pt-14 [&>*:not([aria-hidden])]:shrink-0 text-center transition-colors dark:bg-slate-900">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {confetti.map((c, i) => (
          <span
            key={i}
            className="animate-confetti absolute -top-4"
            style={{
              ...c.style,
              left: `${c.left}%`,
              width: c.width,
              height: c.round ? c.width : c.width * 1.6,
              background: c.color,
              borderRadius: c.round ? '9999px' : '2px',
            }}
          />
        ))}
      </div>

      <header className="relative z-10">
        <div className="animate-combo-pop text-[clamp(3rem,10dvh,5rem)] leading-none">{rank.badgeEmoji}</div>
        <p className="mt-1 text-sm font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
          {t?.yourRankTitle || 'Danh hiệu của bạn'}
        </p>
        <h1 className="text-[clamp(1.5rem,6vw,2.6rem)] font-black leading-tight text-emerald-600 dark:text-emerald-400">
          {rank.title}
        </h1>
        <p className="mx-auto mt-1 max-w-md text-[clamp(0.9rem,3.6vw,1.1rem)] font-semibold text-slate-600 dark:text-slate-300">
          {rank.subtitle}
        </p>
      </header>

      <dl className="relative z-10 grid w-full max-w-md grid-cols-2 gap-3 sm:max-w-lg">
        <div className="rounded-2xl border border-emerald-100 bg-white/95 py-2 shadow-md transition-colors dark:border-slate-700 dark:bg-slate-800/90">
          <dt className="text-xs font-bold text-slate-500 dark:text-slate-400">{t?.totalScore || 'Tổng điểm'}</dt>
          <dd className="text-[clamp(1.8rem,7vw,2.6rem)] font-black leading-tight tabular-nums text-emerald-600 dark:text-emerald-400">
            {score}
          </dd>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-white/95 py-2 shadow-md transition-colors dark:border-slate-700 dark:bg-slate-800/90">
          <dt className="text-xs font-bold text-slate-500 dark:text-slate-400">{t?.correctCount || 'Phân loại đúng'}</dt>
          <dd className="text-[clamp(1.8rem,7vw,2.6rem)] font-black leading-tight tabular-nums text-sky-600 dark:text-sky-400">
            {correctCount}
            <span className="ml-1 text-base font-bold text-slate-500 dark:text-slate-400">{t?.itemsUnit || 'món'}</span>
          </dd>
        </div>
      </dl>
      <p className="relative z-10 -mt-1 text-sm font-extrabold text-amber-600 dark:text-amber-300">
        {isRecord ? (t?.newRecord || '🎉 Kỷ lục mới!') : `${t?.bestScore || 'Kỷ lục'}: ${prevBest}`}
        {studentId && <span className="ml-2">· MHS: {studentId}</span>}
      </p>

      {mistakes.length > 0 && (
        <section className="relative z-10 w-full max-w-md text-left sm:max-w-lg" aria-label={t?.mistakesTitle}>
          <h2 className="mb-1 text-sm font-extrabold text-slate-600 dark:text-slate-300">{t?.mistakesTitle || 'Cần nhớ'}</h2>
          <ul className="flex flex-wrap gap-1.5">
            {mistakes.slice(0, 4).map((m) => (
              <li key={m.id} className="flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 py-1 pl-2 pr-3 text-xs font-bold text-slate-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-slate-200">
                <span className="text-lg leading-none">{m.emoji}</span>
                <span>{lang === 'en' ? m.nameEn : m.name} → <strong className="text-emerald-700 dark:text-emerald-400">{t?.bins?.[m.category]}</strong></span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <button
        type="button"
        onClick={onRestart}
        className="relative z-10 min-h-16 w-full max-w-md rounded-full bg-emerald-500 px-8 py-4 text-[clamp(1.2rem,5vw,1.6rem)] font-black text-white shadow-[0_8px_0_#047857] transition hover:bg-emerald-600 active:translate-y-1.5 active:shadow-[0_2px_0_#047857] sm:max-w-lg"
      >
        🔄 {t?.playAgain || 'Chơi lại'}
      </button>
      <div className="relative z-10 mt-2 flex w-full max-w-md flex-col gap-2 sm:max-w-lg sm:flex-row">
        {mistakes.length > 0 && (
          <button type="button" onClick={() => setReview(true)} className="min-h-12 flex-1 rounded-full border-2 border-amber-400 bg-amber-100 px-4 font-extrabold text-amber-900 active:scale-95 dark:bg-amber-950/70 dark:text-amber-200">
            🧠 {lang === 'en' ? `Review ${mistakes.length} mistakes` : `Ôn lại ${mistakes.length} món sai`}
          </button>
        )}
        <button type="button" onClick={onHome} className="min-h-12 flex-1 rounded-full border-2 border-slate-300 bg-white px-4 font-extrabold text-slate-700 active:scale-95 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200">
          🏠 {lang === 'en' ? 'Home' : 'Về trang chủ'}
        </button>
      </div>
      {review && (
        <ReviewModal items={mistakes} categories={LEVELS[level].categories} onClose={() => setReview(false)} t={t} lang={lang} />
      )}
    </main>
  );
}
