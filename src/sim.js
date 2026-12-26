import { makeRandom, pick } from './random.js';

/** The rules of the floor. Knows nothing about pictures, sound or real time. */
/** 0 up, 1 right, 2 down, 3 left */
export const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
/**
 * The same amount of floor, lying down for a computer or standing up for a phone.
 * furniture: things nobody can walk through. Quiet days have less of it.
 */
const FLOORS = {
  wide: { cols: 13, rows: 8, start: [1, 4], door: [12, 4], light: [11, 1], furniture: [[3, 2, 'desk'], [6, 5, 'plant'], [9, 2, 'desk'], [9, 6, 'cabinet'], [4, 6, 'cooler']] },
  tall: { cols: 8, rows: 13, start: [1, 10], door: [7, 6], light: [6, 1], furniture: [[2, 3, 'desk'], [5, 6, 'plant'], [2, 8, 'desk'], [5, 10, 'cabinet'], [6, 3, 'cooler']] },
};
const SNACKS = ['donut', 'coffee', 'sandwich', 'apple', 'icecream'];
const BITES = 4, STARE = 8, MERCY = 2;
/** Beats of each reaction that count in the light. Everything before them is time to notice. */
const COUNTS = { freeze: [2, 5], march: [2, 5], dance: [2, 5], spin: [4, 4], wall: [5, 6], buddy: [5, 6] };

export function createSim(shift, seed, shape = 'wide') {
  const { cols, rows, start, door, light, furniture } = FLOORS[shape];
  const random = makeRandom(seed), schedule = makeRandom(seed ^ 0x5bd1e995);
  const S = {
    shift, cols, rows, beat: shift.beat, clock: 0, tick: 0, events: [],
    furniture: [], snacks: [], robots: [], eaten: 0, need: shift.need, open: false, won: false, caught: null,
    sign: null, shown: {}, known: {}, stare: 0, grace: 0, hunger: 1, away: false,
    door: { x: door[0], y: door[1] },
    light: { x: light[0], y: light[1], tx: light[0], ty: light[1], wait: 1.5, r: shift.radius },
  };
  const me = S.me = { x: start[0], y: start[1], fx: start[0], fy: start[1], movedAt: -9, dir: 1, act: 'still', d: -1, still: 0, litAct: false, spunAt: -99, spinT: -9, bumpT: -9, bumpD: 0 };
  let nextAt = 6, asked = 0;

  const emit = (type, more) => S.events.push({ type, ...more });
  const inside = (x, y) => x >= 0 && y >= 0 && x < cols && y < rows;
  const onEdge = (x, y) => x === 0 || y === 0 || x === cols - 1 || y === rows - 1;
  const solid = (x, y) => !inside(x, y) || S.furniture.some(c => c.x === x && c.y === y);
  const robotAt = (x, y) => S.robots.find(r => r.x === x && r.y === y);
  const snackAt = (x, y) => S.snacks.find(s => s.x === x && s.y === y);
  const isDoor = (x, y) => x === S.door.x && y === S.door.y;
  const far = () => Math.hypot(me.x - S.light.x, me.y - S.light.y);
  const lit = () => far() < S.light.r;
  const free = (x, y) => !solid(x, y) && !robotAt(x, y) && !(me.x === x && me.y === y) && !snackAt(x, y) && !isDoor(x, y);
  const hasBuddy = (x, y, self) => DIRS.some(([a, b]) => { const r = robotAt(x + a, y + b); return (r && r !== self) || (self && me.x === x + a && me.y === y + b); });

  function addRobot(x, y) {
    const robot = { x, y, fx: x, fy: y, movedAt: -9, dir: Math.floor(random() * 4), spinT: -9, lag: random() < 0.7 ? 0 : 1, off: false, hold: false, tint: Math.floor(random() * 3), blink: random() * 5 };
    S.robots.push(robot);
    return robot;
  }

  function putSnack() {
    if (S.need - S.eaten - S.snacks.length <= 0 || S.snacks.length >= 2) return;
    for (let i = 0; i < 300; i++) {
      const x = Math.floor(random() * cols), y = Math.floor(random() * rows);
      const hidden = S.furniture.some(f => f.x === x && f.y === y + 1);
      if (hidden || !free(x, y) || Math.hypot(x - me.x, y - me.y) < 3 || S.snacks.some(s => Math.hypot(s.x - x, s.y - y) < 4)) continue;
      S.snacks.push({ x, y, kind: pick(SNACKS, random), left: BITES, born: S.clock });
      return;
    }
  }

  /* ---------- the light ---------- */
  function aim() {
    const L = S.light;
    if (random() < shift.near) { L.tx = me.x + (random() - 0.5) * 5; L.ty = me.y + (random() - 0.5) * 4; }
    else { L.tx = random() * (cols - 1); L.ty = random() * (rows - 1); }
    L.tx = Math.min(cols - 1, Math.max(0, L.tx));
    L.ty = Math.min(rows - 1, Math.max(0, L.ty));
  }
  function lookAt(x, y) { Object.assign(S.light, { tx: x, ty: y, wait: 0 }); }
  const lookAway = () => lookAt(me.x < cols / 2 ? cols - 1 : 0, me.y < rows / 2 ? rows - 1 : 0);

  function glide(dt) {
    S.clock += dt;
    if (S.caught || S.won) return;
    const L = S.light;
    if (S.stare > 0) lookAt(me.x, me.y);
    if (L.wait > 0) { L.wait -= dt; return; }
    const speed = S.stare > 0 ? 11 : S.away ? Math.max(6, shift.speed) : S.sign?.checking ? shift.speed * 1.5 : shift.speed;
    const dx = L.tx - L.x, dy = L.ty - L.y, d = Math.hypot(dx, dy), step = speed * dt;
    if (d > step) { L.x += (dx / d) * step; L.y += (dy / d) * step; return; }
    L.x = L.tx; L.y = L.ty;
    if (!S.stare && !S.away) { L.wait = 0.3 + random() * 0.9; aim(); }
  }

  /* ---------- what the player does: one thing per beat ---------- */
  /** A robot in the way steps into the square the player is leaving, so a crowd can never trap anyone. */
  function swapWith(robot) {
    if (robot.movedAt !== S.clock) { robot.fx = robot.x; robot.fy = robot.y; }
    Object.assign(robot, { x: me.x, y: me.y, movedAt: S.clock });
    emit('swap');
  }
  function step(d) {
    if (S.caught || S.won || me.act !== 'still') return false;
    const x = me.x + DIRS[d][0], y = me.y + DIRS[d][1];
    me.dir = me.d = d;
    me.litAct = lit();
    if (solid(x, y)) { me.act = 'push'; me.bumpT = S.clock; me.bumpD = d; return false; }
    const other = robotAt(x, y);
    if (other) swapWith(other);
    Object.assign(me, { fx: me.x, fy: me.y, x, y, movedAt: S.clock, act: 'move' });
    emit('step');
    if (S.open && isDoor(x, y)) { S.won = true; emit('won'); }
    return true;
  }
  function spin() {
    if (S.caught || S.won || me.act !== 'still') return;
    Object.assign(me, { litAct: lit(), act: 'spin', spinT: S.clock, spunAt: S.tick });
    emit('spin');
  }

  /* ---------- judging ---------- */
  function slip(what) {
    if (S.grace > 0) return;
    if (what.sign) S.known[what.sign] ??= 'slip';
    if (S.stare > 0) { S.caught = what; emit('caught', what); return; }
    S.stare = STARE;
    S.grace = MERCY;
    emit('slip', what);
  }

  function obeyed({ react, dir }, did) {
    const [dx, dy] = DIRS[dir];
    switch (react) {
      case 'freeze': return did === 'still' || did === 'push';
      case 'march': return me.d === dir || solid(me.x + dx, me.y + dy) || !!robotAt(me.x + dx, me.y + dy);
      case 'dance': return me.d === 1 || me.d === 3;
      case 'spin': return me.spunAt >= S.sign.from;
      case 'wall': return onEdge(me.x, me.y);
      default: return hasBuddy(me.x, me.y);
    }
  }

  function chew(did) {
    const snack = did === 'still' && snackAt(me.x, me.y);
    if (!snack) return;
    snack.left--;
    emit('munch', { x: snack.x, y: snack.y });
    if (!S.stare && !S.away && random() < shift.ear) { lookAt(snack.x, snack.y); emit('heard'); }
    if (snack.left > 0) return;
    S.snacks.splice(S.snacks.indexOf(snack), 1);
    S.eaten++;
    S.hunger = Math.min(1, S.hunger + 0.7);
    emit('ate', { kind: snack.kind, x: snack.x, y: snack.y });
    if (S.eaten >= S.need && !S.open) { S.open = true; emit('open'); }
    putSnack();
  }

  function judge() {
    const did = me.act, sign = S.sign, seen = lit();
    chew(did);
    if (did === 'spin' && sign?.react !== 'spin' && seen && me.litAct) { slip({ why: 'nospin' }); return; }
    if (!sign) {
      me.still = did === 'still' || did === 'push' ? me.still + 1 : 0;
      if (me.still >= 2 && seen) { me.still = 0; slip({ why: did === 'push' ? 'lean' : 'still' }); }
      return;
    }
    me.still = 0;
    const [from, to] = COUNTS[sign.react];
    if (sign.beat < from || sign.beat > to || !seen) return;
    if (obeyed(sign, did)) { sign.good++; return; }
    if (did === 'move' && !me.litAct) return; // stepped into the light during this beat
    if (S.grace > 0) return;
    sign.bad++;
    slip({ why: 'sign', sign: sign.sign, react: sign.react, dir: sign.dir });
  }

  /* ---------- signs ---------- */
  function startSign(name) {
    const rule = shift.rules.find(r => r.sign === name);
    S.shown[name] = (S.shown[name] || 0) + 1;
    const fresh = S.shown[name] === 1;
    S.sign = { ...rule, beat: 0, from: S.tick, good: 0, bad: 0, fresh };
    S.sign.checking = !fresh && schedule() < shift.eager;
    if (S.sign.checking) lookAt(me.x, me.y);
    emit('sign', { sign: name, fresh });
  }
  function endSign() {
    const { sign, react, dir, good, bad } = S.sign;
    if (good && !bad && !S.known[sign]) { S.known[sign] = 'worked'; emit('learned', { sign, react, dir }); }
    emit('signend', { sign, react, dir });
    S.sign = null;
    S.away = false;
    nextAt = S.tick + shift.gap + Math.floor(schedule() * 4);
    asked++;
  }
  /** New signs come in every other turn until all have been shown. After that, mostly ones not worked out yet. */
  function comingUp() {
    const fresh = shift.rules.find(r => !S.shown[r.sign]);
    if (fresh && (asked % 2 === 0 || !Object.keys(S.shown).length)) return fresh;
    const seen = shift.rules.filter(r => S.shown[r.sign]), open = seen.filter(r => !S.known[r.sign]);
    return pick(open.length && schedule() < 0.6 ? open : seen, schedule);
  }
  let coming = null;
  function runSigns() {
    if (S.sign) {
      if (++S.sign.beat > COUNTS[S.sign.react][1]) endSign();
      else if (S.sign.fresh) lookAway();
      else if (S.sign.checking) lookAt(me.x, me.y);
      return;
    }
    if (S.tick < nextAt - 4) return;
    coming ??= comingUp();
    const fresh = !S.shown[coming.sign];
    if (fresh && !S.stare) { S.away = true; lookAway(); }
    if (S.tick < nextAt || S.stare > (fresh ? 0 : 4)) return;
    if (fresh && far() < S.light.r + 2) return;
    startSign(coming.sign);
    coming = null;
  }

  /* ---------- the crowd ---------- */
  function send(robot, d) {
    robot.dir = d;
    const x = robot.x + DIRS[d][0], y = robot.y + DIRS[d][1], ok = free(x, y);
    robot.fx = robot.x; robot.fy = robot.y;
    robot.movedAt = S.clock; // blocked robots walk on the spot
    if (ok) { robot.x = x; robot.y = y; }
    return ok;
  }
  function wander(robot) {
    const ok = d => free(robot.x + DIRS[d][0], robot.y + DIRS[d][1]);
    const back = (robot.dir + 2) % 4, sides = [(robot.dir + 1) % 4, (robot.dir + 3) % 4].filter(ok);
    if (crowding(robot, robot.x, robot.y) >= 3) {
      const ways = [0, 1, 2, 3].filter(ok).map(d => ({ d, n: crowding(robot, robot.x + DIRS[d][0], robot.y + DIRS[d][1]) + random() * 0.5 }));
      if (ways.length) robot.dir = ways.reduce((a, b) => (b.n < a.n ? b : a)).d;
    } else if (!ok(robot.dir) || random() < 0.13) {
      if (sides.length) robot.dir = pick(sides, random);
      else if (!ok(robot.dir) && ok(back)) robot.dir = back;
    }
    send(robot, robot.dir);
  }
  /** How many other robots are within two squares of (x, y). */
  const crowding = (robot, x, y) => S.robots.filter(o => o !== robot && Math.abs(o.x - x) + Math.abs(o.y - y) <= 2).length;
  function goTowards(robot, dirs) {
    const open = dirs.find(d => free(robot.x + DIRS[d][0], robot.y + DIRS[d][1]));
    if (open === undefined) send(robot, dirs[0]); else send(robot, open);
  }
  const towards = (robot, x, y) => {
    const across = x > robot.x ? 1 : 3, down = y > robot.y ? 2 : 0, wide = Math.abs(x - robot.x) >= Math.abs(y - robot.y);
    return wide ? [across, down, (down + 2) % 4] : [down, across, (across + 2) % 4];
  };
  function moveRobots() {
    const sign = S.sign, react = sign && sign.beat >= 1 ? sign.react : null;
    const line = d => [...S.robots].sort((a, b) => (b.x - a.x) * DIRS[d][0] + (b.y - a.y) * DIRS[d][1]);
    for (const r of S.robots) { r.off = react === 'freeze'; r.hold = false; }
    if (react === 'freeze') return;
    if (react === 'march') { for (const r of line(sign.dir)) send(r, sign.dir); return; }
    if (react === 'dance') { const d = sign.beat % 2 ? 3 : 1; for (const r of line(d)) send(r, d); return; }
    for (const r of S.robots) {
      if (react === 'spin' && sign.beat === 1 + r.lag) { r.spinT = S.clock; continue; }
      if (react === 'wall') {
        if (onEdge(r.x, r.y)) { r.hold = true; continue; }
        const gaps = [r.y, cols - 1 - r.x, rows - 1 - r.y, r.x];
        goTowards(r, [0, 1, 2, 3].sort((a, b) => gaps[a] - gaps[b]));
      } else if (react === 'buddy') {
        if (hasBuddy(r.x, r.y, r)) { r.hold = true; continue; }
        const others = [...S.robots.filter(o => o !== r), me];
        const near = others.reduce((a, b) => (Math.abs(a.x - r.x) + Math.abs(a.y - r.y) <= Math.abs(b.x - r.x) + Math.abs(b.y - r.y) ? a : b));
        goTowards(r, towards(r, near.x, near.y));
      } else wander(r);
    }
  }

  /** Ends one beat and starts the next. held is a direction key being held, or -1. */
  function tick(held) {
    if (S.caught || S.won) return;
    judge();
    if (S.caught) return;
    S.tick++;
    if (S.grace > 0) S.grace--;
    if (S.stare > 0 && --S.stare === 0) { emit('relax'); lookAt((me.x + cols / 2) % cols, (me.y + rows / 2) % rows); }
    runSigns();
    S.hunger -= 0.0105;
    if (S.hunger <= 0) { S.hunger = 0.35; emit('rumble'); if (!S.stare && !S.away) slip({ why: 'rumble' }); }
    moveRobots();
    Object.assign(me, { act: 'still', d: -1, litAct: false });
    if (held >= 0) step(held);
  }

  for (const [x, y, kind] of furniture.slice(0, Math.min(5, 3 + Math.floor((shift.robots - 12) / 2)))) S.furniture.push({ x, y, kind });
  while (S.robots.length < shift.robots) {
    const x = Math.floor(random() * cols), y = Math.floor(random() * rows);
    if (free(x, y) && Math.hypot(x - me.x, y - me.y) > 1.5) addRobot(x, y);
  }
  putSnack();
  putSnack();
  return { S, me, tick, glide, step, spin, lit, solid, robotAt, snackAt, onEdge, startSign, slip, addRobot, clearFurniture: () => { S.furniture.length = 0; } };
}
