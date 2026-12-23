import { useState } from 'react';
import PlasticModal from './PlasticModal';
import { LEVELS } from '../hooks/useGameEngine';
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

const PLAY =
  'group relative min-h-12 w-full rounded-2xl border-b-[6px] border-emerald-800 bg-emerald-600 text-lg font-black tracking-widest text-white focus-visible:ring-4 focus-visible:ring-emerald-300 active:translate-y-[6px] active:border-b-0';

function Card({ icon, title, text, children }) {
  return (
    <section className="flex w-full flex-col gap-2 rounded-3xl border-2 border-emerald-100 bg-white p-3 shadow-md sm:min-h-[22rem] sm:flex-1 sm:p-4 dark:border-slate-700 dark:bg-slate-800">
      <div className="flex items-center gap-3 text-left sm:flex-1 sm:flex-col sm:justify-center sm:text-center">
        <span className="text-4xl sm:text-7xl" aria-hidden="true">{icon}</span>
        <div>
          <h2 className="text-lg font-black leading-tight text-slate-800 dark:text-slate-100">{title}</h2>
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">{text}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

/** Menu 3 trò chơi: xếp dọc trên điện thoại, 3 cột trên màn rộng. */
export default function MenuScreen({ onBack, onStart, onPickup, t, lang = 'vi' }) {
  const L = (vi, en) => (lang === 'en' ? en : vi);
  const [plastic, setPlastic] = useState(false);
  const [level, setLevel] = useState('normal');
  // phải mở AudioContext trong cử chỉ người dùng
  const play = (go) => () => {
    soundManager.unlock();
    go();
  };

  return (
    <main className="flex h-[100dvh] w-full select-none flex-col items-center [justify-content:safe_center] overflow-y-auto bg-[#FFFDF5] px-4 pb-4 pt-[4.5rem] dark:bg-slate-900">
      <button
        type="button"
        onClick={onBack}
        className="fixed left-1/2 top-4 z-40 min-h-11 -translate-x-1/2 rounded-full border-2 border-emerald-200 bg-white px-4 text-sm font-black text-emerald-800 active:scale-95 dark:border-slate-600 dark:bg-slate-800 dark:text-emerald-300"
      >
        ← {L('Trang đầu', 'Home')}
      </button>
      <h1 className="sr-only">{L('Chọn trò chơi', 'Choose a game')}</h1>
      <div className="flex w-full max-w-md shrink-0 flex-col gap-3 sm:max-w-4xl sm:flex-row sm:items-stretch sm:gap-5">
        <Card icon="⚡" title={L('Phân loại tốc độ', 'Speed sort')} text={L('Bỏ rác đúng thùng trước khi hết giờ.', 'Bin the items before time runs out.')}>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={L('Độ khó', 'Difficulty')}>
            {Object.entries(LEVELS).map(([key, { time }]) => (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={level === key}
                onClick={() => setLevel(key)}
                className={`min-h-11 rounded-xl border-2 text-sm font-black leading-tight ${
                  level === key
                    ? 'border-amber-400 bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200'
                    : 'border-slate-200 text-slate-600 dark:border-slate-600 dark:text-slate-300'
                }`}
              >
                {t?.levels?.[key] || key} · {time}s
              </button>
            ))}
          </div>
          <button type="button" className={PLAY} onClick={play(() => onStart(level))}>PLAY</button>
        </Card>

        <Card
          icon="🍃"
          title={L('Nhặt rác công viên', 'Park clean-up')}
          text={L('Nhặt rác trên cỏ rồi bỏ đúng thùng.', 'Pick up litter and bin it.')}
        >
          <button type="button" className={PLAY} onClick={play(onPickup)}>
            <span className="pointer-events-none absolute inset-x-0 top-0" aria-hidden="true">
              {LEAVES.map(([left, emoji, dx, rot, delay]) => (
                <span key={left} className="leaf-puff absolute text-base leading-none" style={{ left, '--dx': dx, '--rot': rot, '--delay': delay }}>
                  {emoji}
                </span>
              ))}
            </span>
            PLAY
          </button>
        </Card>

        <Card icon="🔎" title={L('Soi đáy chai', 'Check the bottom')} text={L('Khám phá 7 mã nhựa, đố nhanh và lật thẻ.', '7 plastic codes, a quiz and a card match.')}>
          <button type="button" className={PLAY} onClick={play(() => setPlastic(true))}>PLAY</button>
        </Card>
      </div>
      {plastic && <PlasticModal onClose={() => setPlastic(false)} t={t} lang={lang} />}
    </main>
  );
}
