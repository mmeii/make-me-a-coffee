// Café sounds, made in code with Web Audio, so there are no files to load.
function tone(ctx, out, { at, freq, length, volume }) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(volume, at + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(out);
  osc.start(at);
  osc.stop(at + length);
}

// Filtered noise that rises in pitch, like a cup filling up.
function pouring(ctx, out, at, length) {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  const noise = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  noise.buffer = buffer;
  filter.type = 'bandpass';
  filter.Q.value = 2.5;
  filter.frequency.setValueAtTime(450, at);
  filter.frequency.exponentialRampToValueAtTime(1400, at + length);
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(0.16, at + 0.12);
  gain.gain.setValueAtTime(0.16, at + length - 0.15);
  gain.gain.linearRampToValueAtTime(0, at + length);
  noise.connect(filter).connect(gain).connect(out);
  noise.start(at);
}

// Plays one whole drink: the pour, any ice or scoop, then a ding when it is ready.
export function playDrink(ctx, { poured, total, ice, scoop }) {
  const out = ctx.destination;
  const start = ctx.currentTime + 0.02;
  if (poured) pouring(ctx, out, start, poured);
  if (ice !== null) {
    [2350, 2900, 2600].forEach((freq, i) => tone(ctx, out, { at: start + ice + 0.2 + i * 0.14, freq, length: 0.18, volume: 0.09 }));
  }
  if (scoop !== null) tone(ctx, out, { at: start + scoop + 0.25, freq: 180, length: 0.2, volume: 0.2 });
  [1046.5, 1568].forEach((freq, i) => tone(ctx, out, { at: start + total + i * 0.09, freq, length: 0.9, volume: 0.1 }));
}
