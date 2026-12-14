import json, math
from pathlib import Path
rows=json.loads(Path('work/sample-analysis.json').read_text())
profiles=[]
for row in rows:
 # Retain relative harmonic strengths and decay; normalize loudness at 80 ms.
 windows=row['windows']; base=math.sqrt(sum((2*v)**2/2 for v in windows[1]['harmonics'])); scale=.07/max(base,1e-8)
 profiles.append({'frequency':row['frequency'],'partials':[[round(max(2*w['harmonics'][h]*scale,.000001),6) for w in windows] for h in range(12)]})
header='''// Spectral envelopes measured locally from six Leolani ukulele recordings.
// These are synthesis parameters only: no recorded audio is embedded or loaded.
// The anchors cover C4-G5. Lower notes (including low G) extrapolate from C4.
const ukuleleEnvelopeTimes = [0.015, 0.08, 0.25, 0.6, 1.2, 2.0];
const ukuleleProfiles = '''+json.dumps(profiles,separators=(',',':'))+''';

// Interpolate harmonic envelopes across pitch, then synthesize each partial.
// This preserves the uneven overtones and two-stage decay of the recordings.
function pluckedString(frequency, stringIndex) {
  const sampleRate = ctx.sampleRate;
  const duration = 3.2;
  const buffer = ctx.createBuffer(1, Math.ceil(sampleRate * duration), sampleRate);
  const samples = buffer.getChannelData(0);
  let upper = ukuleleProfiles.findIndex(p => p.frequency >= frequency);
  if (upper < 0) upper = ukuleleProfiles.length - 1;
  const lower = Math.max(0, upper - 1);
  const a = ukuleleProfiles[lower], b = ukuleleProfiles[upper];
  const blend = lower === upper ? 0 : Math.max(0, Math.min(1,
    Math.log(frequency / a.frequency) / Math.log(b.frequency / a.frequency)));
  const stretch = frequency < a.frequency ? Math.min(1.3, (a.frequency / frequency) ** 0.3) : 1;
  const variation = 0.97 + Math.random() * 0.06;
  for (let h = 0; h < 12; h++) {
    const partialFrequency = frequency * (h + 1);
    if (partialFrequency >= sampleRate * 0.45) break;
    const levels = a.partials[h].map((v, j) =>
      Math.exp(Math.log(v) * (1 - blend) + Math.log(b.partials[h][j]) * blend));
    const times = ukuleleEnvelopeTimes.map(t => t * stretch);
    // Recurrence avoids a trigonometric call for every audio sample.
    const step = 2 * Math.PI * partialFrequency / sampleRate;
    const cosine = Math.cos(step), sine = Math.sin(step);
    const phase = Math.random() * 2 * Math.PI;
    let x = Math.cos(phase), y = Math.sin(phase);
    let level = levels[0] * variation, segment = 0;
    let next = Math.round(times[1] * sampleRate);
    let multiplier = Math.exp(Math.log(levels[1] / levels[0]) /
      ((times[1] - times[0]) * sampleRate));
    for (let n = 0; n < samples.length; n++) {
      if (n >= next && segment < levels.length - 2) {
        segment++;
        level = levels[segment] * variation;
        next = Math.round(times[segment + 1] * sampleRate);
        multiplier = Math.exp(Math.log(levels[segment + 1] / levels[segment]) /
          ((times[segment + 1] - times[segment]) * sampleRate));
      } else if (n >= next && segment === levels.length - 2) {
        segment++;
        // Fade the measured tail instead of looping or abruptly cutting it.
        multiplier = Math.exp(-1 / (0.25 * stretch * sampleRate));
        level = levels[segment] * variation;
      }
      const attack = Math.min(1, n / (sampleRate * 0.003));
      samples[n] += y * level * attack;
      if (n >= times[0] * sampleRate) level *= multiplier;
      const nx = x * cosine - y * sine;
      y = y * cosine + x * sine;
      x = nx;
    }
  }
  // Brief, quiet pick/finger contact, rather than a sustained noise excitation.
  let previousNoise = 0;
  for (let n = 0; n < samples.length; n++) {
    const t = n / sampleRate;
    if (t < 0.035) {
      const noise = Math.random() * 2 - 1;
      samples[n] += (noise - previousNoise) * 0.012 * Math.exp(-t / 0.005) * Math.min(1, t / 0.001);
      previousNoise = noise;
    }
    const release = Math.min(1, (samples.length - n - 1) / (sampleRate * 0.04));
    samples[n] *= release;
  }
  return buffer;
}

'''
p=Path('ukulele/audio.js');s=p.read_text();tail=s[s.index('function playAudio'):];tail=tail.replace('// Gentle body coloration shared by the strings in this pluck.','// The measured spectra already include body coloration; remove only low rumble.')
tail=tail.replace('body.type = "peaking";', 'body.type = "highpass";').replace('body.frequency.value = 620;', 'body.frequency.value = 65;').replace('body.Q.value = 0.8;', 'body.Q.value = 0.5;').replace('  body.gain.value = 3;\n','').replace('output.gain.value = 0.38;', 'output.gain.value = 0.85;')
p.write_text(header+tail)
