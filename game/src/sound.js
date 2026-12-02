// Sunpatch Garden — every sound is synthesized with WebAudio: short
// oscillator notes and filtered noise, no audio files at all.
let ctx = null;
let master = null;

/** Create the audio context on first use (browsers need a user gesture). */
export function ensureAudio(state) {
  if (ctx) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = state && state.muted ? 0 : 0.25;
    master.connect(ctx.destination);
  } catch {
    ctx = null;
  }
}

export function setMuted(muted) {
  if (master) master.gain.value = muted ? 0 : 0.25;
}

function tone(freq, start, dur, type, vol) {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, ctx.currentTime + start);
  gain.gain.linearRampToValueAtTime(vol || 0.5, ctx.currentTime + start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + dur + 0.05);
}

function noiseBurst(start, dur, vol, freq) {
  if (!ctx || !master) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq || 1800;
  const gain = ctx.createGain();
  gain.gain.value = vol || 0.3;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(ctx.currentTime + start);
}

/** One named sound effect. Unknown names stay silent. */
export function playSound(name) {
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  switch (name) {
    case 'click':
      tone(660, 0, 0.07, 'triangle', 0.3);
      break;
    case 'plant':
      tone(220, 0, 0.12, 'sine', 0.5);
      tone(330, 0.06, 0.12, 'sine', 0.4);
      break;
    case 'water':
      noiseBurst(0, 0.35, 0.35, 2400);
      tone(520, 0, 0.2, 'sine', 0.15);
      tone(420, 0.12, 0.2, 'sine', 0.15);
      break;
    case 'harvest':
      tone(523, 0, 0.12, 'triangle', 0.45);
      tone(659, 0.09, 0.12, 'triangle', 0.45);
      tone(784, 0.18, 0.2, 'triangle', 0.45);
      break;
    case 'coin':
      tone(988, 0, 0.1, 'square', 0.2);
      tone(1319, 0.08, 0.18, 'square', 0.2);
      break;
    case 'error':
      tone(140, 0, 0.18, 'sawtooth', 0.25);
      break;
    case 'day':
      tone(392, 0, 0.15, 'triangle', 0.4);
      tone(523, 0.12, 0.25, 'triangle', 0.4);
      break;
    case 'pest':
      tone(300, 0, 0.08, 'square', 0.25);
      tone(200, 0.08, 0.12, 'square', 0.25);
      break;
    case 'goal':
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.3, 'triangle', 0.45));
      break;
    default:
      break;
  }
}
