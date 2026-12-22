import { SHEET_URL } from '../config';

const KEY = 'pending_reports';
const MAX_PENDING = 50;
const RETRY_MS = 20000; // gửi lỗi thì thử lại sau chừng này
const JITTER_MS = 6000; // rải đều các lượt kết thúc cùng lúc để Apps Script không bị dồn

const read = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
};
const write = (list) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(-MAX_PENDING)));
  } catch { /* chế độ riêng tư: bỏ qua, mất tối đa các báo cáo chưa gửi */ }
};

/**
 * Gửi một báo cáo và chờ Script trả lời (text/plain nên không cần preflight, đọc được phản hồi).
 * "ok" hoặc "bad request" là xong (dữ liệu sai thì gửi lại cũng vô ích); mọi thứ khác
 * (trang lỗi HTML do hết hàng chờ khoá, mạng đứt...) ném lỗi để giữ lại gửi sau.
 */
async function send(r) {
  const res = await fetch(SHEET_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(r) });
  const text = (await res.text()).trim();
  if (text !== 'ok' && text !== 'bad request') throw new Error(text.slice(0, 80));
}

let flushing = false;
let retryTimer = null;

/** Gửi lần lượt các báo cáo còn tồn; mỗi cái chỉ bị xoá khỏi hàng đợi sau khi gửi xong. */
export async function flushReports() {
  if (!SHEET_URL || flushing) return;
  flushing = true;
  try {
    for (;;) {
      const next = read()[0];
      if (!next) break;
      try {
        await send(next);
      } catch {
        clearTimeout(retryTimer);
        retryTimer = setTimeout(flushReports, RETRY_MS);
        break;
      }
      write(read().slice(1)); // đọc lại: có thể đã có báo cáo mới xếp thêm trong lúc chờ
    }
  } finally {
    flushing = false;
  }
}

/**
 * Xếp kết quả một lượt chơi vào hàng đợi rồi gửi sau một khoảng ngẫu nhiên 0-6 giây.
 * Sheet cộng dồn theo mã học sinh và ghi thêm một dòng nhật ký lượt.
 * meta: { mode: 'thu-thach' | 'nhat-rac', level?: 'easy' | 'normal' | 'hard' }. Không có mã thì bỏ qua.
 * Hàng đợi nằm trong localStorage nên tắt trang giữa chừng vẫn được gửi ở lần mở sau.
 */
export function reportStats(studentId, correct, total, meta = {}) {
  if (!studentId || !SHEET_URL || !(total > 0)) return;
  write([...read(), { id: studentId, correct, total, ...meta }]);
  setTimeout(flushReports, Math.random() * JITTER_MS);
}
