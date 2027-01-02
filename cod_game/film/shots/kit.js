// The real loadout page, and somebody who can't decide.
F.start({ map: 'mall', ghost: false, rules: { mode: 'teams', cods: 8, kits: 2 }, skip: 1, seed: 5 });
window.PAGE = true; const K = F.K, fit = F.A.fitted, css = document.createElement('style'); css.textContent = '#gate, #version, #note { display: none !important }'; document.head.append(css);
const picks = [[2, 1, 1, 1, 9], [3, 0, 2, 0, 11], [0, 1, 1, 2, 5], [17, 1, 2, 0, 1], [7, 0, 1, 2, 7], [14, 0, 2, 1, 8], [18, 1, 3, 0, 10], [13, 1, 1, 0, 2], [6, 1, 2, 1, 6], [4, 0, 1, 2, 12], [21, 0, 0, 0, 9], [19, 0, 2, 0, 7], [5, 1, 3, 0, 3], [1, 1, 1, 2, 8], [15, 0, 1, 1, 11]];
K.openArms(() => {});
window.EACH = (s) => { const n = Math.min(picks.length - 1, Math.floor(s / 0.17857 + 1e-6)), [i, m, o, r, w] = picks[n]; if (window.ON !== n) { window.ON = n; const ok = F.A.fits(i); K.lo = F.A.cleanLoadout([i, fit(ok[0].includes(m) ? m : 0, ok[1].includes(o) ? o : 0, ok[2].includes(r) ? r : 0), 9, 0, 0, 3, w, 0]); K.showArms(); const at = document.querySelector('#arms [aria-checked="true"][data-gun]'); at?.scrollIntoView({ block: 'nearest' }); } };
