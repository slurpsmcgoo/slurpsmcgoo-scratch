// @sea
// What it sees. The barbel on its chin feels something, off to the right. It turns to look. There is a game.
stone(-1.2, -2.2, 0.4); stone(0.6, -4.2, 0.5); stone(3.6, -2.2, 0.35);
window.SCENE = () => {
  const s = S0, bits = [], turn = F.ease((s - 1.45) / 1.35), go = s * 0.42 - Math.max(0, s - 1.5) * 0.1;
  const felt = F.ease((s - 0.75) / 0.35) * (1 - 0.45 * F.ease((s - 2.9) / 0.8)), head = -turn * 0.66 + Math.sin(s * 3.1) * 0.012;
  const x = Math.min(go, 1.6) * 0.12 + turn * (s - 1.45) * 0.42, z = -Math.min(go, 0.75) - Math.max(0, s - 1.6) * 0.42, eye = [x, floorOf(x, z) + 0.42 - F.ease((s - 2.6) / 1.6) * 0.12 + Math.sin(s * 1.6) * 0.01, z], pitch = -0.16 - F.ease((s - 2.4) / 1.4) * 0.09;
  lying(bits);
  // the whisker, leaning to where the taste comes from
  const cy = Math.cos(head), sy = Math.sin(head), cp = Math.cos(pitch), sp = Math.sin(pitch), near = (a, b, c) => [eye[0] + a * cy + (b * sp + c * cp) * sy, eye[1] + b * cp - c * sp, eye[2] - a * sy + (b * sp + c * cp) * cy];
  let [bx, by, bz] = [0, -0.032, -0.075];
  const lean = 1.15 * felt * (1 - turn * 0.9) + Math.sin(s * 1.3) * 0.06, shake = Math.sin(s * 31) * felt ** 2 * 0.1;
  for (let i = 0; i < 7; i++) {
    const bend = ((lean + shake) * (i + 1)) / 4, drop = 1.05 - felt * 0.1 * i, dx = Math.sin(bend) * 0.0098, dy = -Math.cos(bend) * Math.sin(drop) * 0.0098, dz = -Math.cos(drop) * 0.0098;
    put(bits, near(bx + dx / 2, by + dy / 2, bz + dz / 2), [head - bend, pitch - drop, 0], [0.0085 - i * 0.0008, 0.0085 - i * 0.0008, 0.016], [0.85, 0.74, 0.56], { plain: 1, flash: felt * 0.4 * (i / 6) });
    bx += dx; by += dy; bz += dz;
  }
  sea(eye, head, pitch, Math.sin(s * 1.7) * 0.01 - Math.sin(turn * Math.PI) * 0.08, 0.95 - F.ease((s - 2) / 2) * 0.25, bits, []);
};
