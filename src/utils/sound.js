// Âm thanh tổng hợp bằng Web Audio API, không dùng file ngoài.
const MASTER_VOLUME = 0.6;

class SoundManager {
  ctx = null;
  master = null;
  muted = false;

  /** Gọi trong một sự kiện chạm/click để mobile cho phép phát âm thanh. */
  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : MASTER_VOLUME;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  #ready() {
    if (this.muted) return false;
    this.unlock();
    return Boolean(this.ctx);
  }

  #tone(freq, start, duration, { type = 'sine', volume = 0.25, slideTo } = {}) {
    const t = this.ctx.currentTime + start;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + duration);
    // Envelope nhanh để tránh tiếng "lụp bụp"
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain).connect(this.master);
    osc.start(t);
    osc.stop(t + duration + 0.03);
  }

  /** "Ting" trong trẻo, cao độ tăng một nửa cung mỗi bậc combo (tối đa 8 bậc). */
  playCorrect(comboCount = 0) {
    if (!this.#ready()) return;
    const base = 880 * 2 ** (Math.min(comboCount, 8) / 12);
    this.#tone(base, 0, 0.18, { type: 'triangle', volume: 0.22 });
    this.#tone(base * 1.5, 0.06, 0.26, { volume: 0.16 });
    if (comboCount >= 3) this.#tone(base * 2, 0.12, 0.22, { volume: 0.1 });
  }

  /** "Buzz" trầm, ngắn, không chói. */
  playWrong() {
    if (!this.#ready()) return;
    this.#tone(196, 0, 0.24, { type: 'square', volume: 0.07, slideTo: 130 });
    this.#tone(147, 0, 0.26, { type: 'triangle', volume: 0.18, slideTo: 98 });
  }

  /** Tích tắc nhẹ cho 5 giây cuối. */
  playCountdownTick() {
    if (!this.#ready()) return;
    this.#tone(1320, 0, 0.05, { type: 'square', volume: 0.05 });
    this.#tone(660, 0, 0.08, { volume: 0.08 });
  }

  #lastFinishAt = 0;

  /** Arpeggio Đô trưởng + hợp âm + lấp lánh kiểu pháo giấy. */
  playFinish() {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - this.#lastFinishAt < 400) return;
    this.#lastFinishAt = now;
    if (!this.#ready()) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      this.#tone(f, i * 0.11, 0.3, { type: 'triangle', volume: 0.2 }),
    );
    [523.25, 659.25, 783.99, 1046.5].forEach((f) =>
      this.#tone(f, 0.5, 0.9, { volume: 0.1 }),
    );
    for (let i = 0; i < 10; i += 1) {
      this.#tone(1800 + Math.random() * 1600, 0.55 + i * 0.07, 0.09, { volume: 0.05 });
    }
  }

  setMuted(value) {
    this.muted = Boolean(value);
    if (this.master) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : MASTER_VOLUME, this.ctx.currentTime, 0.02);
    }
  }

  isMuted() {
    return this.muted;
  }
}

export const soundManager = new SoundManager();
