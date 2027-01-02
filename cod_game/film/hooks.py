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
    ("window.__cod = {", "window.__film = { gfx, put, title, aloft, solid, dress, rgb, packSkin, writeTitle, viewProjection, enter, TINTS, drawBlade, rifle, BUILDS, streaks, openArms, showArms, edit, onwards, reply, set lo(v) { lo = v; }, set tray(v) { tray = v; }, get study() { return study; }, modernGun, get clock() { return clock; } };\nwindow.__cod = {"),
    ("  if (dark && g.map.front?.lights) drawLights(", "  window.EXTRA?.(list, glassy, clock);\n  if (dark && g.map.front?.lights) drawLights("),
]

def apply(text):
    for old, new in SWAPS:
        if text.count(old) != 1:
            raise SystemExit(f'film/hooks.py: main.js has changed here ({text.count(old)} found): {old[:90]!r}')
        text = text.replace(old, new)
    return text
