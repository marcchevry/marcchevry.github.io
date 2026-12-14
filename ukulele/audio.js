// Synthesize a plucked string with four decaying harmonics.
function playAudio(notes = shape) {
  ctx ??= new AudioContext();
  ctx.resume();
  notes.forEach((f, i) => {
    if (f === null) return;
    let t = ctx.currentTime + (chord ? (3 - i) * 0.055 : 0);
    [1, 0.34, 0.15, 0.07].forEach((a, h) => {
      let o = ctx.createOscillator(),
        g = ctx.createGain();
      o.frequency.value = 440 * 2 ** ((tuning[i] + f - 69) / 12) * (h + 1);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.14 * a, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.00001, t + 1.6 / (1 + h * 0.5));
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 1.7);
    });
  });
}
