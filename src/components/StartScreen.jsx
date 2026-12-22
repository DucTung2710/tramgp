import { useState } from 'react';
import PlasticModal from './PlasticModal';
import { TrashBinSvg } from './SvgAssets';
import { soundManager } from '../utils/sound';

// Lá bay lên khi rê chuột vào nút Nhặt rác (CSS .leaf-puff); dx/rot là độ dạt và độ xoay lúc cuối
const LEAVES = [
  ['8%', '🍃', '-22px', '-150deg', '0s'],
  ['22%', '🍂', '16px', '120deg', '0.15s'],
  ['38%', '🍃', '-14px', '160deg', '0.3s'],
  ['54%', '🍂', '24px', '-130deg', '0.1s'],
  ['70%', '🍃', '-18px', '140deg', '0.25s'],
  ['86%', '🍂', '20px', '-120deg', '0.4s'],
];

const TIMES = { easy: 45, normal: 30, hard: 20 };

export default function StartScreen({ onStart, onPickup, t, lang = 'vi' }) {
  const [plastic, setPlastic] = useState(false);
  // mở khoá sau khi hoàn thành một thử thách (engine ghi cờ này khi hết giờ)
  const [pickupUnlocked] = useState(() => {
    try { return localStorage.getItem('pickup_unlocked') === '1'; } catch { return false; }
  });
  const [level, setLevel] = useState('normal');
  const secs = String(TIMES[level]);
  const handleStart = () => {
    soundManager.unlock(); // phải mở AudioContext trong cử chỉ người dùng
    onStart(level);
  };

  const guides = t?.guides || [];

  return (
    <main className="start-screen flex h-[100dvh] w-full select-none flex-col items-center [justify-content:safe_center] gap-[1.8dvh] overflow-y-auto py-2 [&>*]:shrink-0 bg-[#FFFDF5] px-5 text-center transition-colors dark:bg-slate-900">
      <header className="max-w-xl">
        <h1 className="text-[clamp(1.4rem,min(6vw,5.2dvh),3rem)] font-black leading-tight text-slate-800 dark:text-slate-100">
          {t?.appTitle || 'TRẠM GIẢI PHÁP:'}
          <span className="block text-emerald-600 dark:text-emerald-400">
            {t?.appSubtitle || 'PHÂN LOẠI TỐC ĐỘ'}
          </span>
        </h1>
      </header>

      <div className="flex items-end justify-center gap-2 [@media(max-height:720px)_and_(orientation:portrait)]:hidden" aria-hidden="true">
        <TrashBinSvg category="recycle" className="h-[10dvh] w-auto max-h-28" />
        <TrashBinSvg category="organic" className="h-[12dvh] w-auto max-h-32" />
        <TrashBinSvg category="inorganic" className="h-[10dvh] w-auto max-h-28" />
      </div>

      <ul className="flex w-full max-w-md flex-col gap-[1dvh] text-left sm:max-w-lg">
        {guides.map(({ icon, text }) => (
          <li
            key={text}
            className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-white/95 px-4 py-1.5 shadow-md transition-colors dark:border-slate-700 dark:bg-slate-800/90"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-2xl dark:bg-emerald-950/60">
              {icon}
            </span>
            <span className="text-[clamp(0.92rem,3.4vw,1.1rem)] font-bold text-slate-600 dark:text-slate-300">
              {text.replace('30', secs)}
            </span>
          </li>
        ))}
      </ul>

      <div className="grid w-full max-w-md grid-cols-3 gap-2 sm:max-w-lg" role="radiogroup">
        {Object.keys(TIMES).map((key) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={level === key}
            onClick={() => setLevel(key)}
            className={`min-h-12 rounded-2xl border-2 px-1 py-1.5 transition active:scale-95 ${
              level === key
                ? 'border-amber-400 bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-200'
                : 'border-emerald-100 bg-white/95 text-slate-600 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-300'
            }`}
          >
            <span className="block text-base font-black">{t?.levels?.[key] || key}</span>
            <span className="block text-[0.7rem] font-bold opacity-80">{t?.levelHints?.[key]}</span>
          </button>
        ))}
      </div>

      {/* Nút Uiverse (SmookyDev): chữ đổi khi rê chuột, sóng dâng lên. Đổi tông đỏ-cam sang xanh trời-xanh ngọc. */}
      <button
        type="button"
        onClick={handleStart}
        aria-label={(t?.startButton || 'BẮT ĐẦU THỬ THÁCH 30S').replace('30', secs)}
        style={{ WebkitBoxReflect: 'below 0px linear-gradient(to bottom, rgba(0,0,0,0.0), rgba(0,0,0,0.4))' }}
        className="group relative z-10 mb-5 min-h-16 w-full max-w-md cursor-pointer overflow-hidden rounded-full bg-gradient-to-r from-sky-400 to-emerald-400 px-10 py-4 text-[clamp(1.1rem,4.5vw,1.5rem)] uppercase tracking-widest text-transparent shadow-xl shadow-sky-500/50 after:absolute after:left-1/2 after:top-1/2 after:h-[85%] after:w-[95%] after:-translate-x-1/2 after:-translate-y-1/2 after:rounded-full after:bg-sky-100 hover:shadow-2xl hover:saturate-[1.15] active:saturate-[1.4] sm:max-w-lg"
      >
        <span aria-hidden="true">Button</span>
        <p aria-hidden="true" className="absolute left-1/2 top-1/2 z-40 h-full w-full -translate-x-1/2 -translate-y-[30%] bg-gradient-to-r from-sky-600 to-emerald-600 bg-clip-text font-black tracking-widest text-transparent transition-all duration-300 group-hover:-translate-y-full">
          {t?.startWelcome || 'BẮT ĐẦU'} {secs}S
        </p>
        <p aria-hidden="true" className="absolute left-1/2 top-1/2 z-40 h-full w-full -translate-x-1/2 translate-y-full bg-gradient-to-r from-sky-800 to-emerald-700 bg-clip-text font-black tracking-widest text-transparent transition-all duration-300 group-hover:-translate-y-[40%]">
          {(t?.startHover || 'THỬ THÁCH 30S').replace('30', secs)}
        </p>
        <svg aria-hidden="true" className="absolute left-1/2 top-1/2 z-30 h-full w-full -translate-x-1/2 -translate-y-1/2 rotate-180 scale-x-125 animate-pulse transition-all duration-300 group-hover:-translate-y-[45%] group-hover:animate-none" viewBox="0 0 2400 800" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="start-wave-grad" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="hsl(190, 90%, 70%)" />
              <stop offset="100%" stopColor="hsl(160, 70%, 46%)" />
            </linearGradient>
          </defs>
          <g transform="matrix(1,0,0,1,0,-91.0877685546875)" fill="url(#start-wave-grad)">
            <path opacity="0.05" transform="matrix(1,0,0,1,0,35)" d="M 0 305.9828838196134 Q 227.6031525693441 450 600 302.17553022897005 Q 1010.7738828515054 450 1200 343.3024459932802 Q 1379.4406250195766 450 1800 320.38902780838214 Q 2153.573162029817 450 2400 314.38564046970816 L 2400 800 L 0 800 L 0 340.3112176762882 Z" />
            <path opacity="0.21" transform="matrix(1,0,0,1,0,70)" d="M 0 305.9828838196134 Q 227.6031525693441 450 600 302.17553022897005 Q 1010.7738828515054 450 1200 343.3024459932802 Q 1379.4406250195766 450 1800 320.38902780838214 Q 2153.573162029817 450 2400 314.38564046970816 L 2400 800 L 0 800 L 0 340.3112176762882 Z" />
            <path opacity="0.37" transform="matrix(1,0,0,1,0,105)" d="M 0 305.9828838196134 Q 227.6031525693441 450 600 302.17553022897005 Q 1010.7738828515054 450 1200 343.3024459932802 Q 1379.4406250195766 450 1800 320.38902780838214 Q 2153.573162029817 450 2400 314.38564046970816 L 2400 800 L 0 800 L 0 340.3112176762882 Z" />
            <path opacity="0.53" transform="matrix(1,0,0,1,0,140)" d="M 0 305.9828838196134 Q 227.6031525693441 450 600 302.17553022897005 Q 1010.7738828515054 450 1200 343.3024459932802 Q 1379.4406250195766 450 1800 320.38902780838214 Q 2153.573162029817 450 2400 314.38564046970816 L 2400 800 L 0 800 L 0 340.3112176762882 Z" />
            <path opacity="0.68" transform="matrix(1,0,0,1,0,175)" d="M 0 305.9828838196134 Q 227.6031525693441 450 600 302.17553022897005 Q 1010.7738828515054 450 1200 343.3024459932802 Q 1379.4406250195766 450 1800 320.38902780838214 Q 2153.573162029817 450 2400 314.38564046970816 L 2400 800 L 0 800 L 0 340.3112176762882 Z" />
            <path opacity="0.84" transform="matrix(1,0,0,1,0,210)" d="M 0 305.9828838196134 Q 227.6031525693441 450 600 302.17553022897005 Q 1010.7738828515054 450 1200 343.3024459932802 Q 1379.4406250195766 450 1800 320.38902780838214 Q 2153.573162029817 450 2400 314.38564046970816 L 2400 800 L 0 800 L 0 340.3112176762882 Z" />
            <path opacity="1" transform="matrix(1,0,0,1,0,245)" d="M 0 305.9828838196134 Q 227.6031525693441 450 600 302.17553022897005 Q 1010.7738828515054 450 1200 343.3024459932802 Q 1379.4406250195766 450 1800 320.38902780838214 Q 2153.573162029817 450 2400 314.38564046970816 L 2400 800 L 0 800 L 0 340.3112176762882 Z" />
          </g>
        </svg>
        <svg aria-hidden="true" className="absolute left-1/2 top-1/2 z-40 h-full w-full -translate-x-1/2 -translate-y-[30%] fill-sky-400 transition-all duration-500 group-hover:-translate-y-[33%] group-hover:scale-95" viewBox="0 0 1440 320" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0,288L9.2,250.7C18.5,213,37,139,55,133.3C73.8,128,92,192,111,224C129.2,256,148,256,166,256C184.6,256,203,256,222,250.7C240,245,258,235,277,213.3C295.4,192,314,160,332,170.7C350.8,181,369,235,388,229.3C406.2,224,425,160,443,122.7C461.5,85,480,75,498,74.7C516.9,75,535,85,554,101.3C572.3,117,591,139,609,170.7C627.7,203,646,245,665,256C683.1,267,702,245,720,245.3C738.5,245,757,267,775,266.7C793.8,267,812,245,831,234.7C849.2,224,868,224,886,218.7C904.6,213,923,203,942,170.7C960,139,978,85,997,53.3C1015.4,21,1034,11,1052,48C1070.8,85,1089,171,1108,197.3C1126.2,224,1145,192,1163,197.3C1181.5,203,1200,245,1218,224C1236.9,203,1255,117,1274,106.7C1292.3,96,1311,160,1329,170.7C1347.7,181,1366,139,1385,128C1403.1,117,1422,139,1431,149.3L1440,160L1440,320L0,320Z" fillOpacity="1" />
        </svg>
      </button>
      {/* Nút 3D (Uiverse, Yaseen549): đổi đỏ sang xanh lá, tia sét sang chiếc lá; xám khi còn khoá */}
      <button
        type="button"
        onClick={onPickup}
        disabled={!pickupUnlocked}
        className="group relative z-20 w-full max-w-md rounded-2xl border-b-[8px] border-emerald-700 bg-emerald-500 px-8 py-3 font-bold uppercase tracking-wider text-white shadow-[0_15px_25px_-10px_rgba(16,185,129,0.7)] transition-all duration-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300/60 enabled:active:translate-y-[8px] enabled:active:border-b-[0px] disabled:cursor-not-allowed disabled:border-slate-500 disabled:bg-slate-400 disabled:shadow-none sm:max-w-lg"
      >
        <span className="pointer-events-none absolute inset-0 h-full w-full rounded-2xl bg-gradient-to-t from-black/20 to-transparent" />
        <span className="pointer-events-none absolute inset-x-0 top-0 z-30" aria-hidden="true">
          {LEAVES.map(([left, emoji, dx, rot, delay]) => (
            <span key={left} className="leaf-puff absolute text-base leading-none" style={{ left, '--dx': dx, '--rot': rot, '--delay': delay }}>
              {emoji}
            </span>
          ))}
        </span>
        <span className="pointer-events-none absolute left-3 top-2 h-3 w-6 rounded-full bg-white/40 blur-[2px]" />
        <span className="relative flex items-center justify-center gap-2 drop-shadow-md">
          {pickupUnlocked ? (
            <svg className="h-6 w-6 shrink-0 animate-pulse" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
            </svg>
          ) : (
            <span aria-hidden="true">🔒</span>
          )}
          <span className={pickupUnlocked ? '' : 'text-xs normal-case leading-tight tracking-normal sm:text-sm'}>
            {pickupUnlocked ? t?.pickupButton || 'NHẶT RÁC' : t?.pickupLocked || 'NHẶT RÁC: hoàn thành 1 thử thách để mở khoá'}
          </span>
        </span>
      </button>
      <button
        type="button"
        onClick={() => {
          soundManager.unlock();
          setPlastic(true);
        }}
        className="relative z-20 min-h-12 w-full max-w-md rounded-full border-2 border-sky-300 bg-white px-6 font-extrabold text-sky-700 transition hover:bg-sky-50 active:scale-95 sm:max-w-lg dark:border-sky-700 dark:bg-slate-800 dark:text-sky-300"
      >
        🔎 {lang === 'en' ? 'Check the bottom: 7 plastics' : 'Soi đáy chai: 7 loại nhựa'}
      </button>
      {plastic && <PlasticModal onClose={() => setPlastic(false)} t={t} lang={lang} />}
    </main>
  );
}
