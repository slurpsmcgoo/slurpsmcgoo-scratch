"""Changes to a copy of main.js, so that the game can be filmed: it stands still until it is told to take one step, the camera goes where
window.CAM says, and window.SCENE can draw something else altogether. The real main.js is never touched. If a piece of main.js that one
of these hangs on has changed, this stops and says which."""
SWAPS = [
    ("function frame(now) {\n  requestAnimationFrame(frame); //", "window.FILMUPD = (dt) => update(dt);\nwindow.FILMSTEP = (dt) => { update(dt); draw(); if (mode === 'play') hud(self()); };\nfunction frame(now) {\n  if (!window.FILM) requestAnimationFrame(frame); else return; //"),
    ("fov = menu ? wide : 2 * Math.atan(", "__fov = menu ? wide : 2 * Math.atan("),
    ("  const tour = menu ? null : lookRound(me);\n  let eye, yaw, pitch, roll = 0;", "  let fov = __fov; const tour = menu ? null : lookRound(me);\n  let eye, yaw, pitch, roll = 0;"),
    ("  if (fly && !menu) { // where we hear from", "  if (window.CAM && !menu) { const C = window.CAM({ eye, yaw, pitch, mix }); if (C) { eye = C.eye ?? eye; yaw = C.yaw ?? yaw; pitch = C.pitch ?? pitch; roll = C.roll ?? roll; fov = C.fov ?? fov; } }\n  if (fly && !menu) { // where we hear from"),
    ("  else if (!me.dead && !talking && !(scoped && through(me)", "  else if (!me.dead && !talking && !window.NOGUN && !(scoped && through(me)"),
    ("function draw() {\n", "function draw() {\n  if (window.SCENE) return window.SCENE(canvas.width = 1280, canvas.height = 720, clock);\n"),
    ("const w = Math.round(innerWidth * quality), h = Math.round(tall * quality);", "const w = 1280, h = 720;"),
    ("window.__cod = {", "window.__film = { gfx, put, title, aloft, solid, dress, rgb, packSkin, writeTitle, viewProjection, enter, TINTS, drawBlade, rifle, BUILDS, streaks, openArms, showArms, edit, onwards, reply, set lo(v) { lo = v; }, set tray(v) { tray = v; }, get study() { return study; }, modernGun, get arena() { return arena; }, get walls() { return solid; }, get clock() { return clock; } };\nwindow.__cod = {"),
    ("  if (dark && g.map.front?.lights) drawLights(", "  window.EXTRA?.(list, glassy, clock);\n  if (dark && g.map.front?.lights) drawLights("),
]

def apply(text):
    for old, new in SWAPS:
        if text.count(old) != 1:
            raise SystemExit(f'film/hooks.py: main.js has changed here ({text.count(old)} found): {old[:90]!r}')
        text = text.replace(old, new)
    return text


# and to gl.js: `plain` from -2 to -3 is something between a brick and a cod, for shots/brick.js
MORPH = """  if (misc.w < -1.9) { // from a brick, at -2, to a cod, at -3
    float g = clamp(-misc.w - 2.0, 0.0, 1.0), h = z_tall(pos.z); vec3 b = pos;
    if (part < 0.5) { vec2 u = vec2(pos.x / (h * 0.74), pos.y / h), q = mix(u, u / max(0.001, max(abs(u.x), abs(u.y))), 0.86); b.xy = q * vec2(0.11, 0.15) * (sqrt(clamp(min((pos.z + 0.5) / 0.05, (0.415 - pos.z) / 0.05), 0.0, 1.0)) * 0.6 + 0.4);
      nn = mix(vec3(u.x * abs(u.x) * abs(u.x) * 9.0, u.y * abs(u.y) * abs(u.y) * 6.6, pos.z < -0.46 ? -9.0 : pos.z > 0.38 ? 9.0 : 0.0), nor, g); }
    else if (part < 1.5) b.xy *= vec2(0.315, 0.279); else b = mix(vec3(0.0, 0.0, -0.3), pos, 0.0);
    p = mix(b, pos, part > 1.5 ? smoothstep(0.25, 0.8, g) : g);
  }
"""
GL = [
    ("  row = max(0.0, floor(tint.w / 8.0)); // its wounds", MORPH + "  row = max(0.0, floor(tint.w / 8.0)); // its wounds"),
    ("plain = misc.w > 1.5 ? 0.0 : abs(misc.w);", "plain = misc.w > 1.5 ? 0.0 : misc.w < -1.9 ? 0.97 * (1.0 - clamp((-misc.w - 2.0) * 1.3, 0.0, 1.0)) : abs(misc.w);"),
]

def apply_gl(text):
    for old, new in GL:
        if text.count(old) != 1:
            raise SystemExit(f'film/hooks.py: gl.js has changed here ({text.count(old)} found): {old[:90]!r}')
        text = text.replace(old, new)
    return text
