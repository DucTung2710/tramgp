import { useEffect, useState } from 'react';
import { useItemDrag } from '../hooks/useItemDrag';
import { TrashBinSvg } from './SvgAssets';
import HeaderControls from './HeaderControls';

const BINS = [
  {
    category: 'recycle',
    key: 'recycle',
    text: 'text-sky-700 dark:text-sky-300',
    soft: 'bg-sky-50 dark:bg-sky-950/40 border-sky-300 dark:border-sky-800',
  },
  {
    category: 'organic',
    key: 'organic',
    text: 'text-emerald-700 dark:text-emerald-300',
    soft: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800',
  },
  {
    category: 'inorganic',
    key: 'inorganic',
    text: 'text-orange-700 dark:text-orange-300',
    soft: 'bg-orange-50 dark:bg-orange-950/40 border-orange-300 dark:border-orange-800',
  },
  {
    category: 'ewaste',
    key: 'ewaste',
    text: 'text-violet-700 dark:text-violet-300',
    soft: 'bg-violet-50 dark:bg-violet-950/40 border-violet-300 dark:border-violet-800',
  },
];

const STARS = [
  { tx: '-34px', ty: '-22px' },
  { tx: '36px', ty: '-18px' },
  { tx: '-26px', ty: '22px' },
  { tx: '30px', ty: '24px' },
  { tx: '0px', ty: '-34px' },
];

export default function GameplayScreen({
  timeLeft,
  totalTime = 30,
  categories,
  score,
  streak,
  currentItem,
  isShaking,
  wrongToast,
  feedback,
  onSelectBin,
  onBack,
  autoAnswer = false,
  lang = 'vi',
  onToggleLang,
  theme = 'light',
  onToggleTheme,
  t,
}) {
  // Chế độ demo: tự chọn đúng thùng cho từng món cho tới hết giờ
  const [auto, setAuto] = useState(false);
  useEffect(() => {
    if (!auto || !currentItem) return undefined;
    const id = setTimeout(() => onSelectBin(currentItem.category), 400);
    return () => clearTimeout(id);
  }, [auto, currentItem, onSelectBin]);

  const { binRefs, isDragging, hoveredBin, selectBin, pointerHandlers } = useItemDrag(
    currentItem?.id,
    onSelectBin,
  );
  const isUrgent = timeLeft <= 5;
  const isCombo = streak >= 3;

  const itemName =
    lang === 'en' && currentItem?.nameEn ? currentItem.nameEn : currentItem?.name;

  const toastMessage =
    lang === 'en'
      ? wrongToast?.messageEn || feedback?.hintEn || wrongToast?.message || feedback?.hint
      : wrongToast?.messageVi || wrongToast?.message || feedback?.hintVi || feedback?.hint;

  const toastKey = wrongToast?.id || feedback?.id;

  const floatColor =
    feedback?.type === 'wrong'
      ? 'text-rose-600 dark:text-rose-400'
      : feedback?.points > 10
        ? 'text-amber-500 dark:text-amber-400'
        : 'text-emerald-600 dark:text-emerald-400';

  return (
    <main
      className={`gameplay-screen flex h-[100dvh] w-full select-none flex-col overflow-hidden bg-[#FFFDF5] transition-colors dark:bg-slate-900 ${
        isShaking ? 'animate-shake' : ''
      }`}
    >
      {/* Top Header: Row 1 = Status & Controls, Row 2 = 3 HUD Cards */}
      <header className="mx-auto w-full max-w-3xl px-2.5 pb-2 pt-2 sm:px-4 sm:pt-2.5">
        <div className="mb-1.5 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-black tracking-wide text-emerald-600 dark:text-emerald-400">
            {/* bỏ ngang ván: không tính điểm, không gửi lên Sheet */}
            <button type="button" onClick={onBack} className="min-h-11 rounded-full border-2 border-emerald-200 bg-white px-4 text-sm font-black text-emerald-800 active:scale-95 dark:border-slate-600 dark:bg-slate-800 dark:text-emerald-300">
              ← {lang === 'en' ? 'Back' : 'Trở về'}
            </button>
            <span className="hidden sm:inline-block font-extrabold text-slate-500 dark:text-slate-400">
              {t?.appSubtitle || 'PHÂN LOẠI TỐC ĐỘ'}
            </span>
            {autoAnswer && (
              <button
                type="button"
                onClick={() => setAuto((a) => !a)}
                aria-pressed={auto}
                className={`min-h-9 rounded-full border-2 px-3 text-xs font-extrabold normal-case tracking-normal transition active:scale-95 ${
                  auto
                    ? 'border-amber-400 bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-200'
                    : 'border-slate-300 bg-white text-slate-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                🤖 Auto answer{auto ? ': ON' : ''}
              </button>
            )}
          </div>

          <HeaderControls
            lang={lang}
            onToggleLang={onToggleLang}
            theme={theme}
            onToggleTheme={onToggleTheme}
            t={t}
          />
        </div>

        {/* 3 HUD Cards (full width, symmetrical) */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-3">
          <div
            className={`flex flex-col items-center justify-center rounded-2xl border px-2 py-1.5 shadow-md transition-colors ${
              isUrgent
                ? 'border-rose-200 bg-rose-50 dark:border-rose-900/80 dark:bg-rose-950/60'
                : 'border-emerald-100 bg-white/95 dark:border-slate-700 dark:bg-slate-800/90'
            }`}
            role="timer"
            aria-live="off"
          >
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {t?.timeLabel || 'Thời gian'}
            </span>
            <span
              className={`text-[clamp(1.4rem,6vw,2.2rem)] font-black leading-none tabular-nums ${
                isUrgent ? 'animate-urgent text-rose-600 dark:text-rose-400' : 'text-slate-800 dark:text-slate-100'
              }`}
            >
              {Math.max(0, Math.ceil(timeLeft))}
              {t?.secondsSuffix || 's'}
            </span>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
              <div
                className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${
                  isUrgent ? 'bg-rose-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.max(0, (timeLeft / totalTime) * 100)}%` }}
              />
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl border border-emerald-100 bg-white/95 px-2 py-1.5 shadow-md transition-colors dark:border-slate-700 dark:bg-slate-800/90">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {t?.scoreLabel || 'Điểm'}
            </span>
            <span className="text-[clamp(1.4rem,6vw,2.2rem)] font-black leading-none tabular-nums text-emerald-600 dark:text-emerald-400">
              {score}
            </span>
          </div>

          <div
            className={`relative flex flex-col items-center justify-center rounded-2xl border px-1 py-1.5 shadow-md transition-colors sm:px-2 ${
              isCombo
                ? 'border-amber-300 bg-linear-to-br from-yellow-300 to-orange-400 text-white shadow-[0_0_22px_rgba(250,204,21,0.65)]'
                : 'border-emerald-100 bg-white/95 text-slate-500 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-400'
            }`}
          >
            {isCombo ? (
              <>
                <div key={`combo-${streak}`} className="animate-combo-pop flex items-center gap-0.5 whitespace-nowrap sm:gap-1">
                  <span className="animate-flame inline-block text-sm sm:text-xl">🔥</span>
                  <span className="text-[clamp(0.68rem,2.8vw,1.15rem)] font-black leading-none">
                    {t?.comboBadge || 'COMBO x2'}
                  </span>
                </div>
                <span className="text-xs font-extrabold text-amber-900/80 dark:text-amber-950">
                  {t?.streakCount ? t.streakCount(streak) : `Chuỗi ${streak}`}
                </span>
                {STARS.map((s, i) => (
                  <span
                    key={`${streak}-${i}`}
                    className="animate-star-burst pointer-events-none absolute left-1/2 top-1/2 text-sm"
                    style={{ '--tx': s.tx, '--ty': s.ty, animationDelay: `${i * 40}ms` }}
                    aria-hidden="true"
                  >
                    ⭐
                  </span>
                ))}
              </>
            ) : (
              <>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {t?.streakLabel || 'Chuỗi'}
                </span>
                <div
                  className="mt-1 flex gap-1.5"
                  aria-label={t?.streakProgressAria ? t.streakProgressAria(streak) : `Chuỗi đúng ${streak} trên 3`}
                >
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className={`h-3 w-3 rounded-full transition-colors ${
                        i < streak ? 'bg-amber-400' : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Center Conveyor + Waste Item */}
      <section className="relative flex min-h-0 flex-1 flex-col items-center justify-center px-4">
        {toastMessage && (
          <div
            key={`toast-${toastKey}`}
            role="alert"
            className="animate-toast-in pointer-events-none absolute left-1/2 top-2 z-20 w-[min(92%,28rem)] rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-center text-[clamp(0.88rem,3.5vw,1.1rem)] font-bold text-rose-600 shadow-md dark:border-rose-800 dark:bg-rose-950/95 dark:text-rose-200"
          >
            ❌ {toastMessage}
          </div>
        )}

        <div className="relative flex w-full max-w-lg flex-col items-center">
          {feedback && (
            <span
              key={`float-${feedback.id}`}
              className={`animate-float-score pointer-events-none absolute left-1/2 top-0 z-30 text-4xl font-black drop-shadow ${floatColor}`}
              aria-hidden="true"
            >
              {feedback.points > 0 ? `+${feedback.points}` : feedback.points}
            </span>
          )}

          {currentItem && (
            <div
              key={currentItem.id}
              className={`animate-item-in relative -mb-4 ${isDragging ? 'z-40' : 'z-10'}`}
            >
              <div
                {...pointerHandlers}
                className={`waste-card flex cursor-grab flex-col items-center rounded-3xl border-2 border-white bg-white/95 px-6 py-3 shadow-xl transition-colors dark:border-slate-700 dark:bg-slate-800/95 ${
                  isDragging ? 'is-dragging cursor-grabbing' : ''
                }`}
                aria-label={t?.itemAria ? t.itemAria(itemName) : `Vật phẩm: ${itemName}. Kéo thả hoặc chạm vào thùng rác bên dưới để phân loại.`}
              >
                <span className="text-[clamp(4rem,min(20vw,16dvh),8.5rem)] leading-none drop-shadow-md">
                  {currentItem.emoji}
                </span>
                <span className="mt-1 text-center text-[clamp(1.2rem,5vw,1.9rem)] font-black text-slate-800 dark:text-slate-100">
                  {itemName}
                </span>
              </div>
            </div>
          )}

          <div className="conveyor-belt animate-conveyor h-7 w-full rounded-full border-4 border-slate-300 shadow-inner dark:border-slate-600" />
          <div className="flex w-[92%] justify-between" aria-hidden="true">
            <span className="h-4 w-4 -translate-y-1 rounded-full bg-slate-400 dark:bg-slate-500" />
            <span className="h-4 w-4 -translate-y-1 rounded-full bg-slate-400 dark:bg-slate-500" />
          </div>
        </div>
      </section>

      {/* Bins Navigation */}
      <nav
        className={`mx-auto grid w-full max-w-4xl ${categories?.length === 3 ? 'grid-cols-3' : 'grid-cols-4'} gap-1.5 px-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-1 sm:gap-4`}
        aria-label={t?.binsAria || 'Chọn thùng rác'}
      >
        {BINS.filter((b) => !categories || categories.includes(b.category)).map(({ category, key, text, soft }) => {
          const highlighted = hoveredBin === category;
          const bounce = feedback?.type === 'correct' && feedback.category === category;
          const binLabel = t?.bins?.[key] || (key === 'recycle' ? 'Tái Chế' : key === 'organic' ? 'Hữu Cơ' : 'Vô Cơ');

          return (
            <button
              key={category}
              type="button"
              ref={(el) => {
                binRefs.current[category] = el;
              }}
              onClick={(event) => selectBin(category, event)}
              disabled={timeLeft <= 0}
              className={`flex min-h-12 flex-col items-center rounded-3xl border-2 px-1 pb-2 pt-3 transition-all duration-200 active:scale-95 ${soft} ${
                highlighted ? 'scale-105 ring-2 ring-amber-400 dark:ring-amber-300' : ''
              }`}
            >
              <div key={bounce ? `b-${feedback.id}` : 'idle'} className={bounce ? 'animate-bin-bounce' : ''}>
                <TrashBinSvg category={category} isHighlighted={highlighted} className="h-[min(20dvh,9rem)] w-auto" />
              </div>
              <span className={`mt-1 text-[clamp(0.7rem,3vw,1.2rem)] font-black ${text}`}>
                {binLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </main>
  );
}
