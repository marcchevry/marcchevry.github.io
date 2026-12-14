// Spectral envelopes measured locally from six Leolani ukulele recordings.
// These are synthesis parameters only: no recorded audio is embedded or loaded.
// The anchors cover C4-G5. Lower notes (including low G) extrapolate from C4.
const ukuleleEnvelopeTimes = [0.015, 0.08, 0.25, 0.6, 1.2, 2.0];
const ukuleleProfiles = [{"frequency":261.56,"partials":[[0.034996,0.029522,0.019876,0.009851,0.003351,0.000748],[0.022542,0.017824,0.004196,0.001476,0.000107,2.5e-05],[0.121571,0.091276,0.03795,0.00926,0.000435,0.000113],[0.009931,0.012298,0.013319,0.001365,0.000123,1.8e-05],[0.016711,0.003109,0.004095,0.000517,3.7e-05,4e-06],[0.008051,0.004188,0.000974,0.000148,2.3e-05,6e-06],[0.001529,0.001726,0.000437,7.2e-05,4e-06,4e-06],[0.000266,0.000582,0.000174,4.5e-05,6e-06,2e-06],[0.007779,0.009875,0.001927,7.8e-05,6e-06,2e-06],[0.000666,0.000123,6.6e-05,4.9e-05,1e-05,2e-06],[0.001427,0.000156,7.6e-05,2.3e-05,8e-06,1e-06],[0.000107,0.000236,0.0001,5.1e-05,8e-06,2e-06]]},{"frequency":331.35,"partials":[[0.196834,0.066185,0.007574,0.004222,0.002025,0.000903],[0.07599,0.045423,0.024447,0.00582,0.005212,0.001356],[0.030936,0.018314,0.011675,0.005547,0.0003,0.000179],[0.053176,0.048729,0.033091,0.009044,0.001691,0.000124],[0.012305,0.008608,0.00901,0.002749,0.000412,3.4e-05],[0.007894,0.004803,5.1e-05,0.000351,3.4e-05,5e-06],[0.010585,0.009333,0.003585,0.000562,1.7e-05,5e-06],[0.002984,0.001456,0.001853,9.7e-05,1.7e-05,2e-06],[0.033213,0.021443,0.003507,0.000395,1.9e-05,2e-06],[0.001388,0.000308,0.000138,3.6e-05,1e-05,1e-06],[0.000894,0.000184,0.000109,3.1e-05,5e-06,2e-06],[0.000584,0.000291,0.000124,3.1e-05,5e-06,2e-06]]},{"frequency":390.18,"partials":[[0.098286,0.041718,0.01111,0.015366,0.005384,0.001748],[0.095838,0.089314,0.065186,0.030443,0.008964,0.002174],[0.005138,0.000761,0.005187,0.0018,0.000157,2e-05],[0.010192,0.004643,0.005231,0.000536,0.000165,2.8e-05],[0.002734,0.006898,0.011625,0.001337,6.4e-05,8e-06],[0.000741,0.000809,0.00118,0.00027,1.2e-05,4e-06],[0.005642,0.002102,0.000205,9.3e-05,2.4e-05,4e-06],[0.000358,0.000399,0.000221,6e-05,2.8e-05,4e-06],[0.00873,0.002702,0.000612,8.5e-05,1.2e-05,4e-06],[0.001132,0.000495,0.000282,5.6e-05,2e-05,1e-06],[0.000294,0.000254,0.000246,5.6e-05,8e-06,1e-06],[8.5e-05,6.4e-05,0.000129,6.8e-05,2e-05,4e-06]]},{"frequency":441.15,"partials":[[0.137055,0.074587,0.018152,0.00385,0.00097,0.000231],[0.057123,0.040144,0.023091,0.011617,0.002274,0.000262],[0.046722,0.031892,0.008526,0.003508,0.000328,5e-05],[0.04513,0.02833,0.014886,0.004138,0.000469,2.4e-05],[0.016717,0.009981,0.002409,4.4e-05,4e-06,1e-06],[0.027058,0.021103,0.009834,0.001868,0.000133,4e-06],[0.016562,0.008711,0.001731,0.000382,2.2e-05,2e-06],[0.001097,0.006897,0.001083,8.5e-05,1e-06,2e-06],[0.016325,0.011706,0.001298,3e-05,2e-06,2e-06],[0.001226,0.000195,9.5e-05,1.6e-05,2e-06,2e-06],[0.001103,0.000163,3.2e-05,1.8e-05,2e-06,4e-06],[0.000193,0.000131,5.8e-05,1.6e-05,4e-06,2e-06]]},{"frequency":525.31,"partials":[[0.080051,0.060535,0.035112,0.015879,0.004635,0.000829],[0.132112,0.076479,0.016631,0.002709,0.000262,2.3e-05],[0.008025,0.005039,0.000842,0.000316,1.3e-05,3e-06],[0.00958,0.004033,0.001001,0.000568,2.1e-05,3e-06],[0.007836,0.002092,0.000604,5.7e-05,5e-06,1e-06],[0.008435,0.015482,0.003484,0.000158,8e-06,3e-06],[0.001633,0.000327,0.000192,1.8e-05,5e-06,1e-06],[0.001555,0.000539,0.000148,2.1e-05,8e-06,3e-06],[0.000814,0.000482,0.000122,1.6e-05,3e-06,3e-06],[0.000226,0.000213,0.000114,1.3e-05,5e-06,3e-06],[0.000329,0.000254,7.5e-05,1.6e-05,3e-06,3e-06],[1e-06,1e-06,1e-06,1e-06,1e-06,1e-06]]},{"frequency":788.43,"partials":[[0.12598,0.091523,0.050918,0.018149,0.003083,0.000315],[0.071904,0.029192,0.007751,0.002161,6.1e-05,2e-06],[0.035954,0.020586,0.007504,0.000591,2.2e-05,1e-06],[0.02893,0.01212,0.002633,0.000131,5e-06,5e-06],[0.00094,0.000807,0.000211,2.2e-05,5e-06,1e-06],[0.000196,0.000233,7.8e-05,1.7e-05,2e-06,1e-06],[0.000184,0.000162,6.3e-05,1.9e-05,5e-06,2e-06],[1e-06,1e-06,1e-06,1e-06,1e-06,1e-06],[1e-06,1e-06,1e-06,1e-06,1e-06,1e-06],[1e-06,1e-06,1e-06,1e-06,1e-06,1e-06],[1e-06,1e-06,1e-06,1e-06,1e-06,1e-06],[1e-06,1e-06,1e-06,1e-06,1e-06,1e-06]]}];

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
  // Keep four simultaneous strings within the output's available headroom.
  let peak = 0;
  for (const value of samples) peak = Math.max(peak, Math.abs(value));
  if (peak > 0.28) {
    const scale = 0.28 / peak;
    for (let n = 0; n < samples.length; n++) samples[n] *= scale;
  }
  return buffer;
}

function playAudio(notes = shape) {
  ctx ??= new AudioContext();
  ctx.resume();
  // The measured spectra already include body coloration; remove only low rumble.
  const body = ctx.createBiquadFilter();
  body.type = "highpass";
  body.frequency.value = 65;
  body.Q.value = 0.5;
  const warmth = ctx.createBiquadFilter();
  warmth.type = "lowpass";
  warmth.frequency.value = 6500;
  warmth.Q.value = 0.5;
  const output = ctx.createGain();
  output.gain.value = 0.85;
  body.connect(warmth).connect(output).connect(ctx.destination);
  const start = ctx.currentTime + 0.025;
  let active = 0;
  notes.forEach((f, i) => {
    if (f === null) return;
    const source = ctx.createBufferSource();
    const frequency = 440 * 2 ** ((tuning[i] + f - 69) / 12);
    source.buffer = pluckedString(frequency, i);
    source.connect(body);
    active++;
    source.onended = () => {
      source.disconnect();
      if (--active === 0) {
        body.disconnect();
        warmth.disconnect();
        output.disconnect();
      }
    };
    // Downstroke in G-C-E-A order; the displayed board is A-E-C-G.
    source.start(start + (chord ? (3 - i) * 0.032 : 0));
  });
  if (!active) {
    body.disconnect();
    warmth.disconnect();
    output.disconnect();
  }
}
