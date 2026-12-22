import { useState } from 'react';
import { soundManager } from '../utils/sound';

export default function SoundToggle({ t }) {
  const [muted, setMuted] = useState(() => soundManager.isMuted());

  const toggle = () => {
    const next = !muted;
    soundManager.setMuted(next);
    if (!next) soundManager.unlock();
    setMuted(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={!muted}
      aria-label={muted ? (t?.soundAriaMuted || 'Bật âm thanh') : (t?.soundAriaUnmuted || 'Tắt âm thanh')}
      title={muted ? 'Âm thanh: Tắt' : 'Âm thanh: Bật'}
      className="flex h-11 w-11 items-center justify-center rounded-full border border-emerald-200/80 bg-white/95 text-emerald-700 shadow-md transition hover:bg-emerald-50 active:scale-90 dark:border-slate-700 dark:bg-slate-800/95 dark:text-emerald-400 dark:hover:bg-slate-700"
    >
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5 sm:h-5.5 sm:w-5.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" />
        {muted ? (
          <path d="M16 9.5l5 5M21 9.5l-5 5" className="text-rose-500 dark:text-rose-400" stroke="currentColor" />
        ) : (
          <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
        )}
      </svg>
    </button>
  );
}
