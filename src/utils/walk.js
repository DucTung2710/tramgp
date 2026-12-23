export const FOLLOW_PX_S = 150; // đi theo chuột thong thả
export const WALK_PX_S = 280; // tới món rác / tới thùng
export const GAP_PX = 28; // đứng cách con trỏ một đoạn, không dính sát

/**
 * Một nhịp di chuyển. Tốc độ đổi dần nên không có lúc nào giật cục. Sửa st.x, st.y, st.speed.
 * goal=true: đi tới tận đích, không lố; ngược lại (theo chuột) thì chừa GAP_PX.
 */
export function advance(st, target, goal, dt) {
  const dx = target ? target.x - st.x : 0;
  const dy = target ? target.y - st.y : 0;
  const dist = Math.hypot(dx, dy);
  let want = 0;
  if (target) want = goal ? Math.min(WALK_PX_S, 40 + dist * 4) : Math.min(FOLLOW_PX_S, Math.max(0, dist - GAP_PX) * 3);
  // hãm nhanh hơn tăng tốc để không lao quá đích
  st.speed += (want - st.speed) * (1 - Math.exp(-(want < st.speed ? 14 : 7) * dt));
  const move = Math.min(st.speed * dt, dist);
  if (move > 0) {
    st.x += (dx / dist) * move;
    st.y += (dy / dist) * move;
  }
  return { move, dx, left: dist - move };
}
