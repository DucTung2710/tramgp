import { useCallback, useEffect, useRef, useState } from 'react';
import HeaderControls from './components/HeaderControls';
import StartScreen from './components/StartScreen';
import MenuScreen from './components/MenuScreen';
import GameplayScreen from './components/GameplayScreen';
import ResultScreen from './components/ResultScreen';
import PickupScreen from './components/PickupScreen';
import Loader from './components/Loader';
import LoginButton from './components/LoginButton';
import { flushReports, reportStats } from './utils/report';
import { DEMO_ID } from './config';
import { useGameEngine } from './hooks/useGameEngine';
import { TRANSLATIONS } from './data/translations';

export default function App() {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('app_lang') || 'vi';
    } catch {
      return 'vi';
    }
  });

  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('app_theme');
      if (saved) return saved;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const handleToggleLang = (nextLang) => {
    const target = nextLang || (lang === 'vi' ? 'en' : 'vi');
    setLang(target);
    try {
      localStorage.setItem('app_lang', target);
    } catch {}
  };

  const handleToggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    try {
      localStorage.setItem('app_theme', nextTheme);
    } catch {}
  };

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const [pickup, setPickup] = useState(false);
  const [menu, setMenu] = useState(false); // false: trang đầu, true: menu 3 game
  const [studentId, setStudentId] = useState(() => {
    try { return localStorage.getItem('student_id'); } catch { return null; }
  });
  const changeStudentId = (id) => {
    setStudentId(id);
    try {
      if (id) localStorage.setItem('student_id', id);
      else localStorage.removeItem('student_id');
    } catch { /* chế độ riêng tư: vẫn dùng được trong phiên này */ }
  };
  const [boot, setBoot] = useState('loading'); // 'loading' → 'leaving' → 'done'
  useEffect(() => {
    const a = setTimeout(() => setBoot('leaving'), 1300);
    const b = setTimeout(() => setBoot('done'), 1600);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, []);
  const t = TRANSLATIONS[lang] || TRANSLATIONS.vi;

  const {
    screen,
    timeLeft,
    totalTime,
    level,
    categories,
    score,
    streak,
    correctCount,
    currentItem,
    isShaking,
    wrongToast,
    feedback,
    handleSort,
    startGame,
    resetGame,
    goHome,
    mistakes,
    wrongCount,
    sessionId,
  } = useGameEngine();

  // Tự về vì không ai chạm: người kế tiếp không được chơi bằng mã của người trước
  const leaveIdle = useCallback(() => {
    changeStudentId(null);
    setMenu(false);
    goHome();
  }, [goHome]);

  // Gửi tỷ lệ đúng của ván vừa xong; ref chặn gửi 2 lần (StrictMode, render lại)
  const reportedSession = useRef(-1);
  useEffect(() => {
    if (screen !== 'result' || reportedSession.current === sessionId) return;
    reportedSession.current = sessionId;
    if (studentId === DEMO_ID) return; // lượt demo không làm bẩn số liệu
    reportStats(studentId, correctCount, correctCount + wrongCount, { mode: 'thu-thach', level });
  }, [screen, sessionId, studentId, correctCount, wrongCount, level]);
  useEffect(() => {
    flushReports();
  }, []);

  return (
    <div
      className={`relative h-[100dvh] w-full overflow-hidden transition-colors ${
        theme === 'dark' ? 'dark bg-slate-900 text-slate-100' : 'bg-[#FFFDF5] text-slate-800'
      }`}
    >
      {boot !== 'done' && <Loader leaving={boot === 'leaving'} />}

      {/* On StartScreen and ResultScreen: floating HeaderControls in top right */}
      {screen !== 'playing' && (
        <div className="fixed right-2.5 top-3 z-50 sm:right-3">
          <HeaderControls
            lang={lang}
            onToggleLang={handleToggleLang}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            t={t}
          />
        </div>
      )}

      {screen === 'start' && !pickup && (
        <div className="fixed left-2.5 top-3 z-50">
          <LoginButton studentId={studentId} onChange={changeStudentId} t={t} />
        </div>
      )}

      {screen === 'start' && !pickup && !menu && <StartScreen onEnter={() => setMenu(true)} t={t} lang={lang} />}
      {screen === 'start' && !pickup && menu && (
        <MenuScreen onBack={() => setMenu(false)} onStart={startGame} onPickup={() => setPickup(true)} t={t} lang={lang} />
      )}
      {screen === 'start' && pickup && <PickupScreen onExit={() => setPickup(false)} t={t} lang={lang} studentId={studentId} />}

      {screen === 'playing' && (
        <GameplayScreen
          timeLeft={timeLeft}
          totalTime={totalTime}
          categories={categories}
          score={score}
          streak={streak}
          currentItem={currentItem}
          isShaking={isShaking}
          wrongToast={wrongToast}
          feedback={feedback}
          onSelectBin={handleSort}
          onBack={goHome}
          autoAnswer={studentId === DEMO_ID}
          lang={lang}
          onToggleLang={handleToggleLang}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          t={t}
        />
      )}

      {screen === 'result' && (
        <ResultScreen
          score={score}
          correctCount={correctCount}
          onRestart={resetGame}
          onHome={goHome}
          onIdle={leaveIdle}
          studentId={studentId}
          mistakes={mistakes}
          level={level}
          t={t}
          lang={lang}
        />
      )}
    </div>
  );
}
