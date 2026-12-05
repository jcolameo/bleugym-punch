// Synthetischer Punch-Sound über WebAudio (aus prototype-ar index.html:213–229), ohne Asset.
// createAudio() MUSS im Klick-Handler aufgerufen werden (iOS).

export function createAudio() {
  let ctx = null;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
  } catch (_) {
    ctx = null;
  }

  function noise(len, shape) {
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * shape(i / len);
    return buf;
  }

  return {
    thump(power) {
      if (!ctx) return;
      const t = ctx.currentTime, k = power / 999;
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.frequency.setValueAtTime(140 + 60 * k, t);
      o.frequency.exponentialRampToValueAtTime(45, t + 0.18);
      og.gain.setValueAtTime(0.4 + 0.6 * k, t);
      og.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      o.connect(og).connect(ctx.destination);
      o.start(t); o.stop(t + 0.3);

      const n = ctx.createBufferSource(), ng = ctx.createGain(), f = ctx.createBiquadFilter();
      n.buffer = noise(Math.floor(ctx.sampleRate * 0.08), x => Math.pow(1 - x, 3));
      f.type = 'lowpass'; f.frequency.value = 900;
      ng.gain.value = 0.3 + 0.5 * k;
      n.connect(f).connect(ng).connect(ctx.destination);
      n.start(t);
    },
    whoosh() {
      if (!ctx) return;
      const n = ctx.createBufferSource(), f = ctx.createBiquadFilter();
      n.buffer = noise(Math.floor(ctx.sampleRate * 0.15), x => Math.sin(Math.PI * x) * 0.25);
      f.type = 'bandpass'; f.frequency.value = 1200;
      n.connect(f).connect(ctx.destination);
      n.start(ctx.currentTime);
    },
    resume() { ctx?.resume?.(); },
  };
}
