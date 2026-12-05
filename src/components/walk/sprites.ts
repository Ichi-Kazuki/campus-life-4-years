/** Tiny procedural pixel-art people, drawn in world pixels (one tile = 16 px). */

export type Dir = 'down' | 'up' | 'left' | 'right';

export interface Look {
  skin: string;
  hair: string;
  top: string;
  bottom: string;
  cowlick?: boolean;
  /** Long hair falls below the ears. */
  long?: boolean;
}

/** Draws a person standing on (x, y): x is the centre, y the feet. */
export function drawPerson(ctx: CanvasRenderingContext2D, x: number, y: number, look: Look, dir: Dir, frame: number, moving: boolean) {
  const px = Math.round(x);
  const py = Math.round(y);
  const step = moving ? (frame % 2 === 0 ? 1 : -1) : 0;
  const bob = moving && frame % 2 === 1 ? -1 : 0;

  // shadow
  ctx.fillStyle = 'rgba(20, 30, 40, 0.22)';
  ctx.beginPath();
  ctx.ellipse(px, py, 5, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  // legs
  ctx.fillStyle = look.bottom;
  if (dir === 'left' || dir === 'right') {
    ctx.fillRect(px - 2 + step, py - 5, 2, 5);
    ctx.fillRect(px - step, py - 5, 2, 5);
  } else {
    ctx.fillRect(px - 3, py - 5 - (step > 0 ? 1 : 0), 2, 5);
    ctx.fillRect(px + 1, py - 5 - (step < 0 ? 1 : 0), 2, 5);
  }

  const top = py - 5 + bob;
  // body
  ctx.fillStyle = look.top;
  ctx.fillRect(px - 4, top - 6, 8, 7);
  // arms
  ctx.fillStyle = look.top;
  if (dir === 'down' || dir === 'up') {
    ctx.fillRect(px - 5, top - 5 + (moving ? step : 0), 1, 5);
    ctx.fillRect(px + 4, top - 5 - (moving ? step : 0), 1, 5);
  }
  ctx.fillStyle = look.skin;
  if (dir === 'down' || dir === 'up') {
    ctx.fillRect(px - 5, top - 1 + (moving ? step : 0), 1, 1);
    ctx.fillRect(px + 4, top - 1 - (moving ? step : 0), 1, 1);
  }

  // head
  const hy = top - 14;
  ctx.fillStyle = look.skin;
  ctx.fillRect(px - 4, hy + 1, 8, 7);
  ctx.fillRect(px - 3, hy, 6, 1);

  // hair
  ctx.fillStyle = look.hair;
  ctx.fillRect(px - 4, hy - 1, 8, 3);
  ctx.fillRect(px - 3, hy - 2, 6, 1);
  if (dir === 'up') {
    ctx.fillRect(px - 4, hy + 1, 8, look.long ? 9 : 6);
  } else if (dir === 'left') {
    ctx.fillRect(px - 1, hy + 1, 5, look.long ? 8 : 4);
  } else if (dir === 'right') {
    ctx.fillRect(px - 4, hy + 1, 5, look.long ? 8 : 4);
  } else {
    ctx.fillRect(px - 4, hy + 1, 1, look.long ? 8 : 3);
    ctx.fillRect(px + 3, hy + 1, 1, look.long ? 8 : 3);
  }
  if (look.cowlick) {
    ctx.fillRect(px, hy - 4, 1, 2);
    ctx.fillRect(px + 1, hy - 5, 1, 1);
  }

  // eyes
  ctx.fillStyle = '#1C1A19';
  if (dir === 'down') {
    ctx.fillRect(px - 2, hy + 4, 1, 2);
    ctx.fillRect(px + 1, hy + 4, 1, 2);
  } else if (dir === 'left') {
    ctx.fillRect(px - 3, hy + 4, 1, 2);
  } else if (dir === 'right') {
    ctx.fillRect(px + 2, hy + 4, 1, 2);
  }
}

const SKINS = ['#F2D3B8', '#EBC8A8', '#C99A76', '#F6DCC7', '#B8835F', '#E2B793'];
const HAIRS = ['#2A2421', '#3B2A22', '#1F1B1A', '#5A3B2B', '#8A6A4A', '#1C1A19', '#6B4A33'];
const TOPS = ['#3A6EA5', '#7A5AA6', '#2F7A5B', '#C0533A', '#E3A92B', '#5866A8', '#2F7F86', '#DADDE0', '#9C5A7A'];
const BOTTOMS = ['#2B3E51', '#3E3A36', '#55606B', '#6B5A4A', '#1C2B3A'];

/** A random-looking but stable student, from a seed. */
export function studentLook(seed: number): Look {
  const pick = <T,>(arr: T[], k: number) => arr[Math.abs(Math.floor(seed * 9301 + k * 49297)) % arr.length];
  return { skin: pick(SKINS, 1), hair: pick(HAIRS, 2), top: pick(TOPS, 3), bottom: pick(BOTTOMS, 4), long: seed % 3 === 0 };
}
