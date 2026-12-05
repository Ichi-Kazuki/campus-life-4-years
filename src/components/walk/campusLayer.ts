/** Builds the static campus picture and its collision grid. */
import { BOARD, BUILDINGS, FOUNTAIN, GATE, MAP_H, MAP_W } from '../../data/campus';
import { createRng } from '../../game/rng';
import type { Season } from '../game/season';

export const T = 16;

const GRASS: Record<Season, [string, string]> = {
  spring: ['#A9CF94', '#A1C88C'],
  summer: ['#8FC47E', '#87BC76'],
  fall: ['#C8C27F', '#BFB877'],
  winter: ['#E3E9EC', '#DCE3E7'],
};
const LEAF: Record<Season, [string, string]> = {
  spring: ['#EDB6C3', '#DE95A6'],
  summer: ['#5E9E5A', '#4C874A'],
  fall: ['#E3A92B', '#C98B14'],
  winter: ['#B9C7CC', '#A3B3B9'],
};
const PATH = '#E2D3B5';
const PATH_EDGE = '#D3C29F';
const PLAZA = '#D9D2C5';

export interface CampusLayer {
  canvas: HTMLCanvasElement;
  solid: boolean[][];
  /** Walkable path tiles (for wandering students). */
  paths: { x: number; y: number }[];
  /** Street lamp positions in tiles (for night glow). */
  lamps: { x: number; y: number }[];
}

function rect(solid: boolean[][], x: number, y: number, w: number, h: number) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (solid[j]?.[i] !== undefined) solid[j][i] = true;
}

export function buildCampus(season: Season): CampusLayer {
  const canvas = document.createElement('canvas');
  canvas.width = MAP_W * T;
  canvas.height = MAP_H * T;
  const ctx = canvas.getContext('2d')!;
  const solid = Array.from({ length: MAP_H }, () => Array.from({ length: MAP_W }, () => false));
  const isPath = Array.from({ length: MAP_H }, () => Array.from({ length: MAP_W }, () => false));
  const rng = createRng(4242);

  // grass
  for (let y = 0; y < MAP_H; y++)
    for (let x = 0; x < MAP_W; x++) {
      ctx.fillStyle = GRASS[season][(x + y) % 2];
      ctx.fillRect(x * T, y * T, T, T);
      if (rng.chance(0.18)) {
        ctx.fillStyle = season === 'winter' ? '#F6F8F9' : 'rgba(255,255,255,0.18)';
        ctx.fillRect(x * T + rng.int(2, 12), y * T + rng.int(2, 12), 2, 2);
      }
    }

  // roads: two crossing avenues plus a ring, and a short spur to each door
  const road = (x: number, y: number, w: number, h: number) => {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (isPath[j]?.[i] !== undefined) isPath[j][i] = true;
  };
  road(1, 10, MAP_W - 2, 2); // north avenue
  road(1, 20, MAP_W - 2, 2); // south avenue
  road(21, 8, 2, MAP_H - 8); // central avenue to the gate
  road(12, 10, 2, 12);
  road(30, 10, 2, 12);
  for (const b of BUILDINGS) {
    const toY = b.door.y < 20 ? (b.door.y <= 10 ? 10 : 20) : 21;
    const y0 = Math.min(b.door.y, toY);
    const y1 = Math.max(b.door.y, toY);
    road(b.door.x, y0, 1, y1 - y0 + 1);
  }
  // plaza
  for (let y = 12; y < 20; y++) for (let x = 17; x < 28; x++) isPath[y][x] = true;

  for (let y = 0; y < MAP_H; y++)
    for (let x = 0; x < MAP_W; x++) {
      if (!isPath[y][x]) continue;
      const plaza = y >= 12 && y < 20 && x >= 17 && x < 28;
      ctx.fillStyle = plaza ? PLAZA : PATH;
      ctx.fillRect(x * T, y * T, T, T);
      if (plaza) {
        ctx.fillStyle = 'rgba(0,0,0,0.05)';
        ctx.fillRect(x * T, y * T, T, 1);
        ctx.fillRect(x * T, y * T, 1, T);
      } else {
        ctx.fillStyle = PATH_EDGE;
        if (!isPath[y - 1]?.[x]) ctx.fillRect(x * T, y * T, T, 2);
        if (!isPath[y + 1]?.[x]) ctx.fillRect(x * T, y * T + T - 2, T, 2);
        if (!isPath[y]?.[x - 1]) ctx.fillRect(x * T, y * T, 2, T);
        if (!isPath[y]?.[x + 1]) ctx.fillRect(x * T + T - 2, y * T, 2, T);
      }
    }

  // fountain
  {
    const { x, y, w, h } = FOUNTAIN;
    rect(solid, x, y, w, h);
    const cx = (x + w / 2) * T;
    const cy = (y + h / 2) * T;
    ctx.fillStyle = '#B8B0A2';
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = season === 'winter' ? '#CFE2EE' : '#7FB7D9';
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#B8B0A2';
    ctx.fillRect(cx - 3, cy - 8, 6, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillRect(cx - 10, cy + 4, 6, 2);
    ctx.fillRect(cx + 6, cy - 6, 5, 2);
  }

  // buildings
  for (const b of BUILDINGS) {
    rect(solid, b.x, b.y, b.w, b.h);
    const X = b.x * T;
    const Y = b.y * T;
    const W = b.w * T;
    const H = b.h * T;
    // shadow
    ctx.fillStyle = 'rgba(20,30,40,0.18)';
    ctx.fillRect(X + 4, Y + 6, W, H);
    // wall
    ctx.fillStyle = b.wall;
    ctx.fillRect(X, Y + 18, W, H - 18);
    // roof
    ctx.fillStyle = b.roof;
    ctx.fillRect(X - 2, Y, W + 4, 20);
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fillRect(X - 2, Y, W + 4, 3);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(X - 2, Y + 18, W + 4, 2);
    // windows
    for (let wy = Y + 26; wy < Y + H - 18; wy += 14) {
      for (let wx = X + 8; wx < X + W - 12; wx += 16) {
        ctx.fillStyle = '#9FC1DA';
        ctx.fillRect(wx, wy, 9, 8);
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.fillRect(wx, wy, 3, 3);
      }
    }
    // door: on the side facing the door tile
    const dx = b.door.x * T;
    const doorBelow = b.door.y >= b.y + b.h;
    const dy = doorBelow ? Y + H - 14 : Y + 18;
    ctx.fillStyle = '#6B4A33';
    ctx.fillRect(dx + 2, dy, 12, 14);
    ctx.fillStyle = '#F6D58A';
    ctx.fillRect(dx + 11, dy + 7, 2, 2);
    // doormat
    ctx.fillStyle = 'rgba(120,80,50,0.35)';
    ctx.fillRect(dx + 1, doorBelow ? Y + H : Y + 14 - 2, 14, 3);
  }

  // gate
  {
    const gx = GATE.x * T;
    const gy = GATE.y * T;
    ctx.fillStyle = '#5E6B78';
    ctx.fillRect(gx - 18, gy - 6, 6, 22);
    ctx.fillRect(gx + 44, gy - 6, 6, 22);
    ctx.fillStyle = '#1C2B3A';
    ctx.fillRect(gx - 20, gy - 10, 72, 6);
    rect(solid, GATE.x - 2, GATE.y, 1, 1);
    rect(solid, GATE.x + 3, GATE.y, 1, 1);
  }

  // bulletin board
  {
    rect(solid, BOARD.x, BOARD.y, 1, 1);
    const bx = BOARD.x * T;
    const by = BOARD.y * T;
    ctx.fillStyle = '#6B4A33';
    ctx.fillRect(bx + 2, by + 8, 2, 8);
    ctx.fillRect(bx + 12, by + 8, 2, 8);
    ctx.fillStyle = '#8A6A4A';
    ctx.fillRect(bx - 2, by - 2, 20, 12);
    ctx.fillStyle = '#F7F2E6';
    ctx.fillRect(bx + 1, by + 1, 6, 6);
    ctx.fillStyle = '#F3D7A0';
    ctx.fillRect(bx + 9, by, 6, 7);
  }

  // benches and lamps around the plaza
  const lamps: { x: number; y: number }[] = [];
  for (const [x, y] of [
    [17, 12],
    [27, 12],
    [17, 19],
    [27, 19],
    [21, 24],
    [23, 27],
    [10, 11],
    [33, 11],
  ]) {
    lamps.push({ x, y });
    ctx.fillStyle = '#2B3E51';
    ctx.fillRect(x * T + 7, y * T - 10, 2, 22);
    ctx.fillRect(x * T + 4, y * T - 12, 8, 3);
    ctx.fillStyle = '#F6D58A';
    ctx.fillRect(x * T + 5, y * T - 9, 6, 2);
  }
  for (const [x, y] of [
    [19, 18],
    [25, 18],
    [19, 13],
  ]) {
    ctx.fillStyle = '#8A6A4A';
    ctx.fillRect(x * T - 2, y * T + 4, 20, 4);
    ctx.fillRect(x * T - 2, y * T, 20, 2);
    ctx.fillStyle = '#5E4632';
    ctx.fillRect(x * T, y * T + 8, 2, 4);
    ctx.fillRect(x * T + 14, y * T + 8, 2, 4);
  }

  // trees and flowerbeds on free grass
  const free = (x: number, y: number) => {
    for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++) if (isPath[j]?.[i] || solid[j]?.[i]) return false;
    return true;
  };
  const trees: [number, number][] = [];
  for (let y = 1; y < MAP_H - 1; y++)
    for (let x = 1; x < MAP_W - 1; x++) {
      if (!free(x, y)) continue;
      if (rng.chance(0.2)) {
        trees.push([x, y]);
        solid[y][x] = true;
      } else if (rng.chance(0.05)) {
        const colors = season === 'winter' ? ['#FFFFFF'] : ['#F2A7B8', '#F6D58A', '#FFFFFF', '#B9A6E3'];
        for (let k = 0; k < 5; k++) {
          ctx.fillStyle = colors[rng.int(0, colors.length - 1)];
          ctx.fillRect(x * T + rng.int(1, 13), y * T + rng.int(1, 13), 2, 2);
        }
      }
    }
  // map border hedge
  for (let x = 0; x < MAP_W; x++) {
    solid[0][x] = true;
    if (x < GATE.x - 1 || x > GATE.x + 2) solid[MAP_H - 1][x] = true;
  }
  for (let y = 0; y < MAP_H; y++) {
    solid[y][0] = true;
    solid[y][MAP_W - 1] = true;
  }
  ctx.fillStyle = season === 'winter' ? '#9FB0B6' : '#4C874A';
  ctx.fillRect(0, 0, MAP_W * T, 6);
  ctx.fillRect(0, 0, 6, MAP_H * T);
  ctx.fillRect(MAP_W * T - 6, 0, 6, MAP_H * T);
  ctx.fillRect(0, MAP_H * T - 6, (GATE.x - 1) * T, 6);
  ctx.fillRect((GATE.x + 3) * T, MAP_H * T - 6, MAP_W * T, 6);

  for (const [x, y] of trees) {
    const cx = x * T + 8;
    const cy = y * T + 8;
    ctx.fillStyle = 'rgba(20,30,40,0.2)';
    ctx.beginPath();
    ctx.ellipse(cx + 2, cy + 7, 8, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6B4A33';
    ctx.fillRect(cx - 2, cy, 4, 8);
    if (season === 'winter') {
      ctx.fillStyle = '#6B5A4A';
      ctx.fillRect(cx - 6, cy - 6, 2, 6);
      ctx.fillRect(cx + 4, cy - 8, 2, 8);
      ctx.fillRect(cx - 1, cy - 12, 2, 12);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(cx - 7, cy - 7, 4, 2);
      ctx.fillRect(cx + 3, cy - 9, 4, 2);
    } else {
      ctx.fillStyle = LEAF[season][1];
      ctx.beginPath();
      ctx.arc(cx, cy - 5, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = LEAF[season][0];
      ctx.beginPath();
      ctx.arc(cx - 2, cy - 7, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const paths: { x: number; y: number }[] = [];
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) if (isPath[y][x] && !solid[y][x]) paths.push({ x, y });

  return { canvas, solid, paths, lamps };
}
