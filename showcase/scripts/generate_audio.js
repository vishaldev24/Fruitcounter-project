// Deterministic soft marimba + warm ending pad synthesizer (16-bit PCM WAV, 44.1kHz stereo)
const fs = require("fs");

const OUT_WAV = "C:\\Users\\visha\\.gemini\\antigravity\\scratch\\fruit-counter-video\\render\\showreel_audio.wav";
const SR = 44100;
const DURATION = 62.3; // 56.3s HTML showreel + 3.0s shot_b + 3.0s shot_a
const N = Math.ceil(SR * DURATION);
const L = new Float32Array(N);
const R = new Float32Array(N);

// Exact beat transition timestamps in the FINAL composed 62.3s timeline
// (shot_b 3.0s spliced at 10.6s, shot_a 3.0s spliced at 29.8s)
const CUES = [
  { t: 0.0,  f: 261.63, gain: 0.14, dur: 0.9 },  // s1
  { t: 2.2,  f: 293.66, gain: 0.11, dur: 0.5 },  // s2
  { t: 4.2,  f: 329.63, gain: 0.13, dur: 0.6 },  // s3 wordmark
  { t: 5.8,  f: 392.00, gain: 0.11, dur: 0.5 },  // s4 hatched
  { t: 7.8,  f: 440.00, gain: 0.13, dur: 0.6 },  // s5 deck
  { t: 10.6, f: 523.25, gain: 0.15, dur: 1.4, chord: [261.63, 329.63, 392.00, 523.25] }, // LIVE 3D shot_b!
  { t: 13.6, f: 329.63, gain: 0.11, dur: 0.5 },  // s6 pill
  { t: 15.6, f: 392.00, gain: 0.11, dur: 0.5 },  // s7 radius
  { t: 18.0, f: 440.00, gain: 0.12, dur: 0.5 },  // s8 nutrition
  { t: 20.6, f: 523.25, gain: 0.12, dur: 0.5 },  // s9 toast
  { t: 22.6, f: 293.66, gain: 0.11, dur: 0.5 },  // s10 icons
  { t: 25.8, f: 392.00, gain: 0.13, dur: 0.7 },  // s11 studio photos
  { t: 29.8, f: 523.25, gain: 0.15, dur: 1.5, chord: [293.66, 369.99, 440.00, 587.33] }, // LIVE 3D shot_a!
  { t: 32.8, f: 329.63, gain: 0.11, dur: 0.5 },  // s12 fidelity
  { t: 36.2, f: 392.00, gain: 0.11, dur: 0.5 },  // s13 23 components
  { t: 38.8, f: 440.00, gain: 0.12, dur: 0.6 },  // s14 color ramp
  { t: 42.2, f: 329.63, gain: 0.11, dur: 0.5 },  // s15 cart
  { t: 44.6, f: 392.00, gain: 0.12, dur: 0.6 },  // s16 glass wcag
  { t: 49.2, f: 440.00, gain: 0.12, dur: 0.6 },  // s17 checkout
  { t: 51.6, f: 523.25, gain: 0.14, dur: 0.9 },  // s18 bento wall
  { t: 56.6, f: 392.00, gain: 0.12, dur: 0.7 },  // s19 3d tiles
  { t: 59.0, f: 261.63, gain: 0.18, dur: 3.1, chord: [261.63, 329.63, 392.00, 493.88, 587.33] } // s20 Cmaj9 end card
];

function addTone(t0, freq, dur, gain, pan = 0, soft = false) {
  const start = Math.floor(t0 * SR);
  const len = Math.floor(dur * SR);
  const gL = gain * Math.cos((pan + 1) * Math.PI / 4);
  const gR = gain * Math.sin((pan + 1) * Math.PI / 4);
  const atk = Math.floor((soft ? 0.08 : 0.012) * SR);
  for (let i = 0; i < len && start + i < N; i++) {
    const u = i / SR;
    const env = i < atk
      ? i / atk
      : Math.exp(-u * (soft ? 1.15 : 4.2));
    // Warm fundamental + delicate 2nd harmonic (marimba/felt piano tone)
    const sig = Math.sin(2 * Math.PI * freq * u) * 0.85
              + Math.sin(4 * Math.PI * freq * u) * 0.12 * Math.exp(-u * 6.0)
              + Math.sin(6 * Math.PI * freq * u) * 0.03 * Math.exp(-u * 9.0);
    L[start + i] += sig * env * gL;
    R[start + i] += sig * env * gR;
  }
}

// Gentle warm organic pulse bed (very subtle minimalist rhythm)
const BPM = 104;
const beatSec = 60 / BPM;
for (let bt = 0; bt < DURATION - 3.2; bt += beatSec) {
  // Subtle warm muted woody tick on every bar downbeat
  const isDown = Math.round(bt / beatSec) % 4 === 0;
  if (isDown) {
    addTone(bt, 130.81, 0.22, 0.028, -0.1, true);
  }
  addTone(bt, isDown ? 523.25 : 392.0, 0.09, isDown ? 0.015 : 0.008, isDown ? 0.15 : -0.15, false);
}

// Subtle warm chord pad swells per major act
const PADS = [
  { t: 0.0,  d: 10.6, freqs: [130.81, 196.00, 261.63, 329.63] },
  { t: 10.6, d: 15.2, freqs: [146.83, 220.00, 261.63, 329.63] },
  { t: 25.8, d: 13.0, freqs: [164.81, 246.94, 329.63, 392.00] },
  { t: 38.8, d: 12.8, freqs: [174.61, 220.00, 261.63, 329.63] },
  { t: 51.6, d: 10.5, freqs: [130.81, 196.00, 246.94, 329.63] }
];
for (const p of PADS) {
  const s0 = Math.floor(p.t * SR);
  const len = Math.floor(p.d * SR);
  const fade = Math.floor(1.4 * SR);
  for (let i = 0; i < len && s0 + i < N; i++) {
    const u = i / SR;
    let env = 1;
    if (i < fade) env = i / fade;
    else if (i > len - fade) env = (len - i) / fade;
    let val = 0;
    for (let k = 0; k < p.freqs.length; k++) {
      val += Math.sin(2 * Math.PI * p.freqs[k] * u + k * 0.4) * 0.011;
    }
    L[s0 + i] += val * env;
    R[s0 + i] += val * env * 0.98;
  }
}

// Transition chimes
CUES.forEach((c, idx) => {
  if (c.chord) {
    c.chord.forEach((f, k) => {
      addTone(c.t + k * 0.045, f, c.dur, c.gain * 0.42, (k - 1.5) * 0.35, true);
    });
  } else {
    const pan = (idx % 2 === 0 ? -0.25 : 0.25);
    addTone(c.t, c.f, c.dur, c.gain * 0.55, pan, false);
  }
});

// Soft master fade-out on final 1.2s + gentle limiter
const fadeOut = Math.floor(1.2 * SR);
for (let i = 0; i < N; i++) {
  let g = 1.0;
  if (i > N - fadeOut) g = (N - i) / fadeOut;
  L[i] = Math.max(-0.92, Math.min(0.92, L[i] * g));
  R[i] = Math.max(-0.92, Math.min(0.92, R[i] * g));
}

// Write 16-bit PCM stereo WAV
const dataBytes = N * 4;
const buf = Buffer.alloc(44 + dataBytes);
buf.write("RIFF", 0);
buf.writeUInt32LE(36 + dataBytes, 4);
buf.write("WAVE", 8);
buf.write("fmt ", 12);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20);      // PCM
buf.writeUInt16LE(2, 22);      // stereo
buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28);
buf.writeUInt16LE(4, 32);
buf.writeUInt16LE(16, 34);
buf.write("data", 36);
buf.writeUInt32LE(dataBytes, 40);

for (let i = 0; i < N; i++) {
  buf.writeInt16LE(Math.round(L[i] * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(R[i] * 32767), 44 + i * 4 + 2);
}

fs.writeFileSync(OUT_WAV, buf);
console.log("Wrote audio:", OUT_WAV, `${(buf.length / 1024 / 1024).toFixed(2)} MB`, `${DURATION}s`);
