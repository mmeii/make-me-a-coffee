// Café sounds, made in code with Web Audio, so there are no files to load.
// Kept low and soft: a gentle trickle, a few bubbles and a warm chime.
function tone(ctx, out, { at, freq, to = freq, length, volume, attack = 0.02 }) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.setValueAtTime(freq, at);
  osc.frequency.exponentialRampToValueAtTime(to, at + length);
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(volume, at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(out);
  osc.start(at);
  osc.stop(at + length);
}

// Brown noise has far less hiss than white noise, so it sounds like liquid rather than a spray.
function brownNoise(ctx, length) {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    data[i] = last * 3.5;
  }
  return buffer;
}

function pouring(ctx, out, at, length) {
  const noise = ctx.createBufferSource();
  const low = ctx.createBiquadFilter();
  const high = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  noise.buffer = brownNoise(ctx, length);
  low.type = 'lowpass';
  low.frequency.setValueAtTime(600, at);
  low.frequency.linearRampToValueAtTime(950, at + length);
  high.type = 'highpass';
  high.frequency.value = 180;
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(0.1, at + 0.5);
  gain.gain.setValueAtTime(0.1, at + length - 0.7);
  gain.gain.linearRampToValueAtTime(0, at + length);
  noise.connect(low).connect(high).connect(gain).connect(out);
  noise.start(at);

  // Little bubbles, rising in pitch as the cup fills.
  for (let t = 0.2; t < length - 0.3; t += 0.07 + Math.random() * 0.11) {
    const freq = 260 + (t / length) * 260 + Math.random() * 120;
    tone(ctx, out, { at: at + t, freq, to: freq * 1.5, length: 0.09, volume: 0.02 + Math.random() * 0.02, attack: 0.015 });
  }
}

// Plays one whole drink: the pour, any ice or scoop, then a chime when it is ready.
export function playDrink(ctx, { poured, total, ice, scoop }) {
  const out = ctx.destination;
  const start = ctx.currentTime + 0.02;
  if (poured) pouring(ctx, out, start, poured);
  if (ice !== null) {
    [1320, 1560, 1420].forEach((freq, i) => tone(ctx, out, { at: start + ice + 0.3 + i * 0.22, freq, length: 0.3, volume: 0.035 }));
  }
  if (scoop !== null) tone(ctx, out, { at: start + scoop + 0.4, freq: 160, to: 110, length: 0.3, volume: 0.1 });
  [523.25, 659.25, 783.99].forEach((freq, i) => tone(ctx, out, { at: start + total + i * 0.16, freq, length: 1.8, volume: 0.045, attack: 0.04 }));
}
