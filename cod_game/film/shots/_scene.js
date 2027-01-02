// Put in front of every shot that starts with `// @scene`: made-up scenes, with no arena behind them.
const K = F.K,
  { gfx, put, dress, rgb, packSkin, BUILDS, viewProjection, TINTS } = K;
const solid = gfx.fine(true),
  glass = Object.assign(gfx.fine(true), { solid: 0.3 });
const I = new Float32Array(16);
window.S0 = 0;
window.EACH = (s) => {
  S0 = s;
};
const cod = (l, skin, at, turn, k = 1, o = {}) => {
  const [, w, h, ln] = BUILDS[skin?.build ?? 0],
    pose = [at, turn, [0.72 * w * k, 0.95 * h * k, 2.1 * ln * k]];
  if (skin?.gear || skin?.face) dress(l, skin.gear, ...pose, { face: skin.face, bend: [0.4, 6, o.phase || 0, S0] });
  put(l, ...pose, skin ? rgb(skin.body) : [0.79, 0.56, 0.24], { skin: packSkin(skin), wiggle: 0.45, speed: 6, phase: o.phase || 0, ...o });
};
const show = (l, gl, eye, yaw, pitch, roll, fov, sea, sky = 0) => {
  gfx.begin(1280, 720, pitch + sky, fov, null, null, false);
  solid.set(l, false, eye);
  glass.set(gl, false, eye);
  const vp = viewProjection(eye, yaw, pitch, roll, fov, 1280 / 720, 0.05, 200);
  gfx.goggling = window.GOG || 0;
  gfx.draw(vp, eye, S0, {
    inked: [solid],
    glass: [glass],
    fog: 0,
    ink: 0.004,
    ...(sea ? { sea: { light: 1, sight: 30, at: [0, 0], half: 0, aspect: 0, look: I } } : {}),
  });
};
const E = F.ease,
  mx = F.mix;
