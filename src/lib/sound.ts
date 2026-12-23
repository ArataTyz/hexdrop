let ctx: AudioContext | null = null;

function ac(): AudioContext | null {
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function blip(freq: number, dur: number, vol: number, type: OscillatorType = 'square', at = 0) {
  const a = ac();
  if (!a) return;
  const t = a.currentTime + at;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sound = {
  /** вызвать из обработчика клика, чтобы браузер разрешил звук */
  unlock: () => void ac(),
  tick: () => blip(1700, 0.03, 0.04),
  win: () => [523, 659, 784, 1047].forEach((f, i) => blip(f, 0.18, 0.06, 'triangle', i * 0.09)),
  lose: () => [330, 247].forEach((f, i) => blip(f, 0.25, 0.06, 'sawtooth', i * 0.15)),
};
