/** Every sound is made here from tones and hiss. There are no sound files. */
export function makeSound() {
  let ac, out, hissing, muted = false;
  const ready = () => ac && !muted;
  function wake() {
    if (ac) { ac.resume(); return; }
    try { ac = new AudioContext(); out = ac.createGain(); out.gain.value = 0.8; const calm = ac.createDynamicsCompressor(); calm.threshold.value = -14; calm.ratio.value = 6; out.connect(calm).connect(ac.destination); } catch { ac = null; }
  }
  function shape(node, at, len, vol) {
    const gain = ac.createGain(), t = ac.currentTime + at;
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + len);
    node.connect(gain).connect(out);
    return t;
  }
  function tone(freq, at, len, { type = 'square', vol = 0.1, to } = {}) {
    if (!ready()) return;
    const o = ac.createOscillator(); o.type = type;
    const t = shape(o, at, len, vol);
    o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    o.start(t); o.stop(t + len + 0.02);
  }
  function hiss(at, len, freq, vol, q = 1) {
    if (!ready()) return;
    if (!hissing) { hissing = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = hissing.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter();
    s.buffer = hissing; s.loop = true; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; s.connect(f);
    const t = shape(f, at, len, vol);
    s.start(t, Math.random() * 0.5); s.stop(t + len + 0.02);
  }
  const run = (notes, gap, len, more) => notes.forEach((f, i) => tone(f, i * gap, len, more));

  const signs = {
    bell() { for (const at of [0, 0.32]) for (const [f, v] of [[1180, 0.2], [1830, 0.11], [2790, 0.06]]) tone(f, at, 0.9, { type: 'sine', vol: v }); },
    lamp() { run([330, 415, 523, 659, 831], 0.06, 0.16, { type: 'triangle', vol: 0.3 }); tone(120, 0, 0.7, { type: 'sawtooth', vol: 0.09 }); },
    phone() { for (const at of [0, 0.5]) for (let i = 0; i < 8; i++) tone(i % 2 ? 980 : 760, at + i * 0.045, 0.045, { vol: 0.26 }); },
    clock() { for (const at of [0, 0.5]) { tone(784, at, 0.17, { type: 'triangle', vol: 0.38 }); tone(622, at + 0.2, 0.24, { type: 'triangle', vol: 0.38 }); } },
    printer() { for (let i = 0; i < 9; i++) hiss(i * 0.09, 0.06, i % 3 ? 900 : 420, 1.5, 2); tone(140, 0.8, 0.25, { type: 'sawtooth', vol: 0.22, to: 90 }); },
    radio() { [523, 659, 587, 784, 659, 523].forEach((f, i) => tone(f, i * 0.13, 0.12, { type: 'square', vol: 0.2 })); },
  };
  const effects = {
    step: () => hiss(0, 0.04, 900, 0.12),
    swap() { hiss(0, 0.05, 420, 0.22); tone(640, 0.02, 0.06, { vol: 0.05 }); tone(520, 0.09, 0.07, { vol: 0.05 }); },
    munch() { for (let i = 0; i < 3; i++) hiss(i * 0.055, 0.045, 1900 + i * 500, 0.9, 1.5); },
    ate: () => run([523, 659, 784], 0.07, 0.14, { vol: 0.12 }),
    heard: () => tone(300, 0.05, 0.16, { vol: 0.05, to: 520 }),
    slip() { tone(740, 0, 0.12, { type: 'sawtooth', vol: 0.2 }); tone(988, 0.12, 0.3, { type: 'sawtooth', vol: 0.2 }); },
    relax: () => run([520, 390], 0.13, 0.2, { type: 'triangle', vol: 0.14 }),
    learned: () => run([659, 880, 1319], 0.08, 0.22, { type: 'triangle', vol: 0.2 }),
    rumble() { for (let i = 0; i < 5; i++) tone(70 + Math.random() * 30, i * 0.13, 0.15, { type: 'sawtooth', vol: 0.24, to: 48 }); },
    spin: () => tone(330, 0, 0.25, { type: 'triangle', vol: 0.16, to: 990 }),
    open: () => run([392, 523, 659, 784], 0.09, 0.2, { type: 'triangle', vol: 0.14 }),
    won: () => run([523, 659, 784, 1047, 784, 1047], 0.11, 0.2, { vol: 0.09 }),
    caught() { for (let i = 0; i < 6; i++) tone(i % 2 ? 620 : 830, i * 0.17, 0.16, { type: 'sawtooth', vol: 0.15 }); tone(200, 1.1, 0.7, { type: 'sawtooth', vol: 0.2, to: 45 }); },
  };
  const BASS = [55, 55, 65.4, 55, 73.4, 55, 65.4, 49], TOP = [0, 440, 0, 523, 0, 587, 523, 0];
  /** The crowd's feet, and a small tune over them. Goes quiet while a sign is on so the sign is heard. */
  function beat(S) {
    const n = S.tick, half = S.beat / 2, reacting = S.sign?.beat >= 1;
    if (reacting && S.sign.react === 'freeze') { hiss(0, 0.03, 5200, 0.05); return; }
    hiss(0, 0.05, n % 2 ? 2600 : 1500, 0.16, 0.8);
    hiss(half, 0.03, 6000, 0.05);
    if (S.stare > 0) { tone(62, 0, 0.13, { type: 'sine', vol: 0.42, to: 40 }); tone(62, 0.17, 0.12, { type: 'sine', vol: 0.3, to: 40 }); return; }
    tone(n % 2 ? 90 : 120, 0, 0.12, { type: 'sine', vol: 0.32, to: 44 });
    if (S.sign) return;
    tone(BASS[n % 8] * 2, 0, S.beat * 0.55, { type: 'triangle', vol: 0.2 });
    if (TOP[n % 8] && (S.shift.day ?? 3) > 0) tone(TOP[n % 8], half, 0.09, { vol: 0.03 });
  }
  return { wake, beat, play: name => effects[name]?.(), sign: name => signs[name](), quiet: on => { muted = on; } };
}
