import assert from 'node:assert/strict';
import { advance, FOLLOW_PX_S, GAP_PX } from '../src/utils/walk.js';

const run = (goal, seconds) => {
  const st = { x: 0, y: 0, speed: 0 };
  let last = 0;
  let jerk = 0; // quãng đi giữa hai khung liền nhau chênh nhiều nhất bao nhiêu
  let fastest = 0;
  let left = Infinity;
  for (let t = 0; t < seconds; t += 1 / 60) {
    const step = advance(st, { x: 400, y: 0 }, goal, 1 / 60);
    jerk = Math.max(jerk, Math.abs(step.move - last));
    fastest = Math.max(fastest, step.move * 60);
    assert.ok(st.x <= 400, 'đi lố đích');
    last = step.move;
    left = step.left;
  }
  return { left, jerk, fastest };
};

const walk = run(true, 4);
assert.ok(walk.left < 4, `không tới đích, còn ${walk.left}`); // Walker coi < 4px là tới nơi
assert.ok(walk.jerk < 1.5, `giật ${walk.jerk}px`); // quá 1,5px một khung thì mắt thấy khựng

const follow = run(false, 8);
assert.ok(follow.left > GAP_PX - 8 && follow.left < GAP_PX + 4, `đứng cách ${follow.left}px`);
assert.ok(follow.jerk < 1.5 && follow.fastest <= FOLLOW_PX_S);

// khung đầu tiên (dt = 0) và đang đứng ngay trên đích: không được ra NaN
for (const [target, dt] of [[{ x: 9, y: 9 }, 0], [{ x: 0, y: 0 }, 1 / 60], [null, 1 / 60]]) {
  const st = { x: 0, y: 0, speed: 0 };
  assert.equal(advance(st, target, true, dt).move, 0);
  assert.deepEqual([st.x, st.y], [0, 0]);
}
console.log('walk ok');
