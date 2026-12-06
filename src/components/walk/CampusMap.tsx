import { useEffect, useMemo, useRef } from 'react';
import { BOARD, BUILDINGS, GATE, MAP_H, MAP_W, START, type LocationId, type TimeSlot } from '../../data/campus';
import { createRng } from '../../game/rng';
import type { Season } from '../game/season';
import { buildCampus, T } from './campusLayer';
import { drawPerson, studentLook, type Dir, type Look } from './sprites';

export type TargetKind = 'building' | 'gate' | 'board' | 'npc';

export interface Target {
  kind: TargetKind;
  /** Building or person id. */
  id: string;
  label: string;
}

export interface MapNpc {
  id: string;
  name: string;
  x: number;
  y: number;
  look: Look;
  /** Shows a "!" bubble (e.g. hasn't been talked to this week). */
  marker?: boolean;
}

interface Props {
  season: Season;
  slot: TimeSlot;
  playerLook: Look;
  npcs: MapNpc[];
  /** Changes when the player should be put back at the gate (e.g. a new week). */
  resetKey: string;
  /** Movement and input pause while a sheet or dialog is open. */
  paused: boolean;
  onNear: (t: Target | null) => void;
  onInteract: (t: Target) => void;
  /** Lets the parent trigger "interact with what's near" from its own button. */
  interactRef: React.MutableRefObject<(() => void) | null>;
}

const SPEED = 4.6; // tiles per second
/** Finger movement (px) below which a touch is not a drag. */
const DEAD = 16;
const R = 0.3; // player radius in tiles

interface Walker {
  x: number;
  y: number;
  dir: Dir;
  moving: boolean;
  frame: number;
  t: number;
}

interface Student extends Walker {
  look: Look;
  tx: number;
  ty: number;
  wait: number;
}

function targetsFor(npcs: MapNpc[]): { t: Target; x: number; y: number }[] {
  const list: { t: Target; x: number; y: number }[] = BUILDINGS.map((b) => ({
    t: { kind: 'building', id: b.id, label: `${b.name}に入る` },
    x: b.door.x + 0.5,
    y: b.door.y + 0.5,
  }));
  list.push({ t: { kind: 'gate', id: 'gate', label: '家に帰る（週を終える）' }, x: GATE.x + 1, y: GATE.y + 0.5 });
  list.push({ t: { kind: 'board', id: 'board', label: '掲示板を見る' }, x: BOARD.x + 0.5, y: BOARD.y + 1.2 });
  for (const n of npcs) list.push({ t: { kind: 'npc', id: n.id, label: `${n.name}と話す` }, x: n.x + 0.5, y: n.y + 0.5 });
  return list;
}

/** Shortest walkable route between tiles (8 directions, no corner cutting). Returns tile centres. */
function findPath(solid: boolean[][], from: { x: number; y: number }, to: { x: number; y: number }): { x: number; y: number }[] | null {
  const key = (x: number, y: number) => y * MAP_W + x;
  const open = (x: number, y: number) => x >= 0 && y >= 0 && x < MAP_W && y < MAP_H && !solid[y][x];
  // If the goal itself is solid (a door's building, a person standing on grass), aim for the nearest open tile.
  let goal = to;
  if (!open(goal.x, goal.y)) {
    let best: { x: number; y: number } | null = null;
    let bestD = Infinity;
    for (let dy = -2; dy <= 2; dy++)
      for (let dx = -2; dx <= 2; dx++) {
        const x = to.x + dx;
        const y = to.y + dy;
        if (!open(x, y)) continue;
        const d = Math.hypot(dx, dy) + Math.hypot(x - from.x, y - from.y) * 0.01;
        if (d < bestD) {
          bestD = d;
          best = { x, y };
        }
      }
    if (!best) return null;
    goal = best;
  }
  const prev = new Map<number, number>();
  const queue: [number, number][] = [[from.x, from.y]];
  prev.set(key(from.x, from.y), -1);
  const dirs = [
    [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1],
  ];
  while (queue.length) {
    const [x, y] = queue.shift()!;
    if (x === goal.x && y === goal.y) break;
    for (const [dx, dy] of dirs) {
      const nx = x + dx;
      const ny = y + dy;
      if (!open(nx, ny) || prev.has(key(nx, ny))) continue;
      if (dx !== 0 && dy !== 0 && (!open(x + dx, y) || !open(x, y + dy))) continue;
      prev.set(key(nx, ny), key(x, y));
      queue.push([nx, ny]);
    }
  }
  if (!prev.has(key(goal.x, goal.y))) return null;
  const out: { x: number; y: number }[] = [];
  let k = key(goal.x, goal.y);
  while (k !== -1 && k !== key(from.x, from.y)) {
    out.push({ x: (k % MAP_W) + 0.5, y: Math.floor(k / MAP_W) + 0.5 });
    k = prev.get(k)!;
  }
  return out.reverse();
}

export function CampusMap({ season, slot, playerLook, npcs, resetKey, paused, onNear, onInteract, interactRef }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const layer = useMemo(() => buildCampus(season), [season]);

  // Everything the animation loop reads lives in refs so the loop never restarts.
  const props = useRef({ slot, playerLook, npcs, paused, onNear, onInteract });
  useEffect(() => {
    props.current = { slot, playerLook, npcs, paused, onNear, onInteract };
  });

  const player = useRef<Walker>({ x: START.x + 0.5, y: START.y + 0.5, dir: 'up', moving: false, frame: 0, t: 0 });
  useEffect(() => {
    player.current = { x: START.x + 0.5, y: START.y + 0.5, dir: 'up', moving: false, frame: 0, t: 0 };
  }, [resetKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const keys = new Set<string>();
    let stick: { ox: number; oy: number; x: number; y: number; id: number; t: number } | null = null;
    let goal: { x: number; y: number; then?: Target; route: { x: number; y: number }[] } | null = null;
    let near: Target | null = null;
    let raf = 0;
    let last = performance.now();
    let zoom = 2;
    let cam = { x: 0, y: 0 };

    const rng = createRng(99);
    const count = { noon: 12, afternoon: 8, night: 3 }[slot];
    const students: Student[] = Array.from({ length: count }, (_, i) => {
      const p = layer.paths[rng.int(0, layer.paths.length - 1)];
      const q = layer.paths[rng.int(0, layer.paths.length - 1)];
      return { x: p.x + 0.5, y: p.y + 0.5, tx: q.x + 0.5, ty: q.y + 0.5, dir: 'down', moving: true, frame: 0, t: rng.range(0, 1), wait: 0, look: studentLook(i * 7 + 3) };
    });

    /** The nearest tile that isn't solid (the tile itself if it's open). */
    const openNear = (tx: number, ty: number) => {
      for (let r = 0; r < 6; r++)
        for (let dy = -r; dy <= r; dy++)
          for (let dx = -r; dx <= r; dx++) {
            const x = tx + dx;
            const y = ty + dy;
            if (x > 0 && y > 0 && x < MAP_W - 1 && y < MAP_H && !layer.solid[y][x]) return { x, y };
          }
      return { x: START.x, y: START.y };
    };

    const blocked = (x: number, y: number) => {
      const xs = [x - R, x + R];
      const ys = [y - R * 0.6, y + R * 0.6];
      for (const px of xs)
        for (const py of ys) {
          const tx = Math.floor(px);
          const ty = Math.floor(py);
          if (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H) return true;
          if (layer.solid[ty][tx]) return true;
        }
      return false;
    };

    const move = (w: Walker, dx: number, dy: number) => {
      let moved = false;
      if (dx !== 0 && !blocked(w.x + dx, w.y)) {
        w.x += dx;
        moved = true;
      }
      if (dy !== 0 && !blocked(w.x, w.y + dy)) {
        w.y += dy;
        moved = true;
      }
      if (Math.abs(dx) > Math.abs(dy)) w.dir = dx > 0 ? 'right' : 'left';
      else if (dy !== 0) w.dir = dy > 0 ? 'down' : 'up';
      return moved;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      // Show about 15 tiles across on a phone and about 24 on a wide screen.
      const across = rect.width < 640 ? 15 : 24;
      zoom = Math.max(1.6, Math.min(3.2, rect.width / (T * across))) * dpr;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const nearest = () => {
      const p = player.current;
      let best: Target | null = null;
      let bestD = 1.35;
      for (const c of targetsFor(props.current.npcs)) {
        const d = Math.hypot(c.x - p.x, c.y - p.y);
        if (d < bestD) {
          bestD = d;
          best = c.t;
        }
      }
      return best;
    };

    const interact = () => {
      if (props.current.paused) return;
      const t = nearest();
      if (t) props.current.onInteract(t);
    };
    interactRef.current = interact;

    // ── input ──
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) {
        if (e.type === 'keydown') keys.add(k);
        else keys.delete(k);
        goal = null;
        e.preventDefault();
      }
      if (e.type === 'keydown' && (k === ' ' || k === 'enter' || k === 'e')) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'BUTTON' || tag === 'INPUT') return;
        interact();
        e.preventDefault();
      }
    };
    const toWorld = (cx: number, cy: number) => {
      const rect = canvas.getBoundingClientRect();
      const dpr = canvas.width / rect.width;
      return { x: ((cx - rect.left) * dpr) / zoom / T + cam.x, y: ((cy - rect.top) * dpr) / zoom / T + cam.y };
    };
    const onDown = (e: PointerEvent) => {
      if (props.current.paused) return;
      canvas.setPointerCapture(e.pointerId);
      stick = { ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY, id: e.pointerId, t: performance.now() };
    };
    const onMove = (e: PointerEvent) => {
      if (!stick || e.pointerId !== stick.id) return;
      stick.x = e.clientX;
      stick.y = e.clientY;
      if (Math.hypot(stick.x - stick.ox, stick.y - stick.oy) > DEAD) goal = null;
    };
    const onUp = (e: PointerEvent) => {
      if (!stick || e.pointerId !== stick.id) return;
      // A finger always wobbles a little: short touches count as taps even if they moved a bit.
      const moved = Math.hypot(stick.x - stick.ox, stick.y - stick.oy);
      const tap = moved <= DEAD || (performance.now() - stick.t < 350 && moved < 40);
      stick = null;
      if (!tap || props.current.paused) return;
      // A tap walks there; tapping a door or a person walks there and then enters / talks.
      const w = toWorld(e.clientX, e.clientY);
      let then: Target | undefined;
      let gx = w.x;
      let gy = w.y;
      for (const c of targetsFor(props.current.npcs)) {
        if (Math.hypot(c.x - w.x, c.y - w.y) < 1.1) {
          then = c.t;
          gx = c.x;
          gy = c.y;
        }
      }
      const route = findPath(layer.solid, openNear(Math.floor(player.current.x), Math.floor(player.current.y)), { x: Math.floor(gx), y: Math.floor(gy) });
      if (!route) return;
      goal = { x: gx, y: gy, then, route };
    };

    const release = () => {
      stick = null;
      keys.clear();
    };
    window.addEventListener('blur', release);
    document.addEventListener('visibilitychange', release);
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);

    // ── loop ──
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const P = props.current;
      const p = player.current;

      // player movement
      let vx = 0;
      let vy = 0;
      if (!P.paused) {
        if (keys.has('arrowleft') || keys.has('a')) vx -= 1;
        if (keys.has('arrowright') || keys.has('d')) vx += 1;
        if (keys.has('arrowup') || keys.has('w')) vy -= 1;
        if (keys.has('arrowdown') || keys.has('s')) vy += 1;
        if (stick) {
          const dx = stick.x - stick.ox;
          const dy = stick.y - stick.oy;
          const len = Math.hypot(dx, dy);
          if (len > DEAD) {
            vx = dx / len;
            vy = dy / len;
          }
        }
        if (vx === 0 && vy === 0 && goal) {
          // Arrived close enough to the door or person: act.
          if (goal.then && Math.hypot(goal.x - p.x, goal.y - p.y) < 1.0) {
            const then = goal.then;
            goal = null;
            P.onInteract(then);
          } else {
            while (goal.route.length && Math.hypot(goal.route[0].x - p.x, goal.route[0].y - p.y) < 0.12) goal.route.shift();
            const next = goal.route[0];
            if (!next) {
              const then = goal.then;
              goal = null;
              if (then) P.onInteract(then);
            } else {
              const dx = next.x - p.x;
              const dy = next.y - p.y;
              const l = Math.hypot(dx, dy);
              if (l <= SPEED * dt) {
                // Close enough to land on the waypoint this frame.
                p.x = next.x;
                p.y = next.y;
                goal.route.shift();
                p.moving = true;
              } else {
                vx = dx / l;
                vy = dy / l;
              }
            }
          }
        }
      } else {
        // Anything opened on top of the map ends the current drag, so it can't stay "held".
        goal = null;
        stick = null;
        keys.clear();
      }
      // Never leave the player stuck inside something solid.
      if (blocked(p.x, p.y)) {
        const o = openNear(Math.floor(p.x), Math.floor(p.y));
        p.x = o.x + 0.5;
        p.y = o.y + 0.5;
      }
      const len = Math.hypot(vx, vy);
      if (len > 0) {
        const moved = move(p, (vx / len) * SPEED * dt, (vy / len) * SPEED * dt);
        if (!moved && goal && !goal.route.length) goal = null;
        p.moving = moved;
        p.t += dt;
        if (p.t > 0.16) {
          p.t = 0;
          p.frame += 1;
        }
      } else {
        p.moving = false;
      }

      // students wander between path tiles
      for (const s of students) {
        if (s.wait > 0) {
          s.wait -= dt;
          s.moving = false;
          continue;
        }
        const dx = s.tx - s.x;
        const dy = s.ty - s.y;
        const d = Math.hypot(dx, dy);
        if (d < 0.2) {
          const q = layer.paths[rng.int(0, layer.paths.length - 1)];
          s.tx = q.x + 0.5;
          s.ty = q.y + 0.5;
          s.wait = rng.range(0.5, 3);
          continue;
        }
        const step = 2.2 * dt;
        const ok = move(s, (dx / d) * step, (dy / d) * step);
        s.moving = ok;
        if (!ok) {
          // Stuck behind something: try another destination.
          const q = layer.paths[rng.int(0, layer.paths.length - 1)];
          s.tx = q.x + 0.5;
          s.ty = q.y + 0.5;
        }
        s.t += dt;
        if (s.t > 0.2) {
          s.t = 0;
          s.frame += 1;
        }
      }

      // nearby target
      const n = P.paused ? null : nearest();
      if ((n?.id ?? null) !== (near?.id ?? null) || (n?.kind ?? null) !== (near?.kind ?? null)) {
        near = n;
        P.onNear(n);
      }

      // ── draw ──
      const vw = canvas.width / zoom / T;
      const vh = canvas.height / zoom / T;
      cam = {
        x: Math.max(0, Math.min(MAP_W - vw, p.x - vw / 2)),
        y: Math.max(0, Math.min(MAP_H - vh, p.y - vh / 2)),
      };
      if (vw > MAP_W) cam.x = (MAP_W - vw) / 2;
      if (vh > MAP_H) cam.y = (MAP_H - vh) / 2;

      // Camera in tiles and the zoom, for end-to-end tests.
      canvas.dataset.cam = `${cam.x.toFixed(3)},${cam.y.toFixed(3)},${zoom.toFixed(3)}`;
      canvas.dataset.pos = `${p.x.toFixed(2)},${p.y.toFixed(2)},${P.paused ? 1 : 0}`;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#4C874A';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(zoom, 0, 0, zoom, -cam.x * T * zoom, -cam.y * T * zoom);
      ctx.drawImage(layer.canvas, 0, 0);

      // people, back to front
      const people: { y: number; draw: () => void }[] = [];
      for (const s of students) people.push({ y: s.y, draw: () => drawPerson(ctx, s.x * T, s.y * T + 6, s.look, s.dir, s.frame, s.moving) });
      for (const npc of P.npcs) {
        const facing: Dir = Math.abs(p.x - (npc.x + 0.5)) > Math.abs(p.y - (npc.y + 0.5)) ? (p.x < npc.x + 0.5 ? 'left' : 'right') : p.y < npc.y + 0.5 ? 'up' : 'down';
        const nearNpc = Math.hypot(p.x - npc.x - 0.5, p.y - npc.y - 0.5) < 3;
        people.push({
          y: npc.y + 0.5,
          draw: () => {
            const bob = Math.sin(now / 400) > 0.6 ? -1 : 0;
            drawPerson(ctx, (npc.x + 0.5) * T, (npc.y + 0.5) * T + 6 + bob, npc.look, nearNpc ? facing : 'down', 0, false);
            if (npc.marker) {
              const mx = (npc.x + 0.5) * T;
              const my = (npc.y + 0.5) * T - 22 + Math.sin(now / 250) * 1.5;
              ctx.fillStyle = '#FFFFFF';
              ctx.fillRect(mx - 4, my - 6, 8, 9);
              ctx.fillStyle = '#E07A3F';
              ctx.fillRect(mx - 1, my - 4, 2, 4);
              ctx.fillRect(mx - 1, my + 1, 2, 1);
            }
          },
        });
      }
      people.push({
        y: p.y,
        draw: () => {
          // A soft ring under the player and a small arrow above, so you can find yourself in a crowd.
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(p.x * T, p.y * T + 6, 7, 3, 0, 0, Math.PI * 2);
          ctx.stroke();
          drawPerson(ctx, p.x * T, p.y * T + 6, P.playerLook, p.dir, p.frame, p.moving);
          const ay = p.y * T - 22 + (p.moving ? 0 : Math.sin(now / 300) * 1.2);
          ctx.fillStyle = '#1C2B3A';
          ctx.beginPath();
          ctx.moveTo(p.x * T - 4, ay - 1);
          ctx.lineTo(p.x * T + 4, ay - 1);
          ctx.lineTo(p.x * T, ay + 4);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#F6D58A';
          ctx.beginPath();
          ctx.moveTo(p.x * T - 2.5, ay);
          ctx.lineTo(p.x * T + 2.5, ay);
          ctx.lineTo(p.x * T, ay + 2.6);
          ctx.closePath();
          ctx.fill();
        },
      });
      people.sort((a, b) => a.y - b.y);
      for (const d of people) d.draw();

      // tap goal ring
      if (goal && !goal.then) {
        ctx.strokeStyle = 'rgba(255,255,255,0.8)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(goal.x * T, goal.y * T + 4, 5, 2.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // time of day
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (P.slot === 'afternoon') {
        ctx.fillStyle = 'rgba(255, 150, 60, 0.13)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else if (P.slot === 'night') {
        ctx.fillStyle = 'rgba(16, 24, 56, 0.5)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.globalCompositeOperation = 'lighter';
        for (const l of layer.lamps) {
          const sx = ((l.x + 0.5 - cam.x) * T) * zoom;
          const sy = ((l.y - 0.4 - cam.y) * T) * zoom;
          const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, 40 * zoom);
          g.addColorStop(0, 'rgba(255, 210, 120, 0.35)');
          g.addColorStop(1, 'rgba(255, 210, 120, 0)');
          ctx.fillStyle = g;
          ctx.fillRect(sx - 40 * zoom, sy - 40 * zoom, 80 * zoom, 80 * zoom);
        }
        ctx.globalCompositeOperation = 'source-over';
      }

      // building names (screen space so the text stays crisp)
      const fs = Math.max(11, Math.round(5.5 * zoom));
      ctx.font = `700 ${fs}px "Noto Sans JP", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const b of BUILDINGS) {
        const sx = (b.x + b.w / 2 - cam.x) * T * zoom;
        const sy = (b.y + 0.6 - cam.y) * T * zoom;
        if (sx < -200 || sy < -50 || sx > canvas.width + 200 || sy > canvas.height + 50) continue;
        const w = ctx.measureText(b.name).width + fs;
        ctx.fillStyle = 'rgba(28, 43, 58, 0.78)';
        ctx.beginPath();
        ctx.roundRect(sx - w / 2, sy - fs * 0.8, w, fs * 1.6, fs * 0.8);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(b.name, sx, sy + 1);
      }
      // gate label
      {
        const sx = (GATE.x + 1 - cam.x) * T * zoom;
        const sy = (GATE.y - 0.9 - cam.y) * T * zoom;
        ctx.fillStyle = 'rgba(28, 43, 58, 0.78)';
        const label = '正門（帰宅）';
        const w = ctx.measureText(label).width + fs;
        ctx.beginPath();
        ctx.roundRect(sx - w / 2, sy - fs * 0.8, w, fs * 1.6, fs * 0.8);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(label, sx, sy + 1);
      }

      // joystick
      if (stick && Math.hypot(stick.x - stick.ox, stick.y - stick.oy) > DEAD) {
        const rect = canvas.getBoundingClientRect();
        const dpr = canvas.width / rect.width;
        const ox = (stick.ox - rect.left) * dpr;
        const oy = (stick.oy - rect.top) * dpr;
        const dx = stick.x - stick.ox;
        const dy = stick.y - stick.oy;
        const l = Math.min(36, Math.hypot(dx, dy));
        const a = Math.atan2(dy, dx);
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.beginPath();
        ctx.arc(ox, oy, 40 * dpr, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        ctx.beginPath();
        ctx.arc(ox + Math.cos(a) * l * dpr, oy + Math.sin(a) * l * dpr, 16 * dpr, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('blur', release);
      document.removeEventListener('visibilitychange', release);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      interactRef.current = null;
    };
  }, [layer, interactRef, slot]);

  return <canvas ref={canvasRef} className="block h-full w-full touch-none select-none" aria-label="キャンパスマップ。画面をなぞって移動、建物の入口や人に近づいて調べる" />;
}

export type { LocationId };
