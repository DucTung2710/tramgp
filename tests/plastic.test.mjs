import assert from 'node:assert/strict';
import { PLASTIC_CODES, PLASTIC_INFO } from '../src/data/plasticInfo.js';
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
