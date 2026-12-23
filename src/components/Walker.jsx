import { useEffect, useImperativeHandle, useRef } from 'react';
import headHappy from '../assets/walker-head.webp';
import headEffort from '../assets/walker-head-throw.webp';
import { advance } from '../utils/walk';

// Vẽ trong khung 100 × 132 đơn vị, nhìn sang phải, chân chạm đất ở y = 124.
// Khớp được tính lại mỗi khung hình nên chuyển động liền, không nhảy hình.
const GROUND = 124;
const LEG = 18; // đùi và cẳng chân bằng nhau
const ARM = 13;
const CROUCH_S = 0.5; // cúi xuống rồi đứng lên
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
const rad = (deg) => (deg * Math.PI) / 180;
const mix = (a, b, t) => a + (b - a) * t;
const ease = (rate, dt) => 1 - Math.exp(-rate * dt);
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
// đầu mút của đoạn dài len; góc 0 = chĩa xuống, 90 = chĩa về phía trước
const reach = ([x, y], len, deg) => [x + len * Math.sin(rad(deg)), y + len * Math.cos(rad(deg))];
const path = (...points) => `M${points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')}`;

// góc khớp (độ): lưng; vai + khuỷu tay trước/sau; hông + gối chân trước/sau
const IDLE = { lean: 0, fa: 12, fe: 16, ba: -12, be: 16, fh: 5, fk: 0, bh: -5, bk: 0 };
const CARRY = { ...IDLE, fa: 35, fe: 60, ba: 35, be: 60 };
const CROUCH = { lean: 38, fa: 20, fe: 8, ba: 8, be: 14, fh: 50, fk: 95, bh: -8, bk: 72 };
const THROW = {
  hug: { ...CARRY, lean: -3, fe: 75, be: 75 },
  windup: { ...IDLE, lean: -9, fa: -92, fe: -22, ba: 75, be: 15, fh: 20, bh: -24 },
  release: { ...IDLE, lean: 16, fa: 108, fe: -6, ba: -40, be: 22, fh: 30, fk: 20, bh: -30 },
  follow: { ...IDLE, lean: 12, fa: 55, fe: 12, ba: -30, be: 22, fh: 22, fk: 14, bh: -24, bk: 30 },
};

// một cành tay/chân: nét viền đậm ở dưới, nét màu ở trên, khớp liền không lộ mối
const Limb = ({ name, color, edge, width }) => (
  <g data-p={name} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path stroke={edge} strokeWidth={width + 2.6} />
    <path stroke={color} strokeWidth={width} />
  </g>
);
const Arm = ({ side }) => (
  <>
    <Limb name={`${side}Arm`} color="#4b5368" edge="#2a3042" width={5.2} />
    <Limb name={`${side}Sleeve`} color="#f97a26" edge="#a84a0c" width={8.4} />
    <circle data-p={`${side}Hand`} r="4.3" fill="#4b5368" stroke="#2a3042" strokeWidth="1.4" />
  </>
);
const Leg = ({ side }) => (
  <>
    <Limb name={`${side}Leg`} color="#4b5368" edge="#2a3042" width={6.6} />
    <path data-p={`${side}Shoe`} d="M-6 1Q-6 -4 0 -4L3 -3Q8 -2 8 1Q8 3.5 3 3.5L-3 3.5Q-6 3.5 -6 1Z" fill="#333a4e" stroke="#232839" strokeWidth="1.2" />
  </>
);

/**
 * Người que trong công viên: chạy theo chuột (hoặc chỗ vừa chạm).
 * ref.walkTo(x, y) đi tới điểm (px trong công viên); ref.pickUp(x, y) tới cúi nhặt;
 * ref.putDown() cúi đặt món xuống; ref.toss(emoji, el) ôm, lấy đà, ném vào el.
 */
export default function Walker({ ref, parkRef, emoji }) {
  const root = useRef(null);
  const s = useRef({ x: null, y: null, speed: 0, unit: 1, height: 0, face: 1, flip: 1, phase: 0, weight: 0, time: 0, pose: { ...IDLE }, mouse: null, goal: null, action: null, t: 0, atBottom: null, held: null, thrown: false });
  s.current.held = emoji;
  if (!emoji) s.current.thrown = false;

  useImperativeHandle(ref, () => {
    const st = s.current;
    const walkTo = (x, y) => new Promise((done) => { st.goal = { x, y, done }; });
    const crouch = (atBottom) => Object.assign(st, { action: 'crouch', t: 0, atBottom });
    return {
      walkTo,
      // đứng chếch một bên rồi cúi với tay; trả về lúc tay chạm đất
      async pickUp(x, y) {
        const face = x >= st.x ? 1 : -1;
        await walkTo(x - face * 30 * st.unit, y + 18 * st.unit);
        st.face = face;
        await new Promise(crouch);
      },
      // cúi đặt món đang cầm; trả về chỗ đặt (px trong công viên)
      async putDown() {
        await new Promise(crouch);
        return { x: st.x + st.face * 30 * st.unit, y: st.y - 18 * st.unit };
      },
      async toss(what, target) {
        for (const [action, ms] of [['hug', 220], ['windup', 300], ['release', 110]]) {
          st.action = action;
          await sleep(ms);
        }
        const from = root.current?.querySelector('[data-p="fHand"]').getBoundingClientRect();
        const to = target?.getBoundingClientRect();
        st.action = 'follow';
        st.thrown = true; // món rời tay từ đây
        if (from && to) {
          const fly = document.createElement('span');
          fly.textContent = what;
          fly.style.cssText = 'position:fixed;left:0;top:0;z-index:60;font-size:2.2rem;line-height:1;pointer-events:none';
          document.body.append(fly);
          const a = { x: from.left + from.width / 2, y: from.top + from.height / 2 };
          const b = { x: to.left + to.width / 2, y: to.top + to.height * 0.35 };
          const at = (x, y, deg) => ({ transform: `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${deg}deg)` });
          await fly.animate(
            [at(a.x, a.y, 0), at((a.x + b.x) / 2, Math.min(a.y, b.y) - 70, 200), at(b.x, b.y, 400)],
            { duration: 480, easing: 'ease-in', fill: 'forwards' },
          ).finished;
          fly.remove();
        }
        st.action = null;
      },
    };
  }, []);

  useEffect(() => {
    const st = s.current;
    const park = parkRef.current;
    const el = root.current;
    const p = Object.fromEntries([...el.querySelectorAll('[data-p]')].map((node) => [node.dataset.p, node]));
    const draw = (name, d) => { for (const line of p[name].children) line.setAttribute('d', d); };
    const show = (node, visible) => { node.style.display = visible ? '' : 'none'; };

    const onPointer = (e) => {
      if (e.button > 0) return; // chuột phải là "nhả món", không phải chỗ đi tới
      const r = park.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
      st.mouse = { x: e.clientX - r.left, y: e.clientY - r.top + 40 }; // đứng hơi dưới con trỏ để không che món
    };
    window.addEventListener('pointermove', onPointer);
    window.addEventListener('pointerdown', onPointer);

    let frame;
    let last = null;
    const loop = (now) => {
      const dt = last === null ? 0 : Math.min(0.05, (now - last) / 1000);
      last = now;
      st.time += dt;
      const w = park.clientWidth;
      const h = park.clientHeight;
      const height = Math.round(clamp(w * 0.19, 96, 150));
      const width = Math.round((height * 100) / 132);
      st.unit = height / 132;
      if (st.x === null) { st.x = w / 2; st.y = h * 0.75; }

      // đi
      const aim = st.goal || (!st.action && st.mouse);
      const target = aim && { x: clamp(aim.x, width * 0.4, w - width * 0.4), y: clamp(aim.y, height * 0.75, h - 5) };
      const { move, dx, left } = advance(st, target, !!st.goal, dt);
      if (Math.abs(dx) > 14 && st.speed > 20) st.face = dx < 0 ? -1 : 1;
      if (st.goal && left < 4) {
        st.goal.done();
        st.goal = null;
        st.mouse = null; // đứng yên tại đó tới khi chuột nhúc nhích
        st.speed = 0;
      }
      st.phase += (move / ((30 + st.speed * 0.05) * st.unit)) * Math.PI; // bước theo quãng đi nên chân không trượt
      st.weight += (Math.min(1, (dt ? move / dt : 0) / 80) - st.weight) * ease(10, dt);

      // tư thế nền theo việc đang làm, trộn dần từ tư thế cũ
      const held = !!st.held && !st.thrown;
      let base = held ? CARRY : IDLE;
      if (st.action === 'crouch') {
        st.t += dt;
        const k = st.t / CROUCH_S;
        if (k >= 0.5 && st.atBottom) { st.atBottom(); st.atBottom = null; }
        if (k >= 1) st.action = null;
        else base = Object.fromEntries(Object.entries(base).map(([key, v]) => [key, mix(v, CROUCH[key], Math.sin(Math.PI * k))]));
      } else if (st.action) base = THROW[st.action];
      for (const key in base) st.pose[key] += (base[key] - st.pose[key]) * ease(16, dt);

      // chu kỳ bước chồng lên tư thế nền
      const sin = Math.sin(st.phase);
      const cos = Math.cos(st.phase);
      const walk = st.weight;
      const swing = held ? 0 : walk; // đang bê thì tay giữ yên trên món đồ
      const a = st.pose;
      const lean = a.lean + 7 * walk;
      const fh = mix(a.fh, 30 * sin, walk);
      const bh = mix(a.bh, -30 * sin, walk);
      const fk = mix(a.fk, 8 + 55 * Math.max(0, cos), walk);
      const bk = mix(a.bk, 8 + 55 * Math.max(0, -cos), walk);
      const arms = { f: [mix(a.fa, -42 * sin, swing), mix(a.fe, 62, swing)], b: [mix(a.ba, 42 * sin, swing), mix(a.be, 62, swing)] };

      // hông cao vừa đủ để bàn chân thấp nhất chạm đất
      const drop = (hip, knee) => LEG * Math.cos(rad(hip)) + LEG * Math.cos(rad(hip - knee));
      const hipY = GROUND - Math.max(drop(fh, fk), drop(bh, bk)) - 1.5 * walk * cos * cos;
      const body = hipY + (1 - walk) * Math.sin(st.time * 2.4) * 0.8; // đứng yên thì thở nhẹ
      const cosL = Math.cos(rad(lean));
      const sinL = Math.sin(rad(lean));
      let hand = [0, 0];
      for (const [side, hipAngle, knee, off] of [['f', fh, fk, 1], ['b', bh, bk, -1]]) {
        const hip = [50 + off * 4, hipY];
        const bend = reach(hip, LEG, hipAngle);
        const foot = reach(bend, LEG, hipAngle - knee);
        draw(`${side}Leg`, path(hip, bend, foot));
        p[`${side}Shoe`].setAttribute('transform', `translate(${foot[0] + 2} ${foot[1]})`);

        const [upper, elbow] = arms[side];
        const shoulder = [50 + off * 7 * cosL + 24 * sinL, body + off * 7 * sinL - 24 * cosL];
        const joint = reach(shoulder, ARM, upper);
        const tip = reach(joint, ARM, upper + elbow);
        draw(`${side}Arm`, path(shoulder, joint, tip));
        draw(`${side}Sleeve`, path(shoulder, reach(shoulder, ARM * 0.55, upper)));
        p[`${side}Hand`].setAttribute('cx', tip[0]);
        p[`${side}Hand`].setAttribute('cy', tip[1]);
        if (side === 'f') hand = tip;
      }
      p.torso.setAttribute('transform', `translate(50 ${body}) rotate(${lean})`);

      // quay người mượt, chữ trên áo không bị soi gương
      st.flip += (st.face - st.flip) * ease(20, dt);
      const sx = Math.abs(st.flip) < 0.12 ? 0.12 * st.face : st.flip;
      p.flip.setAttribute('transform', `translate(50 0) scale(${sx} 1) translate(-50 0)`);
      p.fpt.setAttribute('transform', sx < 0 ? 'translate(4 0) scale(-1 1)' : '');

      const effort = st.action === 'windup' || st.action === 'release' || st.action === 'follow';
      show(p.happy, !effort);
      show(p.effort, effort);
      show(p.item, held);
      p.item.setAttribute('x', hand[0] - 3);
      p.item.setAttribute('y', hand[1] - 8);

      if (st.height !== height) {
        st.height = height;
        el.style.height = `${height}px`;
        el.style.width = `${width}px`;
      }
      el.style.transform = `translate3d(${st.x - width / 2}px, ${st.y - (height * GROUND) / 132}px, 0)`;
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerdown', onPointer);
    };
  }, [parkRef]);

  return (
    <div ref={root} aria-hidden="true" className="walker pointer-events-none absolute left-0 top-0 z-20 will-change-transform">
      <svg viewBox="0 0 100 132" className="h-full w-full overflow-visible">
        <ellipse cx="50" cy="126" rx="21" ry="4.5" fill="#0f172a" opacity="0.18" />
        <g data-p="flip">
          <Arm side="b" />
          <Leg side="b" />
          <Leg side="f" />
          <g data-p="torso">
            <path d="M-12 -30Q-16 -28 -15 -19L-13 1Q-12 4 -7 4L9 4Q14 4 14 1L16 -19Q17 -28 12 -30Q0 -34 -12 -30Z" fill="#f97a26" stroke="#a84a0c" strokeWidth="1.6" />
            <path d="M-6 -31L1 -23L-8 -22ZM9 -31L2 -23L11 -22Z" fill="#ffa764" stroke="#a84a0c" strokeWidth="1" />
            <text data-p="fpt" x="2" y="-6" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">FPT</text>
            <image data-p="happy" href={headHappy} x="-25" y="-82" width="54" height="54" />
            <image data-p="effort" href={headEffort} x="-25" y="-82" width="54" height="54" style={{ display: 'none' }} />
          </g>
          <text data-p="item" textAnchor="middle" dominantBaseline="central" fontSize="30">{emoji}</text>
          <Arm side="f" />
        </g>
      </svg>
    </div>
  );
}
