import type { createMarket } from './market';

const root = document.documentElement;
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const opening = $('#opening'), stage = $('.stage');
const scenes = [...document.querySelectorAll<HTMLElement>('.scene')];
const words = scenes.map((s) => s.querySelector<HTMLElement>('.words')!);
const moving = () => root.classList.contains('motion-on');

/** Where each game fills the screen, as a share of the scroll. */
const STOPS = [0.24, 0.57, 0.93];
const scrollFor = (i: number) => opening.offsetTop + (opening.offsetHeight - innerHeight) * STOPS[i];

// The button works from the first moment; the slow glide replaces the browser's own once GSAP is here.
let glide = (y: number): unknown => window.scrollTo({ top: y, behavior: 'smooth' });
$('#start').addEventListener('click', (e) => {
  if (!moving()) return; // plain page: follow the link
  e.preventDefault();
  glide(scrollFor(0));
});

async function start() {
  const [{ gsap }, { ScrollTrigger }, { ScrollToPlugin }, { createMarket: load }] = await Promise.all([
    import('gsap'), import('gsap/ScrollTrigger'), import('gsap/ScrollToPlugin'), import('./market'),
  ]);
  gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

  /**
   * The stage is cut by two slanted edges, `a` and `b`, in percent of its long side:
   * Hearthold | a | Saigon Cart Clash | b | Island Tycoon. Everything on scroll is those two edges moving.
   * `f` is how far each scene has gone from its panel (0) to the full screen (1).
   */
  const s = { a: 100 / 3, b: 200 / 3, strip: 1, f0: 0, f1: 0, f2: 0, slide0: 0, slide1: 0, hoverA: 0, hoverB: 0 };
  const canvas = $<HTMLCanvasElement>('#market');
  const arts = scenes.map((el) => el.querySelector<HTMLElement>('.art')!);
  const lines = [...document.querySelectorAll<HTMLElement>('.lines span')];
  const insides = scenes.map((el) => el.querySelector<HTMLElement>('.scene-in')!);
  let market: Awaited<ReturnType<typeof createMarket>> | undefined;
  let W = 0, H = 0, strip = 0, tall = false;
  let shown = [true, true, true];

  const measure = () => {
    W = stage.clientWidth; H = stage.clientHeight;
    tall = matchMedia('(max-aspect-ratio: 95/100)').matches;
    strip = $('.strip').offsetHeight;
    market?.resize();
    render();
  };

  const render = () => {
    const floor = H - strip * s.strip;
    const long = tall ? floor : W, cross = tall ? W : floor;
    const lean = (tall ? 0.1 : 0.115) * cross / 2, gutter = tall ? 3 : 4;
    const a = ((s.a + s.hoverA) / 100) * long, b = ((s.b + s.hoverB) / 100) * long;
    // An edge is drawn from its start on one side of the stage to its end on the other.
    const cut = (from: number | null, to: number | null) => {
      const p1 = from === null ? [0, 0] : [from + lean + gutter, from - lean + gutter];
      const p2 = to === null ? [long, long] : [to + lean - gutter, to - lean - gutter];
      const pts = tall
        ? [[0, p1[1]], [W, p1[0]], [W, p2[0]], [0, p2[1]]]
        : [[p1[0], 0], [p2[0], 0], [p2[1], floor], [p1[1], floor]];
      return `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
    };
    scenes[0].style.clipPath = cut(null, a);
    scenes[1].style.clipPath = cut(a, b);
    scenes[2].style.clipPath = cut(b, null);

    // The words keep their place inside a panel that leans.
    [0, s.hoverA, s.hoverB].forEach((by, i) => { lines[i].style.translate = tall ? '' : `${((by / 100) * W).toFixed(1)}px 0`; });

    const now = [a > -lean, b > a + 1 && b > -lean && a < long + lean, b < long + lean];
    now.forEach((on, i) => {
      if (on !== shown[i]) { insides[i].style.visibility = on ? '' : 'hidden'; play(i, on); }
    });
    shown = now;

    // Each scene slides from the middle of its panel to its place on the full screen.
    const inPanel = (f: number, dx: number, dy: number, zoom: number) =>
      `translate3d(${(dx * (1 - f)).toFixed(1)}px,${(dy * (1 - f)).toFixed(1)}px,0) scale(${1 + zoom * (1 - f)})`;
    arts[0].style.transform = tall ? inPanel(s.f0, 0, 0, 0) : inPanel(s.f0, -0.59 * W, 0, 0);
    arts[2].style.transform = tall ? inPanel(s.f2, 0, 0.2 * H, 0) : inPanel(s.f2, 0.15 * W, 0, 0);
    // A scene being covered drifts away under the next one.
    [s.slide0, s.slide1].forEach((by, i) => { insides[i].style.transform = tall ? '' : `translate3d(${(-0.13 * W * by).toFixed(1)}px,0,0)`; });
    [s.f0, s.f1, s.f2].forEach((f, i) => scenes[i].style.setProperty('--open', String(f)));
    if (market) {
      const f = s.f1, mix = (from: number, to: number) => from + (to - from) * f;
      Object.assign(market.place, tall
        ? { x: 0.5, y: mix(0.475, 0.56), size: mix(Math.min(W / 700, H / 1130), W / 520), gap: 0.86 }
        : { x: mix(0.5, 0.69), y: mix(0.6, 0.8), size: mix(Math.min(W / 1180, H / 640), Math.min(W / 990, H / 540)), gap: mix(0.72, 0.9) });
    }
  };

  // Films: loaded only now, played only while their scene can be seen.
  const films = scenes.map((el) => el.querySelector<HTMLVideoElement>('video'));
  let onScreen = true;
  const play = (i: number, on: boolean) => {
    const film = films[i];
    if (!film) return;
    if (on && onScreen && !document.hidden) film.play().catch(() => {}); // refused (battery saver): the still stays
    else film.pause();
  };
  films.forEach((film) => {
    if (!film) return;
    film.addEventListener('playing', () => film.classList.add('ready'), { once: true });
    film.src = film.dataset.src!;
  });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: opening, start: 'top top', end: 'bottom bottom', scrub: 0.7 },
    onUpdate: () => {
      render();
      words.forEach((el) => el.classList.toggle('live', Number(getComputedStyle(el).opacity) > 0.5));
      stage.classList.toggle('panels', s.strip > 0.9);
    },
  });
  const show = (i: number, at: number) => tl.fromTo(words[i], { opacity: 0, y: 44 }, { opacity: 1, y: 0, duration: 6, ease: 'power2.out' }, at);
  const hide = (i: number, at: number) => tl.to(words[i], { opacity: 0, y: -44, duration: 4, ease: 'power2.in' }, at);
  const ease = 'power2.inOut';

  tl.set({}, {}, 100);
  // Hearthold's panel pushes the others aside.
  tl.to('.lines', { opacity: 0, duration: 4 }, 2);
  tl.to('.strip', { yPercent: 100, duration: 9, ease }, 2);
  tl.to(s, { strip: 0, duration: 9, ease }, 2);
  tl.to(s, { a: 112, duration: 15, ease }, 2);
  tl.to(s, { f0: 1, duration: 10, ease }, 2); // ahead of the edge, so the film always fills its panel
  tl.to(s, { b: 124, duration: 13, ease }, 2);
  tl.set(s, { f1: 1, f2: 1 }, 18);
  show(0, 14);
  hide(0, 32);
  // The market wipes in from the right, then the island.
  tl.to(s, { a: -12, duration: 15, ease }, 34);
  tl.to(s, { slide0: 1, duration: 15, ease }, 34);
  show(1, 46);
  hide(1, 65);
  tl.to(s, { b: -12, duration: 15, ease }, 67);
  tl.to(s, { slide1: 1, duration: 15, ease }, 67);
  show(2, 79);

  glide = (y) => gsap.to(window, { duration: 1.8, ease: 'power2.inOut', scrollTo: { y, autoKill: true } });

  // Point at a panel and it leans in; click it to go there.
  const hover = (i: number) => gsap.to(s, { hoverA: [5, -3, -2][i] ?? 0, hoverB: [2, 3, -5][i] ?? 0, duration: 0.7, ease: 'power3.out', overwrite: 'auto', onUpdate: render });
  scenes.forEach((el, i) => {
    el.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && stage.classList.contains('panels') && hover(i));
    el.addEventListener('click', () => stage.classList.contains('panels') && glide(scrollFor(i)));
    // Tabbing to a store button brings its game into view.
    el.addEventListener('focusin', () => words[i].classList.contains('live') || glide(scrollFor(i)));
  });
  $('#start').addEventListener('focus', () => stage.classList.contains('panels') || glide(0));
  stage.addEventListener('pointerleave', () => hover(-1));
  ScrollTrigger.create({ trigger: opening, start: 'top top-=40', onEnter: () => hover(-1) });

  new ResizeObserver(measure).observe(stage);
  measure();

  // The market is drawn only while it can be seen.
  let raf = 0, last = 0;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    const dt = Math.max(0, Math.min((now - last) / 1000, 0.05)); // the first frame can be stamped before `last`
    last = now;
    if (market && shown[1]) market.frame(dt);
  };
  const sync = () => {
    cancelAnimationFrame(raf);
    const on = onScreen && !document.hidden;
    films.forEach((_, i) => play(i, on && shown[i]));
    if (on) { last = performance.now(); raf = requestAnimationFrame(loop); }
  };
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); }).observe(stage);
  document.addEventListener('visibilitychange', sync);

  market = await load(canvas);
  render();
  market.frame(0);
  canvas.classList.add('ready');
}

/** Words and pictures first: wait until the page has painted and settled before fetching any motion. */
const settled = () =>
  new Promise<void>((done) => {
    const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(() => done(), { timeout: 1200 }) : setTimeout(done, 200));
    const painted = () => requestAnimationFrame(() => setTimeout(idle, 0));
    if (document.readyState === 'complete') painted();
    else addEventListener('load', painted, { once: true });
  });

if (moving())
  settled().then(start).catch((error) => {
    console.warn('Motion unavailable, showing the still version.', error);
    root.classList.remove('motion-on');
    document.querySelectorAll('.scene, .scene .art, .scene-in, .words, .lines, .lines span, .strip').forEach((el) => el.removeAttribute('style'));
  });
