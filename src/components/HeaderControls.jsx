import { useEffect, useRef, useState } from 'react';
import LangToggle from './LangToggle';
import ThemeToggle from './ThemeToggle';
import SoundToggle from './SoundToggle';

const NEAR_PX = 90; // con trỏ lại gần trong khoảng này thì bung ra
const CLOSE_MS = { mouse: 1500, touch: 3500 };

/** Thu thành 2 chấm tròn; bung ra khi người dùng tới gần, tự thu lại khi không dùng. */
export default function HeaderControls({ lang, onToggleLang, theme, onToggleTheme, t, className = '' }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const timer = useRef(null);

  useEffect(() => {
    const arm = (ms) => {
      clearTimeout(timer.current);
      timer.current = setTimeout(function check() {
        // đang trỏ chuột hoặc giữ focus trong cụm thì chưa thu
        if (rootRef.current?.matches(':hover, :focus-within')) timer.current = setTimeout(check, ms);
        else setOpen(false);
      }, ms);
    };
    const onPointer = (e) => {
      const r = rootRef.current?.getBoundingClientRect();
      if (!r) return;
      const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right);
      const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
      if (Math.hypot(dx, dy) > NEAR_PX) return;
      setOpen(true);
      arm(e.pointerType === 'mouse' ? CLOSE_MS.mouse : CLOSE_MS.touch);
    };
    window.addEventListener('pointermove', onPointer);
    window.addEventListener('pointerdown', onPointer);
    return () => {
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerdown', onPointer);
      clearTimeout(timer.current);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      onFocus={() => setOpen(true)}
      className={`relative flex items-center justify-end overflow-hidden rounded-full p-1 transition-[max-width] duration-300 ease-out ${
        open ? 'max-w-[320px]' : 'max-w-[48px]'
      } ${className}`}
    >
      <button
        type="button"
        aria-label={lang === 'en' ? 'Settings' : 'Cài đặt'}
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className={`absolute inset-y-0 right-0 z-10 flex w-12 items-center justify-center gap-1.5 transition-opacity duration-200 ${
          open ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <span className="h-2.5 w-2.5 rounded-full bg-slate-400/90 dark:bg-slate-500" />
        <span className="h-2.5 w-2.5 rounded-full bg-slate-400/90 dark:bg-slate-500" />
      </button>

      <div
        inert={!open}
        className={`flex shrink-0 items-center gap-2 transition-[opacity,transform] duration-300 ${
          open ? 'translate-x-0 opacity-100' : 'translate-x-3 opacity-0'
        }`}
      >
        <LangToggle lang={lang} onToggle={onToggleLang} />
        <ThemeToggle theme={theme} onToggle={onToggleTheme} t={t} />
        <SoundToggle t={t} />
      </div>
    </div>
  );
}
