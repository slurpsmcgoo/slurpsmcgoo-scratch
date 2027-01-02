// The film before the game, and the page in front of it. Somebody has to press something before a browser lets us make any noise,
// so the first page is two buttons. The film is a recording (intro.mp4), made inside the game: nothing is drawn while it plays.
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
