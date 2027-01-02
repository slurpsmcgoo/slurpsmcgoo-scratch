// Cod School: whoever is codded has to answer before they are back. This one is asked about its own family.
const g = F.start({ map: 'reef', ghost: false, rules: { mode: 'school', cods: 12 }, skip: 0, seed: 7 });
window.PAGE = true; window.NOGUN = false;
const css = document.createElement('style'); css.textContent = '#hud > :not(#quiz), #touch { visibility: hidden !important } #gate, #version { display: none !important } #quiz { zoom: 1.35; margin-top: -36px }'; document.head.append(css);
window.EACH = (s) => {
  const K = F.K, me = g.ents[0]; me.dead = Math.max(me.dead, 5); me.lost = 0;
  if (K.study) F.once('q', () => { Object.assign(K.study, { list: [50, 90, 24], n: -1, picked: undefined }); K.onwards(); });
  if (K.study) K.study.left = K.study.picked === undefined ? 14 - s : 12; // it goes by the clock on the wall, which we don't film by
  if (s > 1.35 && K.study) F.once('a', () => K.reply(K.study.order.indexOf(0)));
};
