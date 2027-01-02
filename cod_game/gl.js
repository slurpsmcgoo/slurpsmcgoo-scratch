// A small WebGL2 renderer that knows how to draw one thing, many times: a cod.
import { codMesh } from './cod.js';
import { inkSheet } from './ink.js';
import { INKS, rgb } from './skin.js';
import { EACH, ROWS } from './harm.js';

const FLOATS = 24; // per cod: 4x4 matrix, colour + wiggle, phase + flash + speed + kind (0..1 hides eyes and marks,
// 4 to 8 are parts of a body: head, chest, belly, tail, all but the head; 9 is a lump of meat; 11 to 13 fill the cuts;
// 14 and 15 are a left and a right side, 16 the meat between them, 17 only the back, 18 all but the tail,
// 19 and 20 the front and back halves, 21 and 22 the top and bottom, 23 the meat between those). The last row of the matrix is always 0 0 0 1, so a skin travels there.
const VERT = `#version 300 es
layout(location=0) in vec3 pos; layout(location=1) in vec3 nor; layout(location=2) in float part;
layout(location=3) in mat4 raw; layout(location=7) in vec4 tint; layout(location=8) in vec4 misc;
uniform mat4 vp, look; uniform vec2 wide; uniform float line, aspect; uniform highp float time; uniform vec3 eye; uniform float goggle;
out vec3 local, n, world; out float vpart, dist; out vec3 colour; out float flash, plain, cut, wounds, blind; out vec3 seed;
flat out vec3 belly, marks, fins, eyes; flat out float pattern, ink, badge, row;
vec3 open(float v) { return vec3(floor(v / 65536.0), floor(mod(v, 65536.0) / 256.0), mod(v, 256.0)) / 255.0; }
float z_tall(float z) { return max(0.012, z < -0.12 ? mix(0.012, 0.158, smoothstep(-0.52, -0.16, z)) : mix(0.158, 0.036, clamp((z + 0.12) / 0.48, 0.0, 1.0))); }
void main() {
  mat4 m = mat4(vec4(raw[0].xyz, 0.0), vec4(raw[1].xyz, 0.0), vec4(raw[2].xyz, 0.0), vec4(raw[3].xyz, 1.0));
  pattern = raw[3].w > 1.5 ? mod(raw[3].w - 2.0, 64.0) : -1.0;
  belly = open(raw[0].w); marks = open(raw[1].w); fins = open(raw[2].w);
  float e = mod(floor((raw[3].w - 2.0) / 64.0), 32768.0);
  badge = raw[3].w > 1.5 ? floor((raw[3].w - 2.0) / 2097152.0) : 0.0; ink = floor(misc.z / 4000.0); // see packSkin
  eyes = vec3(floor(e / 1024.0), floor(mod(e, 1024.0) / 32.0), mod(e, 32.0)) / 31.0;
  vec3 p = pos, nn = nor;
  float form = abs(misc.w); bool shut = form > 0.945 && form < 0.975; // 0.95 to 0.97: no eyes. 0.96 a full sack, 0.97 a loaf: squared off, to lay and to saw boards from
  if (goggle > 0.0 && part > 1.5) { vec3 c = vec3(sign(pos.x) * 0.07, 0.062, -0.385); p = c + (pos - c) * (1.0 + goggle) + vec3(sign(pos.x) * 0.03, 0.05, 0.0) * goggle; } // big eyes
  if (shut && part > 1.5) p = vec3(0.0);
  if (shut && form > 0.955 && part < 0.5) {
    float h = z_tall(pos.z), sq = form > 0.965 ? 0.86 : 0.35, ends = form > 0.965 ? 0.05 : 0.2;
    vec2 u = vec2(pos.x / (h * 0.74), pos.y / h), s = u / max(0.001, max(abs(u.x), abs(u.y)));
    vec2 q = mix(u, s, sq);
    float k = sqrt(clamp(min((pos.z + 0.5) / ends, (0.415 - pos.z) / ends), 0.0, 1.0)) * 0.6 + 0.4;
    p.xy = q * vec2(0.11, 0.15) * k;
    nn = vec3(u.x * abs(u.x) * abs(u.x) * 9.0, u.y * abs(u.y) * abs(u.y) * 6.6, pos.z < -0.46 ? -9.0 : pos.z > 0.38 ? 9.0 : 0.0);
  } else if (shut && form > 0.955 && part < 1.5) p.xy *= vec2(0.7, 0.62);
  if (misc.w < -0.5 && part > 0.5 && part < 1.5) p.xy *= 0.45; // clothes: its fins folded in
  if (form > 0.935 && form < 0.945 && part > 0.5 && part < 1.5) p = vec3(0.0); // the ground: none at all
  row = max(0.0, floor(tint.w / 8.0)); // its wounds: see harm.js
  float bend = (p.z + 0.45) * (p.z + 0.45) * (tint.w - row * 8.0);
  p.x += sin(time * mod(misc.z, 1000.0) + misc.x - p.z * 5.0) * bend; // swim
  vec4 w = m * vec4(p, 1.0);
  vec3 s = vec3(dot(m[0].xyz, m[0].xyz), dot(m[1].xyz, m[1].xyz), dot(m[2].xyz, m[2].xyz));
  n = normalize(mat3(m) * (nn / max(s, vec3(1e-6))));
  gl_Position = vp * w;
  if (wide.x > 0.0) { // a cod sees nearly all the way round: across the screen is an angle, up to wide.x each way
    vec3 v = (look * w).xyz, c = (look * vec4(raw[3].xyz, 1.0)).xyz;
    float mid = atan(c.x, -c.z), off = atan(v.x, -v.z) - mid, r = max(0.001, length(v.xz)); // measured from the middle of each, so that none is torn in two behind us
    off -= 6.2831853 * floor(off / 6.2831853 + 0.5);
    gl_Position = vec4((mid + off) / wide.x * r, v.y * wide.y / wide.x, ((length(v) - 0.02) / 30.0 * 2.0 - 1.0) * r, r);
  }
  dist = distance(eye, w.xyz); world = w.xyz;
  if (line > 0.0) { // the ink outline is the same cod, a little fatter
    vec2 d = (vp * vec4(n, 0.0)).xy;
    float l = length(d);
    if (l > 1e-5) gl_Position.xy += d / l * vec2(1.0 / aspect, 1.0) * line * min(gl_Position.w, 14.0);
  }
  local = pos; vpart = part; colour = tint.rgb; flash = max(misc.y, 0.0); wounds = max(-misc.y, 0.0); plain = misc.w > 1.5 ? 0.0 : abs(misc.w); cut = misc.w > 1.5 ? misc.w : 0.0;
  seed = vec3(misc.x); blind = mod(floor(misc.z / 1000.0), 4.0); // which eyes are gone: 1 the right, 2 the left
}`;
const FRAG = `#version 300 es
precision highp float;
const int EACH = ${EACH};
in vec3 local, n, world; in float vpart, dist; in vec3 colour; in float flash, plain, cut, wounds, blind; in vec3 seed;
flat in vec3 belly, marks, fins, eyes; flat in float pattern, ink, badge, row; uniform highp sampler2D harm; uniform sampler2D sheet; uniform vec3 inks[8];
uniform float line, fog, solid; uniform highp float time; uniform highp vec3 eye; uniform vec3 haze; uniform vec4 hot[16]; // infrared: where it is hot, and how far round
uniform vec4 beam[12]; // flashlights, two for each: where it is and how far it goes, and which way and the cosine of how wide it is
uniform float grit; // Hard Cod: 1
uniform vec4 sea; // the real sea: how much light there is, how far one can see, and where on the sea floor we are
uniform vec4 club; // 3: infrared. 2.25: a moonlit night, with lamps at hot. Otherwise a night club, or dusk (2): how much, the beat, which beat it is, and time
out vec4 o;
/** The colour of deep water, looking up or down: the same behind things as over them, so that they fade into it. */
vec3 water(float up) { return mix(vec3(0.016, 0.055, 0.07), vec3(0.10, 0.27, 0.30), smoothstep(-0.75, 0.95, up)); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
vec3 hue(float h) { return clamp(abs(fract(h + vec3(0.0, 0.667, 0.333)) * 6.0 - 3.0) - 1.0, 0.0, 1.0); }
/** The lights of a night club: dim violet, four roaming spots, and a floor of squares that light up. */
vec3 lit(vec3 c) {
  if (club.x > 2.1) { // moonlight, and warm light round every lamp, blast and gun going off
    vec3 light = (club.x > 2.4 ? vec3(0.62) : mix(vec3(0.30, 0.38, 0.62), vec3(0.026, 0.034, 0.055), club.y)) * (0.86 + 0.24 * smoothstep(-0.3, 0.9, normalize(n).y));
    for (int i = 0; i < 16; i++) { if (hot[i].w <= 0.0) break; float near = 1.0 - min(1.0, distance(world, hot[i].xyz) / hot[i].w); light += vec3(1.0, 0.70, 0.36) * near * near * 1.5; }
    for (int i = 0; i < 6; i++) {
      if (beam[i * 2].w <= 0.0) break;
      vec3 v = world - beam[i * 2].xyz; float d = length(v), c0 = beam[i * 2 + 1].w, on = smoothstep(c0, mix(c0, 1.0, 0.45), dot(v, beam[i * 2 + 1].xyz) / max(d, 0.01)), left = max(0.0, 1.0 - d / beam[i * 2].w);
      light += vec3(1.0, 0.97, 0.88) * on * (0.35 + 0.65 * max(0.0, dot(normalize(n), -v / max(d, 0.01)))) * min(1.3, left * 1.7);
    }
    return c * min(light, vec3(1.25));
  }
  vec3 light = vec3(0.60, 0.53, 0.86) * (0.9 + 0.22 * club.y);
  if (club.x < 1.5) {
    for (int i = 0; i < 4; i++) {
      float k = float(i), a = club.w * (0.42 + 0.07 * k) + k * 1.57;
      float d = distance(world.xz, vec2(cos(a), sin(a * 1.21 + k)) * (8.0 + 3.0 * k)) / 4.6;
      light += hue(k * 0.25 + club.z * 0.09) * smoothstep(1.0, 0.25, d) * (0.45 + 0.75 * club.y);
    }
    if (world.y < 0.12) { float h = hash(floor(world.xz / 2.2) + club.z * 3.7); if (h > 0.66) light += hue(h * 9.0) * (0.25 + 0.75 * club.y); }
  }
  return c * light;
}
/** Half the height of the body at z, as in cod.js. */
float tall(float z) { return z < -0.12 ? mix(0.012, 0.158, smoothstep(-0.52, -0.16, z)) : mix(0.158, 0.036, clamp((z + 0.12) / 0.48, 0.0, 1.0)); }
/** Raw fish: flakes of muscle with pale lines between them. */
vec3 raw(vec2 p) {
  vec3 c = mix(vec3(0.74, 0.10, 0.12), vec3(0.93, 0.36, 0.34), smoothstep(0.3, 0.7, noise(p * 7.0 + seed.xy)));
  float line = abs(fract(p.x * 2.6 + noise(p * 4.0 + seed.xy) * 0.9) - 0.5);
  return line < 0.07 ? vec3(0.99, 0.74, 0.68) : c;
}
/** A cod split from nose to tail: brain, backbone, ribs, gut, and muscle in the zigzags fish have. */
vec3 split(vec2 p) { // z, y
  float h = tall(p.x), r = abs(p.y) / h, up = p.y - 0.012;
  float zig = abs(fract(p.x * 15.0 + abs(abs(p.y / h) - 0.45) * 1.7) - 0.5);
  vec3 c = zig < 0.09 ? vec3(0.99, 0.74, 0.68) : mix(vec3(0.76, 0.11, 0.13), vec3(0.93, 0.37, 0.35), smoothstep(0.35, 0.65, noise(p * 26.0 + seed.xy)));
  if (r > 0.84) c = vec3(1.0, 0.88, 0.80);
  if (r > 0.94) c = colour * 0.72;
  vec2 gut = (p - vec2(-0.13, -0.066)) / vec2(0.155, 0.056);
  if (dot(gut, gut) < 1.0) { // the belly, and what is in it
    c = vec3(0.30, 0.01, 0.04);
    float loops = abs(fract(p.x * 17.0 + sin(p.y * 90.0) * 0.35) - 0.5);
    if (loops > 0.2) c = vec3(0.93, 0.52, 0.52);
    if (length((p - vec2(-0.225, -0.055)) * vec2(1.0, 1.3)) < 0.03) c = vec3(0.62, 0.03, 0.10); // heart
    if (length((p - vec2(-0.10, -0.045)) * vec2(0.6, 1.5)) < 0.028) c = vec3(0.45, 0.16, 0.10); // liver
  }
  if (p.x > -0.25 && p.x < 0.12 && up < 0.0 && p.y > -h * 0.8 && abs(fract(p.x * 19.0 + p.y * 3.0) - 0.5) < 0.09) c = vec3(0.99, 0.95, 0.84);
  if (p.x > -0.27 && abs(up) < 0.013) c = abs(fract(p.x * 27.0) - 0.5) > 0.42 ? vec3(0.55, 0.05, 0.07) : vec3(0.99, 0.95, 0.84);
  if (length((p - vec2(-0.34, 0.052)) * vec2(1.0, 1.25)) < 0.042) c = abs(fract(p.x * 60.0 + p.y * 40.0) - 0.5) < 0.14 ? vec3(0.80, 0.36, 0.44) : vec3(0.98, 0.70, 0.72); // not much of a brain
  return c;
}
/** The face of a cut, at a point on it: skin, fat, muscle, the gut and the backbone. */
vec3 face(vec3 q) {
  float h = tall(q.z);
  vec2 p = vec2(q.x / (h * 0.74), q.y / h);
  float r = length(p) + (noise(p * 9.0 + seed.xy) - 0.5) * 0.12;
  vec3 c = raw(vec2(r * 1.5 + abs(p.x) * 0.5, atan(p.y, abs(p.x))));
  if (r > 0.78) c = vec3(1.0, 0.88, 0.80);
  if (r > 0.92) c = colour * 0.72;
  if (length((p - vec2(0.0, -0.46)) * vec2(1.0, 1.25)) < 0.31) c = vec3(0.36, 0.02, 0.05);
  float bone = length(p - vec2(0.0, 0.14));
  if (bone < 0.23) c = bone < 0.1 ? vec3(0.55, 0.05, 0.07) : bone < 0.19 ? vec3(0.99, 0.95, 0.84) : vec3(0.45, 0.03, 0.05);
  return c;
}
float glow = 0.0; vec3 shine; // what lights itself, whatever the light
vec3 lit2(vec3 c, float k) { shine = c; glow = clamp(k, 0.0, 1.0); return c; }
/** How much of design i there is at u, from 0 to 1 across and down it. */
float stamp(float i, vec2 u) { return u.x < 0.0 || u.y < 0.0 || u.x > 1.0 || u.y > 1.0 ? 0.0 : textureLod(sheet, (vec2(mod(i, 8.0), floor(i / 8.0)) + clamp(u, 0.02, 0.98)) / vec2(8.0, 4.0), clamp(log2(dist * 0.17), 0.0, 5.0)).a; }
/** Where we are on a picture this big round a place on the side of a cod, the right way round from either side. */
vec2 onSide(vec2 at, float big) { return vec2((local.z - at.x) * (local.x > 0.0 ? -1.0 : 1.0), at.y - local.y) / big + 0.5; }
/** Its tattoo, and its badge over that. */
vec3 inked(vec3 c) {
  if (ink > 0.5) {
    float i = mod(ink, 32.0), spot = floor(ink / 256.0), a = 0.0;
    if (spot < 0.5) a = stamp(i, onSide(vec2(0.0, 0.026), 0.225));
    else if (spot < 1.5) a = stamp(i, onSide(vec2(-0.29, 0.005), 0.115));
    else if (spot < 2.5) a = stamp(i, onSide(vec2(0.2, 0.012), 0.12));
    else { vec2 u = onSide(vec2(0.0), 0.105); u.x += 0.5 * mod(floor(u.y), 2.0); a = local.z > -0.32 ? stamp(i, fract(u)) : 0.0; }
    c = mix(c, inks[int(mod(floor(ink / 32.0), 8.0))], a * 0.92);
  }
  if (badge > 0.5) {
    vec2 u = onSide(vec2(-0.165, 0.045), 0.125); float cloth = step(abs(u.x - 0.5), 0.43) * step(abs(u.y - 0.5), 0.43);
    vec3 k = badge < 1.5 ? vec3(0.86, 0.16, 0.14) : badge < 2.5 ? vec3(0.18, 0.42, 0.95) : badge < 3.5 ? vec3(0.95, 0.76, 0.12) : badge < 4.5 ? vec3(0.16, 0.66, 0.3) : badge < 5.5 ? vec3(0.95, 0.5, 0.12) : badge < 6.5 ? vec3(0.62, 0.32, 0.86) : vec3(0.1, 0.72, 0.72);
    c = mix(c, mix(vec3(0.96, 0.94, 0.86), k, stamp(24.0 + badge, u)), cloth);
  }
  return c;
}
/** A skin's markings: see PATTERNS in skin.js. */
vec3 painted(vec3 c) {
  float z = local.z, y = local.y, away = step(0.0, local.x) * 7.0;
  vec2 p = vec2(z, y);
  bool on = false;
  if (pattern < 0.5) { vec2 g = vec2(z, y + away) * 24.0; on = hash(floor(g)) > 0.5 && length(fract(g) - 0.5) < 0.27 && y > -0.02; } // speckles
  else if (pattern < 1.5) on = false;
  else if (pattern < 2.5) on = abs(fract(z * 8.5 + (noise(vec2(z * 9.0, y * 11.0 + away)) - 0.5) * 0.9) - 0.5) < 0.05 + 0.2 * smoothstep(-0.09, 0.13, y); // tiger
  else if (pattern < 3.5) on = abs(fract(z * 3.4 + 0.12) - 0.5) < 0.17; // bands
  else if (pattern < 4.5) on = fract(z * 11.0 + sin(y * 17.0) * 0.35) < 0.46; // zebra
  else if (pattern < 5.5) { vec2 g = vec2(z * 9.0 + 0.5 * mod(floor((y + away) * 11.0), 2.0), (y + away) * 11.0); on = length(fract(g) - 0.5) < 0.2 + 0.2 * hash(floor(g)); } // big spots
  else if (pattern < 6.5) on = noise(p * vec2(7.0, 9.0) + away + 3.0) > 0.47; // koi
  else if (pattern < 7.5) { vec2 g = vec2(z * 21.0, (y + away) * 25.0); g.x += 0.5 * mod(floor(g.y), 2.0); on = abs(length(fract(g) - vec2(0.75, 0.5)) - 0.5) < 0.09; } // scales
  else if (pattern < 8.5) on = mod(floor(z * 15.0) + floor(y * 17.0), 2.0) < 0.5; // checks
  else if (pattern < 9.5) { float tongue = -0.2 + 0.24 * abs(fract(y * 9.0) - 0.5) * 2.0 + 0.1 * noise(vec2(y * 30.0, z * 6.0)); on = z < tongue; if (z < tongue - 0.13) return mix(marks, vec3(1.0, 0.95, 0.5), 0.65); } // flames, from the nose
  else if (pattern < 10.5) { float bolt = 0.035 + 0.05 * (abs(fract(z * 4.5) - 0.5) * 4.0 - 1.0); on = abs(y - bolt) < 0.017; } // lightning
  else if (pattern < 11.5) { // galaxy
    vec2 g = vec2(z, y + away) * 34.0;
    c = mix(c, marks, smoothstep(0.42, 0.72, noise(p * vec2(8.0, 12.0) + away)));
    c = mix(c, eyes, smoothstep(0.55, 0.8, noise(p * vec2(10.0, 9.0) + 21.0 + away)) * 0.6);
    return hash(floor(g)) > 0.86 && length(fract(g) - 0.5) < 0.24 ? vec3(1.0) : c;
  }
  // The ones below are won from zombies. They move slowly: nothing here flashes.
  else if (pattern < 12.5) { // rotten: holes with ribs in them, mould, and something damp
    float rot = noise(p * vec2(9.0, 14.0) + away + 5.0), mould = noise(p * vec2(26.0, 30.0) + away);
    c = mix(c, c * vec3(0.72, 0.86, 0.6), step(0.55, mould));
    if (rot > 0.60) { c = marks; if (abs(fract(z * 16.0 + y * 2.0) - 0.5) < 0.13 && rot > 0.64) c = vec3(0.93, 0.89, 0.76); }
    else if (rot > 0.565) c = vec3(0.62, 0.16, 0.16);
    vec2 g = vec2(z, y + away) * 19.0; if (hash(floor(g) + 3.0) > 0.86 && length(fract(g) - 0.5) < 0.3) return lit2(vec3(0.72, 1.0, 0.3), 0.55 + 0.25 * sin(time * 1.7 + hash(floor(g)) * 9.0));
    return c;
  }
  else if (pattern < 13.5) { // bones: a skeleton on black
    float h = tall(z), spine = y - 0.02;
    bool bone = abs(spine) < 0.011 + 0.006 * step(0.62, fract(z * 24.0)) && z > -0.27;
    if (z > -0.24 && z < 0.2) { float bend = z * 15.0 + abs(y - 0.02) * 9.0; if (abs(fract(bend) - 0.5) < 0.14 && abs(y) < h * 0.82) bone = true; }
    float skull = length((p - vec2(-0.36, 0.0)) * vec2(0.8, 1.0)); if (skull < 0.088 && skull > 0.0) bone = !(length((p - vec2(-0.30, -0.012)) * vec2(1.0, 0.8)) < 0.02);
    if (z < -0.40 && abs(y + 0.03) < 0.03 && abs(fract(z * 44.0) - 0.5) < 0.1) bone = false;
    if (bone) return lit2(marks, 0.35);
    float mist = noise(p * vec2(6.0, 9.0) + vec2(time * 0.25, 0.0) + away);
    return mix(c, marks * 0.3, smoothstep(0.55, 0.9, mist) * 0.5);
  }
  else if (pattern < 14.5) { // slime: running down, with bubbles in it
    float edge = 0.02 + 0.10 * (noise(vec2(z * 13.0 + away, 2.0)) - 0.5) * 2.0 - 0.055 * abs(sin(z * 27.0 + away)) * (0.75 + 0.25 * sin(time * 0.8 + z * 19.0));
    if (y > edge) { vec2 g = vec2(z * 15.0, (y + away) * 15.0 - time * 0.35); vec2 k = floor(g); float b = length(fract(g) - 0.5) - 0.12 - 0.22 * hash(k); vec3 s = marks * (y - edge < 0.014 ? 1.25 : 0.86 + 0.2 * noise(g * 2.0)); if (hash(k + 5.0) > 0.55 && abs(b) < 0.05) s = mix(marks, vec3(1.0), 0.55); return lit2(s, 0.8); }
    return y > edge - 0.012 ? c * 0.5 : c;
  }
  else if (pattern < 15.5) { // heat: as an infrared camera sees it
    float t = noise(p * vec2(5.0, 7.0) + vec2(time * 0.22, away)) * 0.75 + 0.5 * smoothstep(0.5, -0.45, z) + 0.1 * noise(p * 22.0 - time * 0.3);
    t = floor(t * 14.0) / 14.0;
    vec3 k = mix(colour, belly, smoothstep(0.15, 0.42, t)); k = mix(k, marks, smoothstep(0.4, 0.62, t)); k = mix(k, fins, smoothstep(0.62, 0.8, t)); k = mix(k, eyes, smoothstep(0.82, 1.0, t));
    return lit2(k, 0.75);
  }
  else if (pattern < 16.5) { // neon: a grid, with light running along it
    vec2 g = vec2(z * 15.0, (y + away) * 17.0); vec2 e = abs(fract(g) - 0.5); float wire = max(smoothstep(0.42, 0.485, e.x), smoothstep(0.42, 0.485, e.y));
    float run = smoothstep(0.75, 1.0, fract(z * 1.1 - time * 0.45 + hash(vec2(floor(g.y), 1.0)))) , blockk = step(0.88, hash(floor(g) + floor(time * 0.7 + hash(floor(g)) * 7.0)));
    vec3 hue2 = mix(marks, fins, smoothstep(-0.35, 0.35, z + 0.18 * sin(time * 0.6)));
    if (wire > 0.05) return lit2(mix(c, hue2 * (0.75 + 0.6 * run), wire), 0.9);
    return blockk > 0.5 ? lit2(mix(c, hue2, 0.45), 0.7) : c;
  }
  else if (pattern < 17.5) { // frost: facets of ice, each catching the light in turn
    vec2 g = p * vec2(9.0, 12.0) + away; vec2 k = floor(g); float near = 9.0, next = 9.0; vec2 id = k;
    for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { vec2 q = k + vec2(i, j); vec2 o = vec2(hash(q), hash(q + 7.0)); float d = length(g - q - o); if (d < near) { next = near; near = d; id = q; } else next = min(next, d); }
    float h = hash(id + 3.0), glint = smoothstep(0.86, 1.0, sin(time * 0.9 + h * 25.0));
    vec3 ice = mix(c, belly, 0.15 + 0.6 * h); if (next - near < 0.07) ice = marks;
    return lit2(mix(ice, vec3(1.0), glint * 0.75), 0.3 + 0.5 * glint);
  }
  else if (pattern < 18.5) { // inferno: fire climbing up it
    float up = (y + 0.16) / 0.32, f = noise(vec2(z * 8.0 + away, y * 11.0 - time * 1.1)) * 0.65 + noise(vec2(z * 19.0 + away, y * 24.0 - time * 1.9)) * 0.35;
    float hot = f + 0.42 * (1.0 - up) - 0.22;
    if (hot < 0.36) return hot > 0.31 ? lit2(marks * 0.55, 0.6) : mix(c, vec3(0.03), 0.3);
    return lit2(mix(mix(fins * 0.85, marks, smoothstep(0.36, 0.52, hot)), vec3(1.0, 0.95, 0.6), smoothstep(0.55, 0.8, hot)), 0.95);
  }
  else if (pattern < 19.5) { // phantom: only partly here
    float w = noise(vec2(z * 7.0 - time * 0.45, y * 12.0 + away)) * 0.6 + noise(vec2(z * 17.0 - time * 0.9, y * 21.0 + away)) * 0.4;
    if (w < 0.17 + 0.42 * smoothstep(-0.12, 0.42, z)) discard;
    float rim = 1.0 - abs(dot(normalize(n), normalize(eye - world)));
    return lit2(mix(mix(marks, c, w * 1.2), vec3(1.0), smoothstep(0.45, 0.95, rim)), 0.8);
  }
  else if (pattern < 20.5) { // dragon: gold-edged scales over embers
    vec2 g = vec2(z * 15.0, (y + away) * 19.0); g.x += 0.5 * mod(floor(g.y), 2.0); vec2 q = fract(g); float d = length(q - vec2(0.85, 0.5)), beat = 0.5 + 0.5 * sin(time * 1.6 - length(p - vec2(-0.15, 0.0)) * 16.0);
    if (d > 0.72) return lit2(mix(vec3(0.55, 0.06, 0.02), vec3(1.0, 0.55, 0.12), beat), 0.95);
    vec3 s = mix(c, belly, 0.55 * q.x); if (d > 0.6) return lit2(marks, 0.35);
    return s * (0.8 + 0.35 * hash(floor(g)));
  }
  else if (pattern > 21.5 && pattern < 22.5) { // camouflage: three shades of whatever it is
    float a = noise(p * vec2(9.0, 12.0) + away), b = noise(p * vec2(11.0, 14.0) + away + 7.0); return a > 0.56 ? marks : b > 0.55 ? mix(marks, belly, 0.45) : c;
  }
  else if (pattern > 22.5 && pattern < 23.5) { float a = abs(local.x); if (y > 0.0 && a > 0.014 && a < 0.042) return marks; on = abs(y + 0.012) < 0.012 || (abs(y + 0.012) < 0.024 && abs(y + 0.012) > 0.018); } // racing stripes: two along its back, and a pinstripe
  else if (pattern > 24.5 && pattern < 25.5) { float r = length(vec2(z + 0.06, y * 0.9 - 0.01)) * 26.0; if (r < 4.6 && mod(r, 2.0) < 1.0) return marks; } // bullseye: a target on each flank
  else if (pattern > 25.5 && pattern < 26.5) { float s = hash(floor(vec2(z, y + away) * 34.0)); if (s > 0.72) return marks; if (s > 0.5) return mix(c, marks, 0.35); if (s < 0.1) return belly; } // pixels
  else if (pattern > 26.5) { float w = y + 0.03 + 0.022 * sin(z * 26.0 + time * 1.4) + 0.012 * sin(z * 47.0 - time * 2.1); if (w < 0.0) return mix(marks, belly, smoothstep(0.0, -0.1, w)); if (w < 0.014) return belly; } // tide: it laps along the side
  else if (pattern > 23.5) { // starry: small ones that come and go
    vec2 g = vec2(z, y + away) * 20.0, q = fract(g) - 0.5; float s = hash(floor(g)), a = atan(q.y, q.x), r = length(q) * (1.0 + 0.45 * cos(a * 5.0 + s * 6.3)); if (s > 0.55 && r < 0.27) return lit2(marks, 0.25 + 0.3 * (0.5 + 0.5 * sin(time * 1.2 + s * 50.0)));
  }
  else { // cosmos: a sky turning inside it, veined with gold
    vec2 q = p * vec2(6.0, 8.0) + away; float a = noise(q + vec2(time * 0.18, 0.0)), b = noise(q * 1.7 - vec2(time * 0.13, time * 0.07) + a * 2.0);
    vec3 k = mix(c, hue(fract(a * 0.7 + z * 0.6 + time * 0.03)) * vec3(0.85, 0.7, 1.0), smoothstep(0.25, 0.75, b));
    vec2 g = vec2(z - time * 0.012, y + away) * 38.0; float star = hash(floor(g)); if (star > 0.9 && length(fract(g) - 0.5) < 0.12 + 0.16 * (0.5 + 0.5 * sin(time * 1.3 + star * 60.0))) return lit2(vec3(1.0), 1.0);
    float vein = abs(noise(q * 1.3 + 11.0) - 0.5); if (vein < 0.022) return lit2(mix(marks, vec3(1.0), 0.3 * (0.5 + 0.5 * sin(time * 1.1 + z * 14.0))), 0.9);
    return lit2(k, 0.7);
  }
  return on ? marks : c;
}
void main() {
  bool sand = sea.x > 0.0 && plain > 0.9;
  if (sand && vpart > 0.5) discard; // what isn't a fish there has no fins
  if (blind > 0.5 && vpart > 1.5 && (local.x > 0.0 ? mod(blind + 0.1, 2.0) > 1.0 : blind > 1.5)) discard;
  float end = cut < 11.5 ? -0.23 : cut < 12.5 ? -0.03 : 0.15; // for the meat across a cut, which is a cod pressed flat
  if (cut > 10.5 && cut < 13.5 && (vpart > 0.5 || length(vec2(local.x / 0.74, local.y) * 1.25) > tall(end) * 0.99)) discard;
  float lo = -9.0, hi = 9.0; // which stretch of the body this piece is
  bool part = (cut > 3.5 && cut < 8.5) || (cut > 17.5 && cut < 20.5);
  if (cut > 20.5 && cut < 22.5) { float slip = 0.006 * (noise(local.zx * 40.0) - 0.5); if (cut < 21.5 ? local.y < slip : local.y > slip) discard; }
  if (part) {
    if (cut < 4.5) hi = -0.23; else if (cut < 5.5) { lo = -0.23; hi = -0.03; } else if (cut < 6.5) { lo = -0.03; hi = 0.15; } else if (cut < 8.5) lo = cut < 7.5 ? 0.15 : -0.23; else if (cut < 18.5) hi = 0.15; else if (cut < 19.5) hi = -0.03; else lo = -0.03;
    float tear = 0.055 * (noise(vec2(local.y * 30.0 + seed.x * 9.0, local.x * 34.0)) - 0.5);
    if (local.z < lo + tear || local.z > hi + tear) discard;
  }
  bool side = cut > 13.5 && cut < 15.5; // split lengthwise: one side of a cod
  float rip = 0.01 * (noise(local.zy * 34.0 + seed.xy) - 0.5);
  if (side && (cut < 14.5 ? local.x > rip : local.x < rip)) discard;
  bool hull = cut > 16.5 && cut < 17.5;
  if (hull && local.y < -0.012 + rip * 3.0) discard; // only the top: gutted from below
  if (((cut > 15.5 && cut < 16.5) || (cut > 22.5 && cut < 23.5) || cut > 24.5) && vpart > 0.5) discard;
  bool crumbs = cut > 23.5 && cut < 24.5; // done in a microwave: skin like a cod stick, and a hole blown in one side
  float burst = crumbs && vpart < 0.5 && local.x > 0.0 ? length(vec2(local.z + 0.03, local.y * 1.55 - 0.01)) + 0.09 * (noise(local.zy * 24.0 + seed.xy * 5.0) - 0.5) : 9.0;
  if (burst < 0.19) discard;
  float hurt = 0.0, black = 0.0; vec3 gash = vec3(0.0); // what has been done to it, just here
  if (row > 0.5 && vpart < 1.5) {
    bool fin = vpart > 0.5;
    for (int i = 0; i < EACH; i++) {
      vec4 w = texelFetch(harm, ivec2(i, int(row + 0.5)), 0);
      if (w.w < 0.5) break;
      float kind = floor(w.w), f = fract(w.w), r = abs(w.z);
      if (kind > 6.5) { // a slice off its back, or its belly
        float a = (f - 0.5) * 0.9, o = w.y < 0.0 ? -1.0 : 1.0; vec2 q = vec2(local.z - w.x, (local.y - w.y) * 1.43); float u = q.x * cos(a) + q.y * sin(a), v = o * (q.y * cos(a) - q.x * sin(a)) - 0.45 * u * u / r;
        if (v > 0.0) discard;
        if (!fin && v > -0.016) { hurt = 1.0; gash = v > -0.009 ? vec3(1.0, 0.88, 0.80) : vec3(0.62, 0.05, 0.07); }
        continue;
      }
      if (kind > 5.5) { if (local.z > w.x + 0.05 * (noise(vec2(local.y * 30.0 + f * 9.0, local.x * 34.0)) - 0.5)) discard; if (!fin && local.z > w.x - 0.022) { hurt = 1.0; gash = vec3(0.62, 0.05, 0.07); } continue; }
      if (kind < 2.5 || kind > 3.5) if (!fin && local.x * w.z < 0.0) continue; // on its other side
      vec2 q = vec2(local.z - w.x, (local.y - w.y) * 1.43); // as round on a cod as on the page
      if (kind > 3.5 && kind < 4.5) { // a cut, wide in the middle
        float a = f * 3.1416; vec2 d = vec2(cos(a), sin(a)); float u = dot(q, d), v = abs(dot(q, vec2(-d.y, d.x)) + r * 0.075 * (noise(q * (8.0 / r) + f * 40.0) - 0.5)), wide = r * 0.13 * (1.0 - u * u / (r * r));
        if (v > wide * 1.7 || abs(u) > r) continue;
        if (fin) discard;
        hurt = 1.0; gash = v < wide * 0.45 ? vec3(0.22, 0.01, 0.02) : v < wide ? vec3(0.84, 0.22, 0.22) : vec3(0.45, 0.02, 0.04);
        continue;
      }
      float d = length(q) * (1.0 + 0.55 * (noise(q * (1.3 / max(0.02, r)) + f * 50.0) - 0.5));
      if (kind > 4.5) { black = max(black, (1.0 - smoothstep(r * 0.35, r, d)) * 0.85); continue; }
      if (fin) { if (d < r * 1.5) discard; continue; } // a bite out of a fin
      if (kind > 1.5) {
        if (d < r) discard;
        if (d < r * 1.45) { hurt = 1.0; gash = d < r * 1.22 ? raw(local.zy * 9.0) : vec3(0.42, 0.01, 0.03); }
      } else if (d < r * 1.25) { hurt = 1.0; gash = d < r * 0.62 ? vec3(0.10, 0.005, 0.01) : d < r ? vec3(0.62, 0.05, 0.07) : vec3(0.40, 0.01, 0.03); }
      float drop = min(0.2, r * (1.7 + 3.6 * f)), down = w.y - local.y; // and what runs out of it
      if (hurt < 0.5 && down > 0.0 && down < drop && abs(local.z - w.x - r * 0.22 * sin(down / r * 1.6 + f * 30.0)) < r * (r < 0.04 ? 0.34 : 0.2) * (1.0 - 0.6 * down / drop)) { hurt = 1.0; gash = vec3(0.64, 0.02, 0.03); }
    }
  }
  vec3 c;
  if (line > 0.0) c = vec3(0.10, 0.07, 0.09);
  else if (cut > 15.5 && cut < 16.5) c = split(local.zy);
  else if (cut > 24.5) { // white flesh, coming away in flakes
    float flake = abs(fract(local.z * 13.0 + abs(local.y) * 9.0 + 0.4 * noise(local.zy * 18.0 + seed.xy)) - 0.5);
    c = mix(vec3(0.99, 0.97, 0.91), vec3(0.86, 0.78, 0.64), smoothstep(0.13, 0.04, flake)) * (0.94 + 0.12 * noise(local.zy * 60.0));
  }
  else if (crumbs && !(vpart > 1.5)) {
    float crumb = noise(local.zy * 120.0 + step(0.0, local.x) * 7.0), lump2 = noise(local.zy * 42.0 + step(0.0, local.x) * 5.0 + 9.0);
    c = !gl_FrontFacing ? vec3(0.96, 0.9, 0.78) : mix(vec3(0.72, 0.40, 0.11), vec3(0.98, 0.74, 0.34), smoothstep(0.25, 0.75, crumb)) * (0.72 + 0.5 * lump2);
    if (hash(floor(local.zy * 80.0)) > 0.94) c = vec3(0.42, 0.21, 0.07);
    if (burst < 0.215) c = burst < 0.2 ? vec3(0.98, 0.93, 0.82) : vec3(0.36, 0.18, 0.07); // the crust, broken
  }
  else if (cut > 22.5) c = split(vec2(local.z, local.x * 1.3 + 0.004));
  else if (cut > 10.5 && cut < 13.5) c = face(vec3(local.xy * 1.25, end));
  else if ((side || hull) && !gl_FrontFacing && vpart < 0.5) c = abs(fract(local.z * 19.0) - 0.5) < 0.12 && hull ? vec3(0.95, 0.88, 0.78) : vec3(0.45, 0.02, 0.04);
  else if (row > 0.5 && !gl_FrontFacing && vpart < 0.5) c = split(local.zy) * 0.72; // through a hole in it: the far side, from within
  else if ((part || (cut > 20.5 && cut < 22.5)) && !gl_FrontFacing) c = vec3(0.45, 0.02, 0.04); // the inside of the skin
  else if (vpart > 2.5) c = mix(vec3(0.07), colour * 0.55, plain);
  else if (vpart > 1.5) c = mix(pattern < 0.0 ? vec3(1.0) : eyes, colour * 1.06, plain);
  else {
    c = colour;
    bool blood = colour.r > colour.g * 12.0;
    bool lump = cut > 8.5 && cut < 9.5;
    if (lump) c = noise(local.yz * 11.0 + seed.xy * 3.0) > 0.66 ? colour * 0.85 : raw(local.zy * 5.0); // a lump, some skin still on
    else if (vpart > 0.5) c = (pattern < 0.0 ? colour : fins) * (wounds > 0.3 && hash(floor(local.zy * 60.0)) < wounds * 0.4 ? 0.45 : 0.8);
    else {
      if (pattern >= 0.0) c = painted(c);
      bool shut = plain > 0.935 && plain < 0.975;
      if (plain > 0.89 && plain < 0.975 && abs(plain - 0.94) > 0.003 && dist < 40.0) { // fast asleep: an eyelid, and a gill
        float lid = abs(local.y - 0.058 + 0.018 * cos((local.z + 0.385) * 38.0));
        if (lid < 0.0065 && abs(local.z + 0.385) < 0.036) c *= 0.42;
        if (abs(local.z + 0.262 + 3.0 * local.y * local.y) < 0.0055 && abs(local.y) < 0.115) c *= 0.66;
      }
      vec2 g = vec2(local.z * 24.0, local.y * 24.0 + step(0.0, local.x) * 40.0);
      vec2 f = fract(g) - 0.5;
      float r = hash(floor(g));
      if (sand) c *= 0.62 + 0.34 * noise((world.xz + sea.zw) * 2.3) + 0.22 * noise((world.xz + sea.zw) * 11.0) + 0.24 * noise((world.xz + sea.zw) * 63.0); // grains, and ripples
      else if (abs(plain - 0.94) < 0.003) c *= 0.80 + 0.22 * noise(world.xz * 0.9) + 0.16 * noise(world.xz * 7.0) + 0.08 * noise(world.xz * 31.0); // earth
      else if (pattern < 0.0 && r > (shut ? 0.72 : 0.55) && local.y > -0.02) c *= shut ? mix(0.84, 1.0, smoothstep(0.16, 0.3, length(f))) : mix(0.72, 1.0, smoothstep(0.2, 0.34, length(f))); // speckles
      c = mix(c, pattern < 0.0 ? vec3(1.0, 0.96, 0.87) : belly, smoothstep(-0.03, -0.075, local.y) * (1.0 - plain)); // pale belly
      float stripe = abs(local.y - 0.035 - 0.03 * smoothstep(0.1, -0.3, local.z));
      if (!shut && !sand && pattern < 1.0 && local.z > -0.3 && stripe < 0.007) c = mix(c, pattern < 0.0 ? vec3(1.0, 0.98, 0.9) : belly, 0.75);
      if (ink > 0.5 || badge > 0.5) c = inked(c);
      if (!shut && local.z < -0.43 && abs(local.y + 0.03) < 0.007) c = mix(vec3(0.2, 0.08, 0.08), colour * 0.7, plain); // mouth
      if (wounds > 0.0) { // torn open: ragged edges, meat, and ribs where it is deepest
        vec2 skin = vec2(local.z, local.y) + step(0.0, local.x) * 3.0;
        float deep = max(noise(skin * vec2(9.0, 15.0) + seed.xy * 7.7 + 40.0), noise(skin * vec2(9.0, 15.0) + seed.xy * 3.1 + 11.0)) - (1.04 - wounds * 0.46);
        float run = noise(vec2(local.z * 38.0 + seed.x * 5.0, local.y * 6.0)) * noise(vec2(local.z * 9.0 + seed.x, 3.0)) - (0.86 - wounds * 0.36);
        if (run > 0.0 && local.y < 0.09) { c = vec3(0.70, 0.02, 0.03); glow = 0.0; }
        if (deep > -0.045) { c = vec3(0.40, 0.01, 0.03); glow = 0.0; }
        if (deep > 0.0) c = raw(skin.yx * 9.0);
        if (deep > 0.1 && abs(fract(local.z * 19.0) - 0.5) < 0.17) c = vec3(0.98, 0.94, 0.83);
      }
      if (part && min(abs(local.z - lo), abs(local.z - hi)) < 0.032) c = min(abs(local.z - lo), abs(local.z - hi)) < 0.016 ? vec3(0.80, 0.12, 0.13) : vec3(0.42, 0.01, 0.03); // the ragged edge
      if (hurt > 0.5) { c = gash; glow = 0.0; }
      if (black > 0.0) { c = mix(c, vec3(0.07, 0.055, 0.05), black * (hurt > 0.5 ? 0.35 : 1.0)); glow *= 1.0 - black; }
    }
    float l = dot(normalize(sand ? n * 0.35 + vec3(0.0, 1.0, 0.0) : n), normalize(vec3(0.35, 0.9, 0.3)));
    c *= grit > 0.5 || sea.x > 0.0 ? 0.50 + 0.62 * smoothstep(-0.7, 1.0, l) : l > 0.45 ? 1.0 : l > -0.05 ? 0.84 : 0.66; // three flat tones, or in Hard Cod, rounded
    if (blood || lump) c += l > 0.955 ? 0.4 : l > 0.9 ? 0.12 : 0.0; // wet
  }
  if (sea.x > 0.0) { // red goes first, then everything
    c *= exp(-dist * vec3(0.24, 0.07, 0.055)) * vec3(0.70, 0.88, 0.88);
    float far = dist / sea.y;
    o = vec4(mix(c, water(normalize(world - eye).y), 1.0 - exp(-far * far * 3.4)) * sea.x, 1.0);
    return;
  }
  if (colour.r > 1.45) { if (line > 0.0) discard; vec3 colour = club.x > 2.5 ? vec3(1.0) : colour; o = solid > 0.99 ? vec4(min(colour, 1.0), 1.0) : vec4(min(colour, 1.0) * solid * 0.7, 0.0); return; } // a tracer gives its own light, by day and by night, white-hot in infrared, and its glow is added to what is behind
  if (club.x > 2.5) { // infrared: cold things dark grey, anything alive or lately on fire white
    float warm = smoothstep(0.5, 0.95, flash);
    for (int i = 0; i < 16; i++) if (hot[i].w > 0.0) warm = max(warm, 0.92 * smoothstep(1.0, 0.25, distance(world, hot[i].xyz) / hot[i].w));
    float grey = dot(c, vec3(0.3, 0.59, 0.11)) * 0.34 + 0.02, up = 0.8 + 0.2 * smoothstep(-0.4, 0.8, dot(normalize(n), normalize(vec3(0.35, 0.9, 0.3))));
    grey = mix(grey, up, line == 0.0 ? warm : 0.0);
    o = vec4(vec3(grey) * vec3(0.96, 1.0, 0.98) * solid, solid);
    return;
  }
  float hotter = club.x > 2.1 && line == 0.0 ? smoothstep(0.04, 0.1, flash) : 0.0; // on a moonlit night, what glows keeps its own colour, and light you can see through adds to what is behind
  if (club.x > 0.5 && line == 0.0) c = mix(lit(c), c * 1.15, hotter);
  if (line == 0.0) c = mix(c, shine, glow);
  c = mix(c, vec3(1.0, 0.95, 0.85), flash);
  if (grit > 0.5 && line == 0.0) { // a third of the colour gone, a little brown over it, and dirt on everything
    float grey = dot(c, vec3(0.3, 0.59, 0.11)), dirt = noise(world.xz * 1.7 + world.y * 1.3) * 0.6 + noise(world.zy * 6.1 + world.x * 5.3) * 0.4;
    vec3 worn = mix(vec3(grey), c, 0.68) * (grit > 1.5 ? vec3(0.95, 0.99, 1.05) : vec3(1.04, 0.98, 0.88)); // and cold in the snow
    worn = pow(worn, vec3(1.22)) * (0.72 + 0.42 * dirt);
    c = mix(worn, mix(vec3(grey), c, 0.75), min(1.0, flash * 1.4)); // fire keeps its colour
  }
  if (fog > 1.5) c = mix(c, haze, smoothstep(2.5, 12.5, dist) * (1.0 - 0.75 * flash)); // thick water: only what glows gets through
  else c = mix(c, haze, fog * smoothstep(grit > 0.5 ? 22.0 : 26.0, 90.0, dist) * (1.0 - 0.8 * hotter) * (grit > 0.5 ? 0.72 : 1.0));
  o = vec4(c * mix(solid, 1.0, hotter), solid > 0.99 ? 1.0 : solid * (1.0 - hotter)); // what isn't glass is never see-through, or the page behind shows
  if (club.x > 2.4 && club.x < 2.5) { // through a night scope: green, a little grainy, and what shines swells
    float g = dot(c, vec3(0.35, 0.5, 0.15)) * 1.5 + 0.04 + (hash(gl_FragCoord.xy * 0.5 + fract(floor(time * 12.0) * 0.137) * 61.0) - 0.5) * 0.07;
    o = vec4(vec3(0.16, 1.0, 0.34) * min(1.1, g) * o.a + vec3(0.5, 0.2, 0.4) * max(0.0, g - 0.8) * o.a, o.a);
  }
}`;
/** The colour of thick water. */
export const MURK = [0.2, 0.27, 0.22];
const SKY = `#version 300 es
precision highp float; uniform vec2 res; uniform float tilt, span; uniform vec2 night; uniform float grit; uniform vec4 sea; out vec4 o;
/** The colour of deep water, looking up or down: the same behind things as over them, so that they fade into it. */
vec3 water(float up) { return mix(vec3(0.016, 0.055, 0.07), vec3(0.10, 0.27, 0.30), smoothstep(-0.75, 0.95, up)); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  if (sea.x > 0.0) { // sea: light, half the angle across, width over height
    vec2 q = gl_FragCoord.xy / res * 2.0 - 1.0;
    vec3 v = normalize(vec3(sin(q.x * sea.y), q.y * sea.y / sea.z, -cos(q.x * sea.y)));
    float up = v.y * cos(tilt) - v.z * sin(tilt); // the sand right under us, where the pieces of it are too near to be drawn well
    o = vec4(mix(water(up), vec3(0.35, 0.42, 0.35), sea.w * smoothstep(-0.45, -0.75, up)) * sea.x + (hash(gl_FragCoord.xy) - 0.5) / 200.0, 1.0);
    return;
  }
  float a = tilt + (gl_FragCoord.y / res.y - 0.5) * span;
  vec3 c = a > 0.0 ? mix(vec3(0.62, 0.88, 0.93), vec3(0.16, 0.52, 0.80), smoothstep(0.0, 0.9, a)) : mix(vec3(0.62, 0.88, 0.93), vec3(0.16, 0.45, 0.52), smoothstep(0.0, 0.35, -a));
  if (night.x > 0.5) c = mix(vec3(0.20, 0.10, 0.34) * (1.0 + 0.35 * night.y), vec3(0.03, 0.02, 0.10), smoothstep(0.0, 0.7, abs(a)));
  if (night.x > 1.5) c = vec3(0.05);
  if (night.x > 2.5) c = mix(vec3(0.10, 0.17, 0.33), vec3(0.015, 0.03, 0.09), smoothstep(0.0, 0.7, abs(a))) * (1.0 - 0.93 * night.y);
  if (night.x > 3.5) c = vec3(0.02, 0.14, 0.05);
  if (grit > 0.5) { float grey = dot(c, vec3(0.3, 0.59, 0.11)); c = night.x > 0.5 ? mix(vec3(grey), c, 0.45) * 0.8 : grit > 1.5 ? mix(vec3(0.76, 0.78, 0.81), vec3(0.50, 0.53, 0.57), smoothstep(-0.05, 0.9, a)) : mix(vec3(0.62, 0.65, 0.66), vec3(0.27, 0.38, 0.50), smoothstep(-0.05, 0.9, a)) * (0.94 + 0.1 * sin(gl_FragCoord.x * 0.004 + a * 5.0)); } // overcast
  o = vec4(c, 1.0);
}`;

const NO_BEAMS = new Float32Array(48);
export function createRenderer(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' });
  if (!gl) return null;
  const program = (v, f) => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const { name } = gl.getActiveUniform(p, i); u[name] = gl.getUniformLocation(p, name); }
    return { p, u };
  };
  const cod = program(VERT, FRAG);
  const sky = program(`#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0), 0.0, 1.0); }`, SKY);
  const sheet = gl.createTexture(); // the tattoos
  gl.bindTexture(gl.TEXTURE_2D, sheet);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, inkSheet());
  gl.generateMipmap(gl.TEXTURE_2D);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const harm = gl.createTexture(); // what has been done to whom: a row each, from harm.js
  gl.bindTexture(gl.TEXTURE_2D, harm);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, EACH, ROWS, 0, gl.RGBA, gl.FLOAT, new Float32Array(EACH * ROWS * 4));
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, harm); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sheet);
  const dyes = new Float32Array(INKS.flatMap(([, c]) => rgb(c)));
  const empty = gl.createVertexArray();
  const meshes = [[12], [6], [6, false], [4, true, true], [4, false, true]].map((d) => {
    const data = codMesh(...d);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return { buffer, count: data.length / 7 };
  });

  let grit = 0, snow = false, goggle = 0;
  /** How far off things are drawn in full, and outlined, times this. Less when the device can't keep up. */
  let detail = 1;
  /** A group of cod drawn together. Each is drawn with one of three models, simpler further off: own, middle and far. */
  const batch = (own, middle, far, usage) => {
    const buffer = gl.createBuffer();
    const vaos = [own, middle, far].map((mesh) => {
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buffer);
      for (const [i, size, at] of [[0, 3, 0], [1, 3, 12], [2, 1, 24]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, size, gl.FLOAT, false, 28, at); }
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      for (let i = 0; i < 6; i++) { gl.enableVertexAttribArray(3 + i); gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, FLOATS * 4, i * 16); gl.vertexAttribDivisor(3 + i, 1); }
      return { vao, count: mesh.count, at: 0 };
    });
    gl.bindVertexArray(null);
    const show = (k, from, n) => {
      const v = vaos[k];
      gl.bindVertexArray(v.vao);
      if (v.at !== from) { gl.bindBuffer(gl.ARRAY_BUFFER, buffer); for (let i = 0; i < 6; i++) gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, FLOATS * 4, i * 16 + from * FLOATS * 4); v.at = from; }
      gl.drawArraysInstanced(gl.TRIANGLES, 0, v.count, n);
    };
    return {
      n: 0, parts: null, runs: null, order: null,
      /** split: scenery, which stays put (a number is `least` in `patches`). It is sorted into patches, so that those out of view can be left out.
       *  eye: things that move, sorted by how far they are from there. */
      set(list, split, eye) {
        this.n = list.length / FLOATS;
        this.parts = this.runs = null;
        let data;
        if (split) [data, this.parts, this.order] = patches(list, split === true ? 0.8 : split); else if (eye && this.n > 24) [data, this.runs] = ranked(list, eye, detail); else data = new Float32Array(list);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, data, usage);
      },
      /** Some of the scenery has changed, or been rubbed out: send those cod alone. ranges: [from, to] in the list it was set with. */
      patch(list, ranges) {
        if (!ranges.length) return;
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        for (const [from, to] of ranges) for (let i = from; i < to;) { // cod that lie next to each other in the buffer too go together
          const at = this.order[i / FLOATS];
          let j = i + FLOATS;
          if (at < 0) { i = j; continue; }
          while (j < to && this.order[j / FLOATS] === at + (j - i) / FLOATS) j += FLOATS;
          gl.bufferSubData(gl.ARRAY_BUFFER, at * FLOATS * 4, new Float32Array(list.slice(i, j)));
          i = j;
        }
      },
      /** inked: is this the pass that draws the outlines? They can't be seen from far off. */
      draw(vp, eye, inked) {
        if (!this.n) return;
        if (this.runs) { this.runs.forEach(([from, n], k) => { if (n && !(inked && k === 2)) show(k, from, n); }); return; }
        if (!this.parts) return void show(0, 0, this.n);
        let from = -1, n = 0, k = 0; // patches next to each other go in one go
        const flush = () => { if (n) show(k, from, n); n = 0; };
        for (const p of this.parts) {
          if (!inView(vp, p)) { flush(); continue; }
          const off = eye ? Math.hypot(p.x - eye[0], p.y - eye[1], p.z - eye[2]) - p.r : 0, big = p.big; // the bigger the cod, the further off you see what it's like
          if (inked && off > 42 * detail * big) { flush(); continue; }
          const like = off > 26 * detail * big ? 2 : off > 4 ? 1 : 0;
          if (like !== k) { flush(); k = like; }
          if (!n) from = p.from;
          n += p.n;
        }
        flush();
      },
    };
  };

  return {
    get detail() { return detail; }, set detail(v) { detail = v; },
    fine: (moving) => batch(meshes[0], meshes[1], meshes[3], moving ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW),
    rough: (eyes = true, moving = false) => batch(meshes[eyes ? 1 : 2], meshes[eyes ? 1 : 2], meshes[eyes ? 3 : 4], moving ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW),
    /** Walls laid from thousands of small ones: only the nearest have eyes. */
    bricks: () => batch(meshes[1], meshes[2], meshes[4], gl.STATIC_DRAW),
    /** Window panes: many flat ones, broken one at a time. */
    panes: () => batch(meshes[4], meshes[4], meshes[4], gl.STATIC_DRAW),
    /** Sand: many flat cod that are never looked at closely. */
    bed: () => batch(meshes[4], meshes[4], meshes[4], gl.DYNAMIC_DRAW),
    /** sea: [light, half the angle across, width over height, how near the sand is], under the real sea. */
    begin(w, h, tilt, span, club, sea = null, murky = false) {
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
      gl.disable(gl.DEPTH_TEST);
      if (murky) { gl.clearColor(...MURK, 1); gl.enable(gl.DEPTH_TEST); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); return; }
      gl.useProgram(sky.p);
      gl.uniform2f(sky.u.res, w, h);
      gl.uniform1f(sky.u.tilt, tilt);
      gl.uniform1f(sky.u.span, span);
      gl.uniform1f(sky.u.grit, grit && snow ? 2 : grit);
      gl.uniform4f(sky.u.sea, ...(sea ?? [0, 0, 0, 0]));
      gl.uniform2f(sky.u.night, club ? (club[0] > 2.5 ? 2 : club[0] > 2.4 ? 4 : club[0] > 2.1 ? 3 : 1) : 0, club?.[1] ?? 0);
      gl.bindVertexArray(empty);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
    },
    /** Send these rows of the table in harm.js. */
    harmed(data, rows) {
      if (!rows.length) return;
      gl.activeTexture(gl.TEXTURE1);
      for (const r of rows) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, r, EACH, 1, gl.RGBA, gl.FLOAT, data.subarray(r * EACH * 4, (r + 1) * EACH * 4));
      gl.activeTexture(gl.TEXTURE0);
    },
    /** Hard Cod's colours, or the usual ones. */
    set gritty(on) { grit = on ? 1 : 0; },
    /** How much bigger than usual everybody's eyes are: 0, as they are. */
    set goggling(k) { goggle = k; },
    set snowy(on) { snow = on; },
    /** inked cod get an outline, plain ones don't. onTop draws over what is there. You can see through glass. */
    draw(vp, eye, time, { inked = [], plain = [], glass = [], onTop = false, fog = 1, ink = 0.0032, club = null, hot = null, beams = null, sea = null }) { // sea: { look, light, sight, half, aspect }
      if (onTop) gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(cod.p);
      gl.uniformMatrix4fv(cod.u.vp, false, vp);
      gl.uniform3fv(cod.u.eye, eye);
      gl.uniform1i(cod.u.sheet, 0); gl.uniform1i(cod.u.harm, 1); gl.uniform3fv(cod.u['inks[0]'], dyes);
      gl.uniform3f(cod.u.haze, ...(fog > 1.5 ? MURK : club?.[0] > 2.4 && club[0] < 2.5 ? [0.1, 0.1, 0.1] : club?.[0] > 2.1 && club[0] < 2.5 ? (club[1] ? [0.005, 0.008, 0.018] : [0.07, 0.12, 0.25]) : club ? [0.16, 0.09, 0.28] : grit ? (snow ? [0.74, 0.76, 0.79] : [0.56, 0.59, 0.60]) : snow ? [0.86, 0.91, 0.95] : [0.62, 0.86, 0.92]));
      gl.uniform1f(cod.u.grit, grit && snow ? 2 : grit);
      gl.uniform4f(cod.u.sea, sea?.light ?? 0, sea?.sight ?? 1, ...(sea?.at ?? [0, 0]));
      gl.uniform2f(cod.u.wide, sea?.half ?? 0, sea?.aspect ?? 0);
      if (sea) gl.uniformMatrix4fv(cod.u.look, false, sea.look);
      if (grit) ink *= 0.3; // hardly any outline
      gl.uniform4f(cod.u.club, ...(club ?? [0, 0, 0, 0]));
      if (hot) gl.uniform4fv(cod.u['hot[0]'], hot);
      gl.uniform4fv(cod.u['beam[0]'], beams ?? NO_BEAMS);
      gl.uniform1f(cod.u.goggle, onTop ? goggle * 0.3 : goggle); // not so that our own gun hides what we aim at
      gl.uniform1f(cod.u.time, time);
      gl.uniform1f(cod.u.fog, fog);
      gl.uniform1f(cod.u.aspect, canvas.width / canvas.height);
      gl.uniform1f(cod.u.line, 0);
      gl.uniform1f(cod.u.solid, 1);
      for (const b of [...plain, ...inked]) b.draw(vp, onTop ? null : eye);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.FRONT);
      gl.uniform1f(cod.u.line, ink);
      for (const b of inked) b.draw(vp, onTop ? null : eye, true);
      gl.disable(gl.CULL_FACE);
      if (!glass.some((b) => b.n)) return;
      gl.uniform1f(cod.u.line, 0); // first where its nearest side is, then that side alone, so that nothing shows through twice
      gl.colorMask(false, false, false, false);
      for (const b of glass) b.draw(vp);
      gl.colorMask(true, true, true, true);
      gl.uniform1f(cod.u.solid, 0.5);
      gl.depthFunc(gl.LEQUAL);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
      for (const b of glass) { gl.uniform1f(cod.u.solid, b.solid ?? 0.5); b.draw(vp); } // solid: how much of it there is to see
      gl.disable(gl.BLEND);
      gl.depthFunc(gl.LESS);
    },
  };
}

const PATCH = 7; // metres
/** Sort a list of cod into square patches. Returns the numbers, in order, where each patch is: { from, n, x, y, z, r }, and where each cod went. least: small cod are drawn in full
 *  as far off as cod of 1.8 m times this. */
export function patches(list, least = 0.8) {
  const by = new Map();
  for (let i = 0; i < list.length; i += FLOATS) {
    const wide = Math.max(Math.hypot(list[i], list[i + 1], list[i + 2]) * 0.2, Math.hypot(list[i + 4], list[i + 5], list[i + 6]) * 0.25, Math.hypot(list[i + 8], list[i + 9], list[i + 10]) * 0.55);
    if (!wide) continue; // rubbed out
    const x = list[i + 12], y = list[i + 13], z = list[i + 14], key = `${Math.floor(x / PATCH)},${Math.floor(z / PATCH)}`;
    let p = by.get(key);
    if (!p) by.set(key, (p = { at: [], lo: [x, y, z], hi: [x, y, z] }));
    p.at.push(i);
    [x, y, z].forEach((v, k) => { p.lo[k] = Math.min(p.lo[k], v - wide); p.hi[k] = Math.max(p.hi[k], v + wide); });
  }
  const size = (i) => Math.hypot(list[i + 8], list[i + 9], list[i + 10]);
  const parts = [], total = [...by.values()].reduce((n, p) => n + p.at.length, 0), data = new Float32Array(total * FLOATS), order = new Int32Array(list.length / FLOATS).fill(-1);
  let from = 0;
  for (const { at, lo, hi } of by.values()) {
    parts.push({ from, n: at.length, x: (lo[0] + hi[0]) / 2, y: (lo[1] + hi[1]) / 2, z: (lo[2] + hi[2]) / 2, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, big: Math.max(least, Math.min(4, at.reduce((v, i) => v + size(i), 0) / at.length / 1.8)) });
    for (const i of at) { for (let k = 0; k < FLOATS; k++) data[from * FLOATS + k] = list[i + k]; order[i / FLOATS] = from++; }
  }
  return [data, parts, order];
}
/** Sort a list of cod by how much of each can be made out from eye: in full, roughly, or hardly. The numbers, and [from, n] of each. */
function ranked(list, eye, detail) {
  const n = list.length / FLOATS, like = new Uint8Array(n), runs = [[0, 0], [0, 0], [0, 0]];
  for (let q = 0, i = 0; q < n; q++, i += FLOATS) {
    const off = Math.hypot(list[i + 12] - eye[0], list[i + 13] - eye[1], list[i + 14] - eye[2]) / (detail * Math.max(0.35, Math.min(3, Math.hypot(list[i + 8], list[i + 9], list[i + 10]) / 1.6)));
    like[q] = off > 34 ? 2 : off > 11 ? 1 : 0;
    runs[like[q]][1]++;
  }
  runs[1][0] = runs[0][1];
  runs[2][0] = runs[1][0] + runs[1][1];
  const data = new Float32Array(list.length), next = runs.map(([from]) => from);
  for (let q = 0; q < n; q++) { const to = next[like[q]]++ * FLOATS, i = q * FLOATS; for (let k = 0; k < FLOATS; k++) data[to + k] = list[i + k]; }
  return [data, runs];
}
/** Could any of a ball be on the screen? */
export function inView(m, { x, y, z, r }) {
  const w = m[3] * x + m[7] * y + m[11] * z + m[15];
  for (const a of [0, 1]) for (const s of [1, -1]) {
    const A = m[3] + s * m[a], B = m[7] + s * m[4 + a], C = m[11] + s * m[8 + a];
    if (s * (m[a] * x + m[4 + a] * y + m[8 + a] * z + m[12 + a]) + w < -r * Math.hypot(A, B, C)) return false;
  }
  return w > -r;
}
const BARE = [0, 0, 0, 1];
/** Append one cod to a list. skin: from packSkin, for a cod with one of its own. row: its wounds, in harm.js. rot is [yaw, pitch, roll]; size is [width, height, length]
 *  in metres. A cod with yaw 0 faces -z, like a player. */
export function put(list, [x, y, z], [yaw, pitch, roll], [w, h, l], [r, g, b], { wiggle = 0, phase = 0, speed = 8, flash = 0, wounds = 0, plain = 0, cut = 0, mid = 0, skin = null, blind = 0, row = 0 } = {}) {
  const sx = w / 0.236, sy = h / 0.316;
  const cy = Math.cos(yaw), sY = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
  // yaw * pitch * roll
  const X = [cy * cr + sY * sp * sr, cp * sr, -sY * cr + cy * sp * sr];
  const Y = [-cy * sr + sY * sp * cr, cp * cr, sY * sr + cy * sp * cr];
  const Z = [sY * cp, -sp, cy * cp];
  if (mid) { x -= Z[0] * l * mid; y -= Z[1] * l * mid; z -= Z[2] * l * mid; } // turn about the middle of a part
  const [a, c, d, e] = skin ?? BARE;
  list.push(X[0] * sx, X[1] * sx, X[2] * sx, a, Y[0] * sy, Y[1] * sy, Y[2] * sy, c, Z[0] * l, Z[1] * l, Z[2] * l, d, x, y, z, e, r, g, b, wiggle + row * 8, phase, flash || -wounds, (speed % 1000) + blind * 1000 + (skin?.ink ?? 0) * 4000, cut || plain);
}

/** What turns the world to face the way we look, without any perspective. */
export function lookFrom([x, y, z], yaw, pitch, roll = 0) {
  const cy = Math.cos(yaw), sY = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
  const X = [cy * cr + sY * sp * sr, cp * sr, -sY * cr + cy * sp * sr], Y = [-cy * sr + sY * sp * cr, cp * cr, sY * sr + cy * sp * cr], Z = [sY * cp, -sp, cy * cp], t = (v) => -(v[0] * x + v[1] * y + v[2] * z);
  return new Float32Array([X[0], Y[0], Z[0], 0, X[1], Y[1], Z[1], 0, X[2], Y[2], Z[2], 0, t(X), t(Y), t(Z), 1]);
}
export function viewProjection([x, y, z], yaw, pitch, roll, fovY, aspect, near, far) {
  const f = 1 / Math.tan(fovY / 2);
  const cy = Math.cos(yaw), sY = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
  const X = [cy * cr + sY * sp * sr, cp * sr, -sY * cr + cy * sp * sr];
  const Y = [-cy * sr + sY * sp * cr, cp * cr, sY * sr + cy * sp * cr];
  const Z = [sY * cp, -sp, cy * cp];
  const t = (v) => -(v[0] * x + v[1] * y + v[2] * z);
  const a = f / aspect, c = (far + near) / (near - far), d = (2 * far * near) / (near - far);
  return new Float32Array([
    X[0] * a, Y[0] * f, Z[0] * c, -Z[0], X[1] * a, Y[1] * f, Z[1] * c, -Z[1],
    X[2] * a, Y[2] * f, Z[2] * c, -Z[2], t(X) * a, t(Y) * f, t(Z) * c + d, -t(Z),
  ]);
}
