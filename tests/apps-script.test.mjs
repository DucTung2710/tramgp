import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

// Sheet giả đủ dùng cho Code.gs: nhiều tab, A1 notation, công thức lưu dạng chuỗi
const colNum = (s) => [...s].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0);
const a1 = (ref) => {
  const [p, q] = ref.split(':');
  const parse = (x) => { const m = x.match(/^([A-Z]+)(\d+)$/); return [Number(m[2]), colNum(m[1])]; };
  const [r1, c1] = parse(p); const [r2, c2] = parse(q || p);
  return [r1, c1, r2 - r1 + 1, c2 - c1 + 1];
};
function makeSheet(name) {
  const cells = [];
  const sh = {
    name, cells, formats: {},
    getName: () => name,
    getLastRow: () => cells.filter((r) => r && r.some((v) => v !== undefined && v !== '')).length ? cells.length : 0,
    appendRow(r) { cells.push([...r]); },
    getRange(r, c, nr = 1, nc = 1) {
      if (typeof r === 'string') [r, c, nr, nc] = a1(r);
      const each = (f) => { for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) f(r - 1 + i, c - 1 + j, i, j); };
      return {
        getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => cells[r - 1 + i]?.[c - 1 + j] ?? '')),
        setValue(v) { (cells[r - 1] ??= [])[c - 1] = v; return this; },
        setValues(vs) { each((y, x, i, j) => ((cells[y] ??= [])[x] = vs[i][j])); return this; },
        setFormula(f) { (cells[r - 1] ??= [])[c - 1] = f; return this; },
        setNumberFormat(f) { each((y, x) => (sh.formats[`${y + 1},${x + 1}`] = f)); return this; },
      };
    },
  };
  return sh;
}
const sheets = [makeSheet('Sheet1')];
const ss = {
  getSheets: () => sheets,
  getSheetByName: (n) => sheets.find((s) => s.name === n) ?? null,
  getNumSheets: () => sheets.length,
  insertSheet(n, idx) { const s = makeSheet(n); sheets.splice(idx, 0, s); return s; },
};
const store = {};
const ctx = {
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => store[k] ?? null, setProperty: (k, v) => (store[k] = v) }) },
  SpreadsheetApp: { openById: () => ss },
  ContentService: { createTextOutput: (t) => t },
};
vm.createContext(ctx);
// argv[2] = latin1 mô phỏng việc dán sai mã hoá (PowerShell 5.1 đọc file UTF-8 như ANSI)
vm.runInContext(fs.readFileSync(new URL('../apps-script/Code.example.gs', import.meta.url)).toString(process.argv[2] === 'latin1' ? 'latin1' : 'utf8'), ctx);
const post = (o) => ctx.doPost({ postData: { contents: JSON.stringify(o) } });
const [main] = sheets;
const log = () => ss.getSheetByName('Lượt chơi');
const prog = () => ss.getSheetByName('Tiến bộ');

// lượt 1: 3/6 = 50%
assert.equal(post({ id: 'fhl12345', correct: 3, total: 6, mode: 'thu-thach', level: 'normal' }), 'ok');
assert.deepEqual(main.cells, [['MHS', 'Tỷ lệ đúng'], ['FHL12345', 0.5]]);
assert.deepEqual(sheets.map((s) => s.name), ['Sheet1', 'Lượt chơi', 'Tiến bộ'], 'tab mới nằm sau tab chính');
assert.equal(log().cells.length, 2);
assert.deepEqual(log().cells[1].slice(1), ['FHL12345', 'thu-thach', 'normal', 3, 6, 0.5, 1]);
assert.deepEqual(prog().cells[1].slice(0, 5), ['FHL12345', 0.5, 0.5, 1, 0]);

// lượt 2: 9/10 = 90% -> cộng dồn 12/16, lần đầu vẫn 50%
assert.equal(post({ id: 'FHL12345', correct: 9, total: 10, mode: 'nhat-rac' }), 'ok');
assert.equal(main.cells.length, 2);
assert.equal(main.cells[1][1], 12 / 16);
assert.equal(log().cells.length, 3);
assert.deepEqual(log().cells[2].slice(1), ['FHL12345', 'nhat-rac', '', 9, 10, 0.9, 2]);
assert.equal(prog().cells.length >= 2, true);
const row = prog().cells[1];
assert.deepEqual([row[0], row[1], row[2], row[3]], ['FHL12345', 0.5, 0.9, 2]);
assert.ok(Math.abs(row[4] - 0.4) < 1e-9);

// học sinh thứ hai chỉ chơi 1 lượt: không được tính vào tổng kết (công thức dùng D>=2)
assert.equal(post({ id: 'FHL00001', correct: 1, total: 1, mode: 'thu-thach', level: 'hard' }), 'ok');
assert.equal(main.cells.length, 3);
assert.equal(prog().cells[2][0], 'FHL00001', 'học sinh mới nằm ngay dưới học sinh trước, không bị đẩy qua phần tổng kết');
assert.equal(prog().cells[3][0], undefined);
assert.equal(prog().cells[0][6], 'Tổng kết');
// tổng kết là số tính sẵn: chỉ FHL12345 đã chơi từ 2 lượt (50% -> 90%)
assert.equal(prog().cells[1][7], 0.5);
assert.equal(prog().cells[2][7], 0.9);
assert.equal(prog().cells[3][7], 1);
assert.ok(!prog().cells.flat().some((v) => typeof v === 'string' && v.startsWith('=')), 'không dùng công thức');

// dữ liệu lạ: mode/level không hợp lệ không làm hỏng, ghi "khac"/trống
assert.equal(post({ id: 'FHL00002', correct: 2, total: 2, mode: 'xxx', level: 'yyy' }), 'ok');
assert.deepEqual(log().cells.at(-1).slice(2, 4), ['khac', '']);
// dữ liệu xấu bị từ chối và không đổi số đã có
const before = JSON.stringify([main.cells, log().cells, prog().cells, store]);
for (const bad of [{ id: 'x', correct: 1, total: 1 }, { id: 'FHL12345', correct: 5, total: 3 }, { id: 'FHL12345', correct: 1, total: 9999 }, { id: 'FHL12345', correct: -1, total: 3 }, { id: 'FHL12345', correct: 0, total: 0 }]) {
  assert.equal(post(bad), 'bad request', JSON.stringify(bad));
}
assert.equal(JSON.stringify([main.cells, log().cells, prog().cells, store]), before);

// bản game cũ (không có mode/level) vẫn nhận được
assert.equal(post({ id: 'FHL00003', correct: 1, total: 2 }), 'ok');
assert.deepEqual(log().cells.at(-1).slice(2, 4), ['khac', '']);
// Code.gs (có mã Sheet thật, không lên git) chỉ được khác bản mẫu ở đúng dòng mã
const real = new URL('../apps-script/Code.gs', import.meta.url);
if (fs.existsSync(real)) {
  const body = (url) => fs.readFileSync(url, 'utf8').replace(/\r/g, '').replace(/^const SPREADSHEET_ID = .*$/m, '');
  assert.equal(body(real), body(new URL('../apps-script/Code.example.gs', import.meta.url)), 'Code.gs lệch với Code.example.gs');
}
console.log('apps script v2 ok (' + (process.argv[2] || 'utf8') + ')');
