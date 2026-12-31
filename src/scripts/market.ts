import frames from '../data/market-sprites.json';
import sheetUrl from '../assets/scenes/market-sprites.webp?url';

/** The fight from Saigon Cart Clash, played with the game's own sprites. */
type Frame = keyof typeof frames;
type Side = 0 | 1;
const VENDOR = ['fruit', 'coffee'] as const;
const BURST = ['impact', 'crunch', 'broth'] as const;
const WORD = ['w_bonk', 'w_splat', 'w_crunch'] as const;

export async function createMarket(canvas: HTMLCanvasElement) {
  const sheet = new Image();
  sheet.src = sheetUrl;
  await sheet.decode();
  const ctx = canvas.getContext('2d')!;
  let w = 0, h = 0;

  /** Where the fighters stand; the opening moves these as the panel grows. */
  const place = { x: 0.5, y: 0.7, size: 1, gap: 1 };

  // One exchange: wind up, throw, land. Six exchanges make a round.
  const WIND = 0.42, FLY = 0.62, TURN = 1.75, TURNS = 6, END = 2.6;
  const ROUND = TURNS * TURN + END;
  let t = 0;

  const resize = () => {
    const dpr = Math.min(devicePixelRatio, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const draw = (name: Frame, x: number, y: number, scale: number, { flip = false, turn = 0, centre = false, squash = 1 } = {}) => {
    const [sx, sy, sw, sh] = frames[name];
    ctx.save();
    ctx.translate(x, y);
    if (turn) ctx.rotate(turn);
    ctx.scale(flip ? -scale : scale, scale * squash);
    ctx.drawImage(sheet, sx, sy, sw, sh, -sw / 2, centre ? -sh / 2 : -sh, sw, sh);
    ctx.restore();
  };
  const shadow = (x: number, y: number, r: number) => {
    ctx.fillStyle = 'rgb(38 20 30 / 0.35)';
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.17, 0, 0, 7); ctx.fill();
  };

  const frame = (dt: number) => {
    t += dt;
    const round = Math.floor(t / ROUND), at = t % ROUND;
    const turn = Math.min(Math.floor(at / TURN), TURNS), k = at - turn * TURN;
    const over = turn === TURNS;
    const attacker = ((turn + round) % 2) as Side;
    const good = `${VENDOR[attacker]}${3 + ((turn + round * 2) % 6)}` as Frame;
    const dodge = turn === 3;
    const hit = WIND + FLY;
    const winner = ((TURNS - 1 + round) % 2) as Side;

    const s = place.size, cx = w * place.x, floor = h * place.y;
    const reach = 118 * s * place.gap;
    const shake = !over && !dodge && k > hit && k < hit + 0.22 ? Math.sin(k * 90) * 5 * s * (1 - (k - hit) / 0.22) : 0;

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(shake, 0);

    // A lion dance goes by behind the fight now and then.
    const lion = (t + 9) % 17;
    if (lion < 6.5) {
      const x = cx + (lion / 6.5 - 0.5) * (reach * 2 + 900 * s), y = floor - 62 * s;
      shadow(x, y, 60 * s);
      draw(`lion${[0, 1, 2, 1][Math.floor(t * 6) % 4]}` as Frame, x, y - Math.abs(Math.sin(t * 9)) * 7 * s, s * 0.8);
    }

    for (const side of [0, 1] as Side[]) {
      const dir = side ? 1 : -1, v = VENDOR[side];
      const x = cx + dir * reach;
      shadow(x + dir * 92 * s, floor - 16 * s, 82 * s);
      draw(`${v}_cart`, x + dir * 92 * s, floor - 16 * s, s * 1.12);
      let pose = Math.floor(t * 2.4 + side) % 2 ? 'idle' : 'idle2';
      let px = x, py = floor;
      if (over) {
        pose = side === winner ? 'win' : 'down';
        if (side === winner) py -= Math.abs(Math.sin(k * 7)) * 16 * s;
      } else if (side === attacker) {
        if (k < WIND) { pose = 'wind'; px += dir * 9 * s * (k / WIND); }
        else if (k < WIND + 0.45) { pose = 'throw'; px -= dir * 12 * s; }
      } else if (dodge && k > WIND + 0.12 && k < hit + 0.3) pose = 'duck';
      else if (!dodge && k > hit && k < hit + 0.5) {
        const a = (k - hit) / 0.5;
        pose = 'hit'; px += dir * Math.sin(a * Math.PI) * 26 * s; py -= Math.sin(a * Math.PI) * 14 * s;
      }
      shadow(px, floor, 46 * s);
      draw(`${v}_${pose}` as Frame, px, py, s, { flip: side === 1, squash: pose.startsWith('idle') ? 1 + Math.sin(t * 5 + side) * 0.008 : 1 });
    }

    if (!over) {
      const from = cx + (attacker ? 1 : -1) * (reach - 40 * s), to = cx - (attacker ? 1 : -1) * (dodge ? reach + 420 * s : reach - 8 * s);
      const a = (k - WIND) / (dodge ? FLY * 1.7 : FLY);
      if (k < WIND) draw(good, cx + (attacker ? 1 : -1) * (reach + 52 * s), floor - 158 * s, s * 0.8 * Math.min(1, k * 8), { centre: true });
      else if (a < 1) draw(good, from + (to - from) * a, floor - 112 * s - Math.sin(a * Math.PI) * 120 * s, s * 0.95, { centre: true, turn: (attacker ? -1 : 1) * a * 8 });
      const b = k - hit;
      if (!dodge && b >= 0) {
        const i = Math.floor(b / 0.085);
        if (i < 4) draw(`fx_${BURST[turn % 3]}_${i}` as Frame, to, floor - 105 * s, s * 1.05, { centre: true });
        if (b < 0.65) draw(WORD[turn % 3], cx, floor - 246 * s - b * 26 * s, s * 1.25 * Math.min(1, 0.4 + b * 7), { centre: true, turn: -0.07 });
      }
    }
    if (at < 0.8 && round > 0) draw('w_fight', cx, floor - 250 * s, s * 1.2 * Math.min(1, 0.4 + at * 6), { centre: true });

    // The cat has somewhere to be.
    const cat = (t + 4) % 12;
    if (cat < 2.6) {
      const x = cx + (0.5 - cat / 2.6) * (reach * 2 + 1100 * s), y = floor + 46 * s;
      shadow(x, y, 44 * s);
      draw(Math.floor(t * 8) % 2 ? 'cat1' : 'cat0', x, y, s * 0.42, { flip: true });
    }
    ctx.restore();
  };

  resize();
  return { place, frame, resize };
}
