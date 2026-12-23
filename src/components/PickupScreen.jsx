import { useEffect, useRef, useState } from 'react';
import { WASTE_ITEMS } from '../data/wasteItems';
import { soundManager } from '../utils/sound';
import { TrashBinSvg } from './SvgAssets';
import Walker from './Walker';
import { reportStats } from '../utils/report';
import { DEMO_ID } from '../config';

const COUNT = 10;
const BIN_IDS = ['recycle', 'organic', 'inorganic', 'ewaste'];
const BEST_KEY = 'pickup_best';
const PROXIMITY_PX = 24; // kéo tới gần thùng chừng này là tính trúng
const BLOOMS = ['🌼', '🌷', '🌸', '🌻'];

/** 10 món rác chia đều 4 nhóm, đặt rải rác ngẫu nhiên không chồng lên nhau (toạ độ %). */
function scatter() {
  const byCat = BIN_IDS.map((c) => WASTE_ITEMS.filter((i) => i.category === c).sort(() => Math.random() - 0.5));
  const picked = Array.from({ length: COUNT }, (_, n) => byCat[n % 4].pop());
  const placed = [];
  return picked.sort(() => Math.random() - 0.5).map((item, n) => {
    let pos;
    // shortcut: thử tối đa 60 lần rồi chấp nhận chồng nhẹ; đủ cho 10 món
    for (let tries = 0; tries < 60; tries += 1) {
      pos = { x: 10 + Math.random() * 80, y: 10 + Math.random() * 78 };
      if (placed.every((p) => Math.hypot(p.x - pos.x, (p.y - pos.y) * 1.3) > 17)) break;
    }
    placed.push(pos);
    return { ...item, ...pos, tilt: Math.round(Math.random() * 50 - 25), bloom: BLOOMS[n % BLOOMS.length] };
  });
}

// key={round}: mỗi ván là một lần dựng mới, không phải đặt lại từng state
export default function PickupScreen(props) {
  const [round, setRound] = useState(0);
  return <PickupRound key={round} {...props} onRestart={() => setRound((r) => r + 1)} />;
}

/** Cảnh công viên: sọc cỏ, lối đi, ao, bụi cây, mây trôi. Chỉ để trang trí. */
function Park() {
  return (
    <div className="park pointer-events-none absolute inset-0 overflow-hidden rounded-[1.25rem]" aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <path d="M -5 78 C 25 70 30 40 55 45 S 85 20 105 22" fill="none" stroke="var(--park-path)" strokeWidth="9" strokeLinecap="round" />
        <ellipse cx="84" cy="80" rx="15" ry="10" fill="var(--park-water)" />
        <ellipse cx="80" cy="77" rx="6" ry="2.5" fill="#fff" opacity="0.35" />
      </svg>
      {[['🌳', '4%', '6%', 'text-5xl'], ['🌲', '88%', '4%', 'text-5xl'], ['🌿', '6%', '86%', 'text-2xl'], ['🪨', '46%', '92%', 'text-xl'], ['🌱', '62%', '8%', 'text-xl']].map(([e, l, t, sz]) => (
        <span key={e + l} className={`absolute leading-none opacity-90 ${sz}`} style={{ left: l, top: t }}>{e}</span>
      ))}
      {[['☁️', '8%', '40s', '0s'], ['☁️', '22%', '55s', '-20s']].map(([e, top, dur, delay]) => (
        <span key={top} className="cloud absolute -left-12 text-4xl opacity-70" style={{ top, animationDuration: dur, animationDelay: delay }}>{e}</span>
      ))}
    </div>
  );
}

function PickupRound({ onExit, onRestart, studentId, t, lang = 'vi' }) {
  const [items, setItems] = useState(scatter); // toạ độ đổi khi người chơi đặt món xuống chỗ khác
  const [left, setLeft] = useState(() => items.map((i) => i.id));
  const [wrong, setWrong] = useState(0);
  const [msg, setMsg] = useState(null); // { ok, text }
  const [seconds, setSeconds] = useState(0);
  const [drag, setDrag] = useState(null); // { id, dx, dy }
  const [hoverBin, setHoverBin] = useState(null);
  const startRef = useRef(performance.now());
  const startPoint = useRef(null);
  const binRefs = useRef({});
  const L = (vi, en) => (lang === 'en' ? en : vi);
  const done = left.length === 0;
  const demo = studentId === DEMO_ID;
  const [auto, setAuto] = useState(false);
  const dragItem = drag && items.find((i) => i.id === drag.id);
  // chạm (hoặc Enter) món rác: người que chạy tới bê lên; chạm thùng: chạy lại gần rồi ném
  const [selected, setSelected] = useState(null);
  const parkRef = useRef(null);
  const walker = useRef(null);
  const busy = useRef(false); // đang đi hoặc đang ném thì bỏ qua lần chạm mới
  const selectedItem = items.find((i) => i.id === selected && left.includes(i.id));
  const held = dragItem || selectedItem;

  useEffect(() => {
    if (done) return undefined;
    const id = setInterval(() => setSeconds(Math.floor((performance.now() - startRef.current) / 1000)), 250);
    return () => clearInterval(id);
  }, [done]);

  // Chế độ demo: tự dọn từng món đúng thùng
  useEffect(() => {
    if (!demo || !auto || done) return undefined;
    const id = setTimeout(() => {
      soundManager.playCorrect(0);
      setLeft((prev) => prev.slice(1));
    }, 300);
    return () => clearTimeout(id);
  }, [demo, auto, done, left]);

  const [best, setBest] = useState(() => Number(localStorage.getItem(BEST_KEY)) || 0);
  const [record, setRecord] = useState(false);
  useEffect(() => {
    if (!done) return;
    soundManager.playFinish();
    if (demo) return; // lượt demo không gửi lên Sheet, không ghi kỷ lục
    reportStats(studentId, COUNT, COUNT + wrong, { mode: 'nhat-rac' }); // mỗi món cuối cùng đều đúng; các lần kéo sai tính là sai
    const total = Math.round((performance.now() - startRef.current) / 1000);
    setSeconds(total);
    if (!best || total < best) {
      setBest(total);
      setRecord(true);
      try { localStorage.setItem(BEST_KEY, String(total)); } catch { /* chế độ riêng tư */ }
    }
  }, [done]);

  const binAt = (x, y) =>
    BIN_IDS.find((id) => {
      const r = binRefs.current[id]?.getBoundingClientRect();
      return r && x >= r.left - PROXIMITY_PX && x <= r.right + PROXIMITY_PX && y >= r.top - PROXIMITY_PX && y <= r.bottom + PROXIMITY_PX;
    }) ?? null;

  const sortInto = (item, category) => {
    if (item.category === category) {
      soundManager.playCorrect(0);
      setLeft((prev) => prev.filter((id) => id !== item.id));
      setMsg({ ok: true, text: `✅ ${lang === 'en' ? item.nameEn : item.name}` });
    } else {
      soundManager.playWrong();
      setWrong((w) => w + 1);
      setMsg({ ok: false, text: `❌ ${lang === 'en' ? item.wrongHintEn : item.wrongHint}` });
    }
  };

  // đặt món đang bê xuống đúng chỗ người que đang đứng
  const putDown = async () => {
    const id = selectedItem.id;
    const park = parkRef.current;
    const at = await walker.current.putDown();
    const percent = (v, size) => Math.round(Math.max(6, Math.min(94, (v / size) * 100)));
    const x = percent(at.x, park.clientWidth);
    const y = percent(at.y, park.clientHeight);
    setItems((list) => list.map((i) => (i.id === id ? { ...i, x, y } : i)));
    setSelected(null);
  };

  const drop = async () => {
    if (busy.current || !selectedItem) return;
    busy.current = true;
    soundManager.playCountdownTick();
    await putDown();
    busy.current = false;
  };

  const pick = async (item) => {
    if (busy.current) return;
    busy.current = true;
    setMsg(null);
    if (selectedItem) await putDown(); // đang bê món khác thì đặt xuống trước
    const park = parkRef.current;
    await walker.current.pickUp((item.x / 100) * park.clientWidth, (item.y / 100) * park.clientHeight);
    soundManager.playCountdownTick();
    setSelected(item.id);
    busy.current = false;
  };

  const throwInto = async (id) => {
    if (busy.current || !selectedItem) return;
    busy.current = true;
    const bin = binRefs.current[id];
    const park = parkRef.current;
    const x = bin.getBoundingClientRect().left + bin.offsetWidth / 2 - park.getBoundingClientRect().left;
    await walker.current.walkTo(x, park.clientHeight);
    setHoverBin(id); // mở nắp trước khi ném, đóng sau khi rác đã vào
    await walker.current.toss(selectedItem.emoji, bin);
    setTimeout(() => setHoverBin(null), 250);
    sortInto(selectedItem, id); // sai thì món hiện lại chỗ cũ
    setSelected(null);
    busy.current = false;
  };

  const endDrag = () => {
    startPoint.current = null;
    setDrag(null);
    setHoverBin(null);
  };

  const dragHandlers = (item) => ({
    onPointerDown: (e) => {
      if (busy.current || e.button !== 0) return; // chuột phải dành cho nhả món
      e.currentTarget.setPointerCapture(e.pointerId);
      startPoint.current = { x: e.clientX, y: e.clientY };
      soundManager.playCountdownTick();
      setMsg(null);
      setDrag({ id: item.id, dx: 0, dy: 0 });
    },
    onPointerMove: (e) => {
      if (!startPoint.current) return;
      setDrag({ id: item.id, dx: e.clientX - startPoint.current.x, dy: e.clientY - startPoint.current.y });
      setHoverBin(binAt(e.clientX, e.clientY));
    },
    onPointerUp: (e) => {
      if (!startPoint.current) return;
      const bin = binAt(e.clientX, e.clientY);
      const tapped = Math.hypot(e.clientX - startPoint.current.x, e.clientY - startPoint.current.y) < 8;
      endDrag();
      if (tapped) pick(item);
      else {
        setSelected(null);
        if (bin) sortInto(item, bin); // thả ngoài thùng: món tự về chỗ cũ
      }
    },
    onPointerCancel: endDrag,
    // detail === 0: bấm bằng bàn phím (chuột/chạm đã xử lý ở onPointerUp)
    onClick: (e) => e.detail === 0 && pick(item),
  });

  return (
    <main className="flex h-[100dvh] w-full select-none flex-col overflow-hidden bg-[#FFFDF5] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 transition-colors dark:bg-slate-900">
      <header className="mx-auto flex w-full max-w-3xl items-center gap-2 pr-14">
        <button
          type="button"
          onClick={onExit}
          className="min-h-12 shrink-0 rounded-full border-2 border-emerald-200 bg-white px-4 font-extrabold text-emerald-700 active:scale-95 dark:border-slate-600 dark:bg-slate-800 dark:text-emerald-400"
        >
          ← {L('Thoát', 'Exit')}
        </button>
        {demo && !done && (
          <button
            type="button"
            onClick={() => setAuto((a) => !a)}
            aria-pressed={auto}
            className={`min-h-12 rounded-full border-2 px-4 text-sm font-extrabold active:scale-95 ${
              auto ? 'border-amber-400 bg-amber-100 text-amber-900' : 'border-slate-300 bg-white text-slate-600'
            }`}
          >
            🤖 Auto answer{auto ? ': ON' : ''}
          </button>
        )}
      </header>
      <div className="mx-auto mt-2 w-full max-w-3xl rounded-2xl border border-emerald-100 bg-white/95 px-3 py-1 text-center shadow-sm dark:border-slate-700 dark:bg-slate-800/90">
        <span className="mr-2 text-xs font-bold text-slate-500 dark:text-slate-400">{L('Còn lại', 'Left')}</span>
        <span className="text-lg font-black tabular-nums text-emerald-600 dark:text-emerald-400">
          {left.length}/{COUNT} · {seconds}s
        </span>
      </div>

      {done ? (
        <section className="mx-auto my-auto flex w-full max-w-md flex-col items-center gap-3 rounded-3xl border-2 border-amber-300 bg-yellow-100 p-6 text-center dark:border-amber-700/80 dark:bg-amber-950/50">
          <span className="text-6xl">🧹</span>
          <h1 className="text-2xl font-black text-emerald-700 dark:text-emerald-400">{L('Sạch bong!', 'All clean!')}</h1>
          <p className="font-bold text-amber-900 dark:text-amber-200">
            {L(`Thời gian ${seconds}s · Phân loại sai ${wrong} lần`, `Time ${seconds}s · ${wrong} wrong sorts`)}
          </p>
          <p className="text-sm font-extrabold text-amber-700 dark:text-amber-300">
            {record ? L('🎉 Kỷ lục mới!', '🎉 New record!') : `${L('Kỷ lục', 'Best')}: ${best}s`}
          </p>
          <button
            type="button"
            onClick={onRestart}
            className="min-h-14 w-full rounded-full bg-emerald-500 px-6 text-xl font-black text-white shadow-[0_6px_0_#047857] active:translate-y-1 active:shadow-[0_2px_0_#047857]"
          >
            🔄 {t?.playAgain || L('Chơi lại', 'Play again')}
          </button>
          <button type="button" onClick={onExit} className="min-h-12 w-full rounded-full border-2 border-emerald-300 bg-white px-6 font-extrabold text-emerald-700 dark:border-emerald-700 dark:bg-slate-800 dark:text-emerald-300">
            🏠 {L('Về trang chủ', 'Home')}
          </button>
        </section>
      ) : (
        <>
          {/* Không overflow-hidden ở đây để món đang kéo bay ra được tới thùng; Park tự cắt phần trang trí */}
          <section
            ref={parkRef}
            onContextMenu={(e) => {
              e.preventDefault(); // chuột phải (hoặc nhấn giữ) trong công viên: nhả món đang cầm
              drop();
            }}
            className="@container relative mx-auto mt-2 min-h-0 w-full max-w-3xl flex-1 rounded-3xl border-4 border-lime-300 dark:border-lime-900"
            aria-label={L('Bãi rác', 'Littered park')}
          >
            <Park />
            <Walker ref={walker} parkRef={parkRef} emoji={selectedItem?.emoji} />
            {/* chỗ đã dọn nở hoa */}
            {items.filter((i) => !left.includes(i.id)).map((i) => (
              <span
                key={i.id}
                aria-hidden="true"
                className="animate-combo-pop pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-3xl leading-none"
                style={{ left: `${i.x}%`, top: `${i.y}%` }}
              >
                {i.bloom}
              </span>
            ))}
            {items.filter((i) => left.includes(i.id)).map((i) => {
              const active = drag?.id === i.id;
              return (
                <button
                  key={i.id}
                  type="button"
                  {...dragHandlers(i)}
                  aria-label={lang === 'en' ? i.nameEn : i.name}
                  aria-pressed={selected === i.id}
                  className={`absolute flex h-16 w-16 touch-none items-center justify-center rounded-full text-[clamp(2.2rem,10cqw,3.4rem)] leading-none ${
                    active
                      ? 'z-30 scale-125 cursor-grabbing bg-white/70 shadow-xl'
                      : 'z-10 cursor-grab transition-transform duration-200 hover:scale-110'
                  } ${selected === i.id ? 'invisible' : ''}`}
                  style={{
                    left: `${i.x}%`,
                    top: `${i.y}%`,
                    translate: active ? `calc(-50% + ${drag.dx}px) calc(-50% + ${drag.dy}px)` : '-50% -50%',
                    rotate: active ? '0deg' : `${i.tilt}deg`,
                  }}
                >
                  {i.emoji}
                </button>
              );
            })}
          </section>

          <div className="mx-auto my-2 flex w-full max-w-3xl gap-2">
            <p
              role="status"
              className={`min-h-12 min-w-0 flex-1 rounded-2xl px-3 py-2 text-center text-sm font-extrabold sm:text-base ${
                held
                  ? 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200'
                  : msg?.ok === false
                    ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                    : 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
              }`}
            >
              {held
                ? `${held.emoji} ${lang === 'en' ? held.nameEn : held.name}${selectedItem && !dragItem ? L(' → chọn thùng đúng', ' → pick the right bin') : ''}`
                : msg?.text || L('Bấm món rác để bạn nhỏ bê lên, rồi bấm thùng. Hoặc kéo thả.', 'Tap litter to pick it up, then tap a bin. Or drag it.')}
            </p>
            {selectedItem && !dragItem && (
              <button
                type="button"
                onClick={drop}
                className="min-h-12 shrink-0 rounded-2xl border-2 border-amber-400 bg-white px-4 text-sm font-extrabold text-amber-900 active:scale-95 sm:text-base dark:bg-slate-800 dark:text-amber-200"
              >
                ✋ {L('Nhả ra', 'Drop it')}
              </button>
            )}
          </div>

          <nav className="mx-auto grid w-full max-w-3xl grid-cols-4 gap-1.5" aria-label={t?.binsAria}>
            {BIN_IDS.map((id) => (
              <button
                type="button"
                key={id}
                onClick={() => throwInto(id)}
                ref={(el) => {
                  binRefs.current[id] = el;
                }}
                className={`flex min-h-12 flex-col items-center rounded-2xl border-2 bg-white px-1 pb-1.5 pt-2 transition dark:bg-slate-800 ${
                  hoverBin === id ? 'scale-105 border-amber-400 ring-2 ring-amber-300' : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <TrashBinSvg category={id} isHighlighted={hoverBin === id} className="h-[min(12dvh,5.5rem)] w-auto" />
                <span className="text-[clamp(0.7rem,3vw,1rem)] font-black text-slate-700 dark:text-slate-200">{t?.bins?.[id] || id}</span>
              </button>
            ))}
          </nav>
        </>
      )}
    </main>
  );
}
