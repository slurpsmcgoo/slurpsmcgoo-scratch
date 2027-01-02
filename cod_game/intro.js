// The film before the game, and the page in front of it. Somebody has to press something before a browser lets us make any noise,
// so the first page is one button, with cod going by behind it. The film is a recording (intro.mp4), made inside the game: nothing is drawn while it plays.
import { put, viewProjection } from './gl.js';
import { dress } from './gear.js';
import { BUILDS, THEMES, packSkin, randomSkin, rgb } from './skin.js';

/** Cod going about their business behind the button. */
export function createShoal(gfx) {
  const fish = gfx.fine(true), air = Object.assign(gfx.fine(true), { solid: 0.3 });
  const looks = Array.from({ length: 22 }, (_, i) => ({ ...(i % 2 ? randomSkin() : THEMES[i % THEMES.length][1]), gear: i % 3 ? 0 : 2 + Math.floor(Math.random() * 26), face: 0 })), painted = looks.map((s) => [rgb(s.body), packSkin(s)]);
  return {
    /** t: seconds, of any clock. */
    draw(w, h, t) {
      const list = [], bubbles = [], fov = w > h ? 1.1 : 1.5, eye = [0, 0, 0];
      looks.forEach((s, i) => {
        const deep = 6 + (i * 3.7) % 12, way = i % 2 ? 1 : -1, wide = deep * Math.tan(fov / 2) * (w / h) + 3, go = 0.7 + (i % 5) * 0.22, along = ((t * go + i * 5.3) % (wide * 2)) - wide;
        const at = [along * way, Math.sin(i * 2.4) * deep * 0.42 + Math.sin(t * 0.7 + i) * 0.3, -deep], turn = [-HALF * way + Math.sin(t * 0.5 + i * 2) * 0.3, Math.cos(t * 0.7 + i) * 0.12, Math.sin(t * 0.9 + i) * 0.08], [, bw, bh, bl] = BUILDS[s.build], size = [0.72 * bw, 0.95 * bh, 2.1 * bl];
        if (s.gear) dress(list, s.gear, at, turn, size, { bend: [0.45, 5, i, t] });
        put(list, at, turn, size, painted[i][0], { skin: painted[i][1], wiggle: 0.45, speed: 5, phase: i });
      });
      for (let i = 0; i < 26; i++) { const up = (t * (0.5 + (i % 4) * 0.16) + i * 1.9) % 11, k = 0.05 + (i % 5) * 0.03; put(bubbles, [Math.sin(i * 7.3) * 7 + Math.sin(t * 2 + i) * 0.15, up - 5.5, -4 - (i * 2.3) % 7], [i, t, 0], [k, k, k * 1.1], [0.8, 0.96, 1], { plain: 1, flash: 0.3 }); }
      gfx.begin(w, h, -0.12, fov, null, null, false);
      fish.set(list, false, eye); air.set(bubbles, false, eye);
      gfx.draw(viewProjection(eye, 0, 0, 0, fov, w / h, 0.1, 60), eye, t, { inked: [fish], glass: [air], fog: 0, ink: 0.004 });
    },
  };
}
const HALF = Math.PI / 2;
/** parts: { gate, film, video, skip }. muted, volume: functions. over: called when it ends, is skipped, or can't be played. */
export function createIntro({ film, video, skip }, { muted, volume, over }) {
  let on = false, late = 0;
  const end = () => {
    if (!on) return;
    on = false; clearTimeout(late);
    video.pause(); video.removeAttribute('src'); video.load(); // let go of it: it is big
    film.hidden = true;
    over();
  };
  const ready = () => { if (!video.getAttribute('src')) video.src = './intro.mp4'; };
  for (const e of ['ended', 'error']) video.addEventListener(e, end);
  video.addEventListener('playing', () => { clearTimeout(late); film.classList.add('rolling'); });
  skip.addEventListener('click', end);
  addEventListener('keydown', (e) => { if (!on || !['Escape', 'Enter', 'Space'].includes(e.code)) return; e.preventDefault(); e.stopImmediatePropagation(); end(); }, true);
  document.addEventListener('visibilitychange', () => { if (!on) return; if (document.hidden) video.pause(); else video.play().catch(end); });
  return {
    get on() { return on; },
    /** Start fetching it, if there is a good chance that it will be wanted. */
    fetch() { if (!navigator.connection?.saveData) { video.preload = 'auto'; ready(); } },
    play() {
      if (on) return;
      on = true;
      film.classList.remove('rolling'); film.hidden = false;
      ready();
      video.muted = muted(); video.volume = Math.max(0, Math.min(1, volume()));
      late = setTimeout(end, 9000); // a slow line: straight to the game
      video.play().catch(end);
      skip.focus({ preventScroll: true });
    },
    end,
  };
}
