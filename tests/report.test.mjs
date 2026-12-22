import assert from 'node:assert/strict';
import { buildSync } from 'esbuild'; // đi kèm vite

// report.js import '../config' không đuôi nên phải gói lại trước khi Node đọc được
const [out] = buildSync({ entryPoints: ['src/utils/report.js'], bundle: true, format: 'esm', write: false }).outputFiles;
const bundle = 'data:text/javascript;base64,' + Buffer.from(out.contents).toString('base64');

const store = {};
globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => (store[k] = String(v)), removeItem: (k) => delete store[k] };
const sent = [];            // các thân gói tin đã tới "server"
let script = [];            // lần lượt các cách "server" trả lời
globalThis.fetch = async (_url, opts) => {
  const body = JSON.parse(opts.body);
  const how = script.shift() ?? 'ok';
  if (typeof how === 'function') await how();
  if (how === 'neterr') throw new TypeError('Failed to fetch');
  if (how === 'html') return { text: async () => '<!DOCTYPE html><html>Lỗi: Không thể khóa</html>' };
  sent.push(body);
  return { text: async () => (how === 'badreq' ? 'bad request' : 'ok') };
};
const { reportStats, flushReports } = await import(bundle);
const queue = () => JSON.parse(store.pending_reports ?? '[]');
const reset = () => { delete store.pending_reports; sent.length = 0; script = []; };

// 1) gửi thành công -> hàng đợi rỗng
reset(); reportStats('FHL11111', 3, 4, { mode: 'thu-thach' }); await flushReports();
assert.deepEqual(sent.map((s) => [s.id, s.correct, s.total, s.mode]), [['FHL11111', 3, 4, 'thu-thach']]);
assert.equal(queue().length, 0);

// 2) trang lỗi HTML (Script hết hàng chờ khoá) hoặc đứt mạng -> giữ lại, lần sau gửi bù
for (const bad of ['html', 'neterr']) {
  reset(); script = [bad]; reportStats('FHL22222', 1, 2); await flushReports();
  assert.equal(queue().length, 1, bad + ': không được mất báo cáo');
  assert.equal(sent.length, 0);
  await flushReports(); // lần sau server ổn
  assert.equal(queue().length, 0, bad + ': gửi bù thành công');
  assert.equal(sent.length, 1);
}

// 3) "bad request" -> bỏ, không gửi lại mãi
reset(); script = ['badreq']; reportStats('FHL33333', 1, 1); await flushReports();
assert.equal(queue().length, 0);

// 4) hai lời gọi flush cùng lúc -> mỗi báo cáo gửi đúng một lần, đúng thứ tự
reset(); reportStats('A0001', 1, 1); reportStats('B0002', 2, 2);
await Promise.all([flushReports(), flushReports()]);
assert.deepEqual(sent.map((s) => s.id), ['A0001', 'B0002']);

// 5) báo cáo mới xếp thêm trong lúc đang chờ gửi cái trước vẫn được gửi, không bị ghi đè
reset(); reportStats('C0003', 1, 1);
script = [async () => { reportStats('D0004', 2, 2); await new Promise((r) => setTimeout(r, 20)); }];
await flushReports();
assert.deepEqual(sent.map((s) => s.id), ['C0003', 'D0004']);
assert.equal(queue().length, 0);

console.log('report queue ok');
process.exit(0);
