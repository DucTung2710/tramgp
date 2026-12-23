import assert from 'node:assert/strict';
import { newDeck, PLASTIC_CODES, PLASTIC_INFO, PLASTIC_PAIRS } from '../src/data/plasticInfo.js';
import { WASTE_ITEMS } from '../src/data/wasteItems.js';

const ids = new Set(WASTE_ITEMS.map((i) => i.id));
assert.deepEqual(Object.keys(PLASTIC_INFO).filter((id) => !ids.has(id)), []);
assert.deepEqual(WASTE_ITEMS.filter((i) => i.id.startsWith('pla-') && !PLASTIC_INFO[i.id]).map((i) => i.id), []);
console.log('plastic cards ok', Object.keys(PLASTIC_INFO).length);
assert.deepEqual(PLASTIC_CODES.map((c) => c.n), [1, 2, 3, 4, 5, 6, 7]);
// thùng trên thẻ mã nhựa phải khớp với thùng game chấm cho món cùng mã
for (const item of WASTE_ITEMS) {
  const n = Number(PLASTIC_INFO[item.id]?.[0]?.match(/#(\d)/)?.[1]);
  if (n) assert.equal(item.category, PLASTIC_CODES[n - 1].bin, item.id);
}
console.log('plastic codes ok');

// bộ bài lật thẻ: 6 cặp, mỗi mã đúng một thẻ số và một thẻ đồ vật
const deck = newDeck();
assert.equal(deck.length, 12);
assert.equal(new Set(deck.map((c) => c.id)).size, 12);
for (const n of new Set(deck.map((c) => c.n))) {
  assert.deepEqual(deck.filter((c) => c.n === n).map((c) => c.side).sort(), ['code', 'item']);
  assert.ok(PLASTIC_PAIRS[n], `thiếu đồ vật cho mã ${n}`);
}
console.log('memory deck ok');

// danh sách rác: không trùng mã, không trùng tên, thùng hợp lệ
for (const key of ['id', 'name', 'nameEn']) {
  const values = WASTE_ITEMS.map((i) => i[key]);
  assert.deepEqual(values.filter((v, n) => values.indexOf(v) !== n), [], `trùng ${key}`);
}
assert.ok(WASTE_ITEMS.every((i) => ['recycle', 'organic', 'inorganic', 'ewaste'].includes(i.category)));
console.log('waste items ok', WASTE_ITEMS.length);
