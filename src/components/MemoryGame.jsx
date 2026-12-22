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
      setFlipped([first, card]);
    }
  };

  const restart = () => {
    setDeck(newDeck());
    setFlipped([]);
    setFound([]);
    setTurns(0);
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
    const code = PLASTIC_CODES[card.n - 1];
    return (
      <>
        <Triangle n={code.n} color={code.color} />
        <span>{L('Số', 'No.')} {code.n} · {code.code}</span>
      </>
    );
  };

  return (
    <>
      <p className="mb-2 text-sm font-bold text-slate-600 dark:text-slate-300">
        {L('Ghép số nhựa với đồ vật cùng loại.', 'Match each number with its object.')} {L('Lượt', 'Turns')}: {turns}
      </p>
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
