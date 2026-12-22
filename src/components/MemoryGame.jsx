import { useEffect, useState } from 'react';
import { newDeck, PLASTIC_CODES, PLASTIC_PAIRS } from '../data/plasticInfo';
import { soundManager } from '../utils/sound';

export function Triangle({ n, color }) {
  return (
    <svg viewBox="0 0 48 44" className="h-11 w-12" aria-hidden="true">
      <path d="M24 4 45 40H3Z" fill={color} stroke="#1e293b" strokeWidth="3" strokeLinejoin="round" />
      <text x="24" y="34" textAnchor="middle" fontSize="19" fontWeight="900" fill="#0f172a">{n}</text>
    </svg>
  );
}

/** Lật hai thẻ: số nhựa và đồ vật cùng mã thì giữ ngửa. */
export default function MemoryGame({ t, lang = 'vi', onBack }) {
  const L = (vi, en) => (lang === 'en' ? en : vi);
  const [deck, setDeck] = useState(newDeck);
  const [flipped, setFlipped] = useState([]); // tối đa 2 thẻ đang xét
  const [found, setFound] = useState([]); // các mã đã ghép, mới nhất ở cuối
  const [turns, setTurns] = useState(0);
  const [hint, setHint] = useState(null); // { n, shown } của cặp sai gần nhất
  const code = hint && !found.includes(hint.n) ? PLASTIC_CODES[hint.n - 1] : null;
  const won = found.length === deck.length / 2;
  const last = found.length ? PLASTIC_CODES[found[found.length - 1] - 1] : null;

  // Cặp sai: chờ một nhịp cho người chơi kịp nhớ rồi úp lại.
  useEffect(() => {
    if (flipped.length < 2) return undefined;
    const timer = setTimeout(() => setFlipped([]), 900);
    return () => clearTimeout(timer);
  }, [flipped]);

  const flip = (card) => {
    if (flipped.length === 2 || found.includes(card.n) || flipped.some((c) => c.id === card.id)) return;
    const [first] = flipped;
    if (!first) return setFlipped([card]);
    setTurns((n) => n + 1);
    if (first.n === card.n) {
      soundManager.playCorrect(found.length);
      setFound([...found, card.n]);
      setFlipped([]);
    } else {
      soundManager.playWrong();
      setHint({ n: first.n, shown: false });
      setFlipped([first, card]);
    }
  };

  const restart = () => {
    setDeck(newDeck());
    setFlipped([]);
    setFound([]);
    setTurns(0);
    setHint(null);
  };

  const face = (card) => {
    if (card.side === 'item') {
      const [emoji, vi, en] = PLASTIC_PAIRS[card.n];
      return (
        <>
          <span className="text-3xl" aria-hidden="true">{emoji}</span>
          <span>{L(vi, en)}</span>
        </>
      );
    }
    const { n, color, code: name } = PLASTIC_CODES[card.n - 1];
    return (
      <>
        <Triangle n={n} color={color} />
        <span>{L('Số', 'No.')} {n} · {name}</span>
      </>
    );
  };

  return (
    <>
      {/* mở sẵn trước lượt đầu, tự gập khi bắt đầu lật; bấm để xem lại */}
      <details open={turns === 0 && !flipped.length} className="mb-2 rounded-2xl border-2 border-slate-200 px-3 text-left text-sm font-bold dark:border-slate-600">
        <summary className="flex min-h-11 cursor-pointer items-center justify-center font-black">❓ {L('Cách chơi', 'How to play')}</summary>
        <ol className="list-decimal space-y-1 pb-2 pl-5 text-slate-600 dark:text-slate-300">
          <li>{L('Chạm một thẻ để lật, rồi lật thêm một thẻ nữa.', 'Tap a card to flip it, then flip one more.')}</li>
          <li>{L('Ghép thẻ số nhựa với đồ vật làm từ loại đó.', 'Match the plastic number with an object made of it.')}</li>
          <li>{L('Đúng thì thẻ giữ ngửa, sai thì úp lại. Cố dùng ít lượt nhất!', 'Matches stay open, misses flip back. Use as few turns as you can!')}</li>
          <li>{L('Lật sai? Bấm 💡 Gợi ý.', 'Missed? Tap 💡 Hint.')}</li>
        </ol>
      </details>
      <div className="mb-2 flex min-h-11 items-center justify-center gap-3 text-sm font-bold text-slate-600 dark:text-slate-300">
        <span>{L('Lượt', 'Turns')}: {turns}</span>
        {code && !hint.shown && (
          <button type="button" onClick={() => setHint({ ...hint, shown: true })} className="min-h-11 rounded-full border-2 border-amber-400 bg-amber-100 px-4 font-black text-amber-900 active:scale-95 dark:bg-amber-950 dark:text-amber-200">
            💡 {L('Gợi ý', 'Hint')}
          </button>
        )}
      </div>
      <div role="status">
        {code && hint.shown && (
          <p className="mb-2 rounded-2xl bg-amber-100 p-2 text-sm font-bold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
            💡 {L('Số', 'No.')} {code.n} · {code.code} {L('thường là', 'is usually')}: {(code[lang] || code.vi)[0]}
          </p>
        )}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {deck.map((card, i) => {
          const matched = found.includes(card.n);
          const up = matched || flipped.some((c) => c.id === card.id);
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => flip(card)}
              aria-label={up ? undefined : L(`Thẻ ${i + 1}, đang úp`, `Card ${i + 1}, face down`)}
              className="h-24 [perspective:600px]"
            >
              <span className={`relative block h-full w-full [transform-style:preserve-3d] motion-safe:transition-transform motion-safe:duration-300 ${up ? '[transform:rotateY(180deg)]' : ''}`}>
                <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center rounded-2xl bg-emerald-600 text-3xl [backface-visibility:hidden]">
                  ♻️
                </span>
                <span
                  aria-hidden={!up}
                  className={`absolute inset-0 flex flex-col items-center justify-center rounded-2xl border-2 px-1 text-xs font-black leading-tight [backface-visibility:hidden] [transform:rotateY(180deg)] ${matched ? 'border-emerald-500 bg-emerald-100 dark:bg-emerald-950' : 'border-amber-400 bg-white dark:bg-slate-700'}`}
                >
                  {face(card)}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <div role="status" className="mt-2">
        {won && <p className="text-xl font-black text-emerald-600">🎉 {L(`Xong sau ${turns} lượt!`, `Done in ${turns} turns!`)}</p>}
        {last && (
          <p className="text-sm font-bold">
            ✅ {last.code}: {(last[lang] || last.vi)[1]} <span className="whitespace-nowrap">🗑️ {t?.bins?.[last.bin]}</span>
          </p>
        )}
      </div>
      {won && (
        <button type="button" onClick={restart} className="mt-2 min-h-12 w-full rounded-full bg-emerald-600 font-black text-white active:scale-95">
          🔄 {L('Chơi lại', 'Play again')}
        </button>
      )}
      <button type="button" onClick={onBack} className="mt-2 min-h-12 w-full rounded-full border-2 border-slate-300 font-extrabold dark:border-slate-600">
        {L('Quay lại', 'Back')}
      </button>
    </>
  );
}
