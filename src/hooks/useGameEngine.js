import { useCallback, useEffect, useRef, useState } from 'react';
import { WASTE_CATEGORIES, WASTE_ITEMS } from '../data/wasteItems';
import { soundManager } from '../utils/sound';

const SHAKE_DURATION_MS = 400;
const TOAST_DURATION_MS = 1800;
const FLOAT_DURATION_MS = 900;

const ALL_CATEGORIES = [
  WASTE_CATEGORIES.RECYCLE,
  WASTE_CATEGORIES.ORGANIC,
  WASTE_CATEGORIES.INORGANIC,
  WASTE_CATEGORIES.EWASTE,
];

// Dễ: 45s, chưa có thùng điện tử. Khó: 20s, sai trừ 10.
export const LEVELS = {
  easy: { time: 45, categories: ALL_CATEGORIES.slice(0, 3), penalty: 5 },
  normal: { time: 30, categories: ALL_CATEGORIES, penalty: 5 },
  hard: { time: 20, categories: ALL_CATEGORIES, penalty: 10 },
};

function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function useGameEngine() {
  const [screen, setScreen] = useState('start'); // 'start' | 'playing' | 'result'
  const [level, setLevel] = useState('normal');
  const levelRef = useRef('normal');
  const cfg = LEVELS[level];
  const [timeLeft, setTimeLeft] = useState(LEVELS.normal.time);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [currentItem, setCurrentItem] = useState(null);
  const [isShaking, setIsShaking] = useState(false);
  const [shakeSeed, setShakeSeed] = useState(0);
  const [wrongToast, setWrongToast] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [mistakes, setMistakes] = useState([]); // món đã chọn sai, mỗi món một lần
  const [wrongCount, setWrongCount] = useState(0); // số lần chọn sai (mỗi lần đều tính)
  const [sessionId, setSessionId] = useState(0);

  // Refs phục vụ bộ sinh rác cân bằng 3 nhóm & không trùng liên tiếp
  const categoryBagRef = useRef([]);
  const itemsByCategoryRef = useRef({});
  const lastItemIdRef = useRef(null);

  // Refs phục vụ đồng hồ chuẩn xác & xử lý thao tác siêu nhanh không lệch state
  const endTimeRef = useRef(0);
  const lastTickSecondRef = useRef(null);
  const finishedRef = useRef(false);
  const screenRef = useRef('start');
  const currentItemRef = useRef(null);
  const streakRef = useRef(0);
  const eventIdRef = useRef(0);

  // Refs quản lý timeout để dọn sạch khi reset hoặc unmount
  const shakeTimerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const floatTimerRef = useRef(null);

  const clearFeedbackTimers = useCallback(() => {
    if (shakeTimerRef.current) {
      clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = null;
    }
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    if (floatTimerRef.current) {
      clearTimeout(floatTimerRef.current);
      floatTimerRef.current = null;
    }
  }, []);

  const resetGeneratorPools = useCallback(() => {
    categoryBagRef.current = [];
    itemsByCategoryRef.current = {};
    lastItemIdRef.current = null;
  }, []);

  /**
   * Sinh rác ngẫu nhiên:
   * - Chia túi 6 lượt (mỗi loại 2 món) đã xáo trộn để đảm bảo phân bổ đều 3 loại rác (1:1:1).
   * - Trong từng loại rác dùng bộ bài xáo trộn riêng và kiểm tra chặt `id !== prevId`
   *   để tuyệt đối KHÔNG lặp lại cùng 1 món 2 lần liên tiếp.
   */
  const spawnNextItem = useCallback((prevId = lastItemIdRef.current) => {
    if (categoryBagRef.current.length === 0) {
      categoryBagRef.current = shuffleArray([...LEVELS[levelRef.current].categories, ...LEVELS[levelRef.current].categories]);
    }

    const nextCategory = categoryBagRef.current.pop();

    if (
      !itemsByCategoryRef.current[nextCategory] ||
      itemsByCategoryRef.current[nextCategory].length === 0
    ) {
      const pool = WASTE_ITEMS.filter((item) => item.category === nextCategory);
      itemsByCategoryRef.current[nextCategory] = shuffleArray(pool);
    }

    const categoryDeck = itemsByCategoryRef.current[nextCategory];
    let pickIndex = categoryDeck.length - 1;

    if (categoryDeck[pickIndex]?.id === prevId && categoryDeck.length > 1) {
      pickIndex -= 1;
    } else if (categoryDeck[pickIndex]?.id === prevId) {
      // Trường hợp lá cuối trong bộ trùng với món vừa ra: nạp lại bộ mới khác prevId
      const freshPool = WASTE_ITEMS.filter(
        (item) => item.category === nextCategory && item.id !== prevId,
      );
      const replacement = freshPool[Math.floor(Math.random() * freshPool.length)];
      categoryDeck[pickIndex] = replacement;
    }

    const [picked] = categoryDeck.splice(pickIndex, 1);
    lastItemIdRef.current = picked.id;
    currentItemRef.current = picked;
    setCurrentItem(picked);
    return picked;
  }, []);

  const launchFreshRound = useCallback((nextLevel = levelRef.current) => {
    const { time } = LEVELS[nextLevel];
    levelRef.current = nextLevel;
    setLevel(nextLevel);
    soundManager.unlock();
    clearFeedbackTimers();
    resetGeneratorPools();

    finishedRef.current = false;
    lastTickSecondRef.current = null;
    streakRef.current = 0;
    endTimeRef.current = performance.now() + time * 1000;

    setScore(0);
    setStreak(0);
    setCorrectCount(0);
    setIsShaking(false);
    setWrongToast(null);
    setFeedback(null);
    setMistakes([]);
    setWrongCount(0);
    setTimeLeft(time);

    spawnNextItem(null);

    screenRef.current = 'playing';
    setScreen('playing');
    setSessionId((prev) => prev + 1);
  }, [clearFeedbackTimers, resetGeneratorPools, spawnNextItem]);

  const startGame = useCallback((levelKey) => {
    launchFreshRound(LEVELS[levelKey] ? levelKey : 'normal');
  }, [launchFreshRound]);

  const resetGame = useCallback(() => {
    launchFreshRound(); // chơi lại đúng cấp độ vừa chơi
  }, [launchFreshRound]);

  const goHome = useCallback(() => {
    screenRef.current = 'start';
    setScreen('start');
  }, []);

  const finishGame = useCallback(() => {
    if (finishedRef.current || screenRef.current !== 'playing') return;
    finishedRef.current = true;
    screenRef.current = 'result';
    clearFeedbackTimers();
    setIsShaking(false);
    setWrongToast(null);
    setFeedback(null);
    setTimeLeft(0);
    setScreen('result');
    try { localStorage.setItem('pickup_unlocked', '1'); } catch { /* chế độ riêng tư */ }
    soundManager.playFinish();
  }, [clearFeedbackTimers]);

  // Đồng hồ đếm ngược neo theo mốc thời gian thực (performance.now), không bị trôi nhịp khi re-render
  useEffect(() => {
    if (screen !== 'playing') return undefined;

    const tick = () => {
      const remainingMs = Math.max(0, endTimeRef.current - performance.now());
      const nextSeconds = Math.ceil(remainingMs / 1000);

      setTimeLeft((prev) => (prev !== nextSeconds ? nextSeconds : prev));

      if (nextSeconds >= 1 && nextSeconds <= 5 && lastTickSecondRef.current !== nextSeconds) {
        lastTickSecondRef.current = nextSeconds;
        soundManager.playCountdownTick();
      }

      if (remainingMs <= 0) finishGame();
    };

    tick();
    const intervalId = window.setInterval(tick, 80);
    return () => window.clearInterval(intervalId);
  }, [screen, sessionId, finishGame]);

  useEffect(() => () => clearFeedbackTimers(), [clearFeedbackTimers]);

  const handleSort = useCallback(
    (selectedCategory) => {
      if (screenRef.current !== 'playing' || finishedRef.current) return;
      if (endTimeRef.current - performance.now() <= 0) {
        finishGame();
        return;
      }

      const item = currentItemRef.current;
      if (!item || !LEVELS[levelRef.current].categories.includes(selectedCategory)) return;

      eventIdRef.current += 1;
      const eventId = eventIdRef.current;
      const isCorrect = item.category === selectedCategory;

      if (isCorrect) {
        const newStreak = streakRef.current + 1;
        const earnedPoints = newStreak >= 3 ? 20 : 10;

        streakRef.current = newStreak;
        setStreak(newStreak);
        setScore((prev) => prev + earnedPoints);
        setCorrectCount((prev) => prev + 1);

        const nextFeedback = {
          id: eventId,
          type: 'correct',
          points: earnedPoints,
          category: selectedCategory,
          hint: null,
        };
        setFeedback(nextFeedback);

        if (floatTimerRef.current) clearTimeout(floatTimerRef.current);
        floatTimerRef.current = setTimeout(() => {
          setFeedback((curr) => (curr?.id === eventId ? null : curr));
        }, FLOAT_DURATION_MS);

        soundManager.playCorrect(newStreak);
      } else {
        streakRef.current = 0;
        setStreak(0);
        setWrongCount((c) => c + 1);
        setMistakes((prev) => (prev.some((m) => m.id === item.id) ? prev : [...prev, item]));
        setScore((prev) => Math.max(0, prev - LEVELS[levelRef.current].penalty));

        setIsShaking(true);
        setShakeSeed(eventId);
        if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
        shakeTimerRef.current = setTimeout(() => {
          setIsShaking(false);
        }, SHAKE_DURATION_MS);

        const toastPayload = {
          id: eventId,
          message: item.wrongHint,
          messageVi: item.wrongHint,
          messageEn: item.wrongHintEn,
        };
        setWrongToast(toastPayload);
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        toastTimerRef.current = setTimeout(() => {
          setWrongToast((curr) => (curr?.id === eventId ? null : curr));
        }, TOAST_DURATION_MS);

        const nextFeedback = {
          id: eventId,
          type: 'wrong',
          points: -LEVELS[levelRef.current].penalty,
          category: selectedCategory,
          hint: item.wrongHint,
          hintVi: item.wrongHint,
          hintEn: item.wrongHintEn,
        };
        setFeedback(nextFeedback);

        if (floatTimerRef.current) clearTimeout(floatTimerRef.current);
        floatTimerRef.current = setTimeout(() => {
          setFeedback((curr) => (curr?.id === eventId ? null : curr));
        }, FLOAT_DURATION_MS);

        soundManager.playWrong();
      }

      spawnNextItem(item.id);
    },
    [spawnNextItem, finishGame],
  );

  return {
    screen,
    timeLeft,
    totalTime: cfg.time,
    level,
    categories: cfg.categories,
    score,
    streak,
    correctCount,
    currentItem,
    isShaking,
    shakeSeed,
    wrongToast,
    feedback,
    handleSort,
    startGame,
    resetGame,
    goHome,
    mistakes,
    wrongCount,
    sessionId,
  };
}

export default useGameEngine;
