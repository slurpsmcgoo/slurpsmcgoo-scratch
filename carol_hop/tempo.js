// Converts between beats and seconds when the tempo climbs steadily from
// `from` to `to` beats per minute over `beats`. Before beat 0 it holds `from`.
export function makeTempo(from, to = from, beats = 1) {
  const k = (to - from) / beats; // extra bpm per beat
  const flat = Math.abs(k) < 1e-9;
  return {
    bpmAt: (b) => from + k * Math.max(0, Math.min(beats, b)),
    timeAt: (b) => (b <= 0 || flat ? (60 * b) / from : (60 / k) * Math.log(1 + (k * b) / from)),
    beatAt: (t) => (t <= 0 || flat ? (t * from) / 60 : (from / k) * (Math.exp((k * t) / 60) - 1)),
  };
}
