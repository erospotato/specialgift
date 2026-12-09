(() => {
  const { state } = FP;
  let AC;
  let master;

  function applyMaster() {
    const vol = state.soundOn ? Math.max(0, Math.min(1, state.masterVol)) : 0;
    if (master) master.gain.value = vol;
    if (FP.music && FP.music.applyVolume) FP.music.applyVolume();
    if (FP.voice && FP.voice.applyVolume) FP.voice.applyVolume();
  }

  function startAudio() {
    if (AC) {
      if (state.soundOn && AC.state === "suspended") AC.resume();
      applyMaster();
      return;
    }
    AC = new (window.AudioContext || window.webkitAudioContext)();
    master = AC.createGain();
    master.gain.value = state.soundOn ? state.masterVol : 0;
    master.connect(AC.destination);

    const n = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate);
    const d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    const s = AC.createBufferSource();
    s.buffer = n;
    s.loop = true;

    const f = AC.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 500;

    const g = AC.createGain();
    g.gain.value = 0.06;

    const l = AC.createOscillator();
    l.frequency.value = 0.12;
    const lg = AC.createGain();
    lg.gain.value = 0.04;

    l.connect(lg);
    lg.connect(g.gain);
    s.connect(f);
    f.connect(g);
    g.connect(master);
    s.start();
    l.start();
  }

  function toggleSound() {
    state.soundOn = !state.soundOn;
    if (state.soundOn && AC && AC.state === "suspended") AC.resume();
    applyMaster();
    return state.soundOn;
  }

  function setMasterVol(v) {
    state.masterVol = Math.max(0, Math.min(1, Number(v) || 0));
    applyMaster();
    return state.masterVol;
  }

  function getMasterVol() {
    return state.masterVol;
  }

  function isSoundOn() {
    return state.soundOn;
  }

 

function meow() {
  if (!AC) return;

  const n = AC.currentTime;
  const dur = 0.9;

  // Natural variation between calls
  const pitch = 620 + Math.random() * 130;
  const peak = pitch * (1.25 + Math.random() * 0.12);

  // Main vocal tones
  const o1 = AC.createOscillator();
  const o2 = AC.createOscillator();

  o1.type = "sawtooth";
  o2.type = "triangle";

  o1.frequency.setValueAtTime(pitch, n);
  o1.frequency.exponentialRampToValueAtTime(peak, n + 0.22);
  o1.frequency.exponentialRampToValueAtTime(
    pitch * 0.88, n + dur
  );

  o2.frequency.setValueAtTime(pitch * 2.01, n);
  o2.frequency.exponentialRampToValueAtTime(
    peak * 1.9, n + 0.22
  );
  o2.frequency.exponentialRampToValueAtTime(
    pitch * 1.45, n + dur
  );

  // Slight vocal roughness
  o1.detune.value = -4;
  o2.detune.value = 5;

  // Natural pitch wobble
  const vibrato = AC.createOscillator();
  const vibratoGain = AC.createGain();

  vibrato.frequency.value = 5.2;
  vibratoGain.gain.value = 12;

  vibrato.connect(vibratoGain);
  vibratoGain.connect(o1.frequency);
  vibratoGain.connect(o2.frequency);

  // Vocal formants
  const f1 = AC.createBiquadFilter();
  const f2 = AC.createBiquadFilter();

  f1.type = "bandpass";
  f2.type = "bandpass";

  f1.Q.value = 2.5;
  f2.Q.value = 3;

  // "Meee" vowel
  f1.frequency.setValueAtTime(850, n);
  f1.frequency.exponentialRampToValueAtTime(1150, n + 0.2);
  f1.frequency.exponentialRampToValueAtTime(550, n + dur);

  f2.frequency.setValueAtTime(2300, n);
  f2.frequency.exponentialRampToValueAtTime(1800, n + 0.35);
  f2.frequency.exponentialRampToValueAtTime(1050, n + dur);

  // Mix the vocal harmonics
  const voice = AC.createGain();
  const tone = AC.createGain();

  tone.gain.value = 0.35;

  o1.connect(f1);
  o1.connect(f2);
  o2.connect(f1);
  o2.connect(f2);

  f1.connect(voice);
  f2.connect(tone);
  tone.connect(voice);

  // Meow envelope
  const envelope = AC.createGain();

  envelope.gain.setValueAtTime(0.0001, n);
  envelope.gain.exponentialRampToValueAtTime(0.4, n + 0.09);
  envelope.gain.setValueAtTime(0.36, n + 0.28);
  envelope.gain.exponentialRampToValueAtTime(
    0.0001, n + dur
  );

  voice.connect(envelope);
  envelope.connect(master);

  // Small breath / nasal texture
  const buffer = AC.createBuffer(
    1,
    Math.floor(AC.sampleRate * 0.18),
    AC.sampleRate
  );

  const data = buffer.getChannelData(0);

  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * 0.3;
  }

  const noise = AC.createBufferSource();
  noise.buffer = buffer;

  const noiseFilter = AC.createBiquadFilter();
  noiseFilter.type = "bandpass";
  noiseFilter.frequency.value = 1800;
  noiseFilter.Q.value = 0.8;

  const noiseGain = AC.createGain();

  noiseGain.gain.setValueAtTime(0.0001, n);
  noiseGain.gain.exponentialRampToValueAtTime(0.025, n + 0.04);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, n + 0.18);

  noise.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(master);

  // Play
  [o1, o2, vibrato].forEach(o => {
    o.start(n);
    o.stop(n + dur + 0.05);
  });

  noise.start(n);
  noise.stop(n + 0.2);
}



function engine() {
  if (!AC) return;

  const n = AC.currentTime;
  const D = 5.6;

  const o1 = AC.createOscillator();
  const o2 = AC.createOscillator();
  const sub = AC.createOscillator();

  o1.type = "sawtooth";
  o2.type = "triangle";
  sub.type = "sine";

  o1.detune.value = -5;
  o2.detune.value = 5;

  // Engine RPM
  [o1, o2].forEach((o) => {
    o.frequency.setValueAtTime(45, n);
    o.frequency.exponentialRampToValueAtTime(115, n + 3.5);
    o.frequency.exponentialRampToValueAtTime(52, n + D);
  });

  sub.frequency.setValueAtTime(35, n);
  sub.frequency.exponentialRampToValueAtTime(65, n + 3.5);
  sub.frequency.exponentialRampToValueAtTime(38, n + D);

  // Subtle engine pulses
  const pulse = AC.createGain();

  pulse.gain.value = 0.55;

  const lfo = AC.createOscillator();
  const lfoGain = AC.createGain();

  lfo.frequency.setValueAtTime(9, n);
  lfo.frequency.exponentialRampToValueAtTime(20, n + 3.5);
  lfo.frequency.exponentialRampToValueAtTime(10, n + D);

  lfoGain.gain.value = 0.18;

  lfo.connect(lfoGain);
  lfoGain.connect(pulse.gain);

  // Engine sound clarity
  const filter = AC.createBiquadFilter();

  filter.type = "lowpass";
  filter.Q.value = 0.7;

  filter.frequency.setValueAtTime(180, n);
  filter.frequency.exponentialRampToValueAtTime(1100, n + 3.5);
  filter.frequency.exponentialRampToValueAtTime(380, n + D);

  // Smooth volume envelope
  const gain = AC.createGain();

  gain.gain.setValueAtTime(0.0001, n);
  gain.gain.exponentialRampToValueAtTime(0.12, n + 0.8);
  gain.gain.exponentialRampToValueAtTime(0.22, n + 3.5);
  gain.gain.exponentialRampToValueAtTime(0.08, n + 4.5);
  gain.gain.exponentialRampToValueAtTime(0.0001, n + D);

  o1.connect(pulse);
  o2.connect(pulse);
  sub.connect(pulse);

  pulse.connect(filter);
  filter.connect(gain);
  gain.connect(master);

  [o1, o2, sub, lfo].forEach((o) => {
    o.start(n);
    o.stop(n + D + 0.05);
  });
}

   

  function purr() {
    if (!AC) return;
    const n = AC.currentTime;
    const o = AC.createOscillator();
    const l = AC.createOscillator();
    const lg = AC.createGain();
    const g = AC.createGain();
    const f = AC.createBiquadFilter();
    o.type = "sawtooth";
    o.frequency.value = 70;
    f.type = "lowpass";
    f.frequency.value = 400;
    l.frequency.value = 24;
    lg.gain.value = 0.12;
    g.gain.setValueAtTime(0.12, n);
    g.gain.linearRampToValueAtTime(0, n + 1.8);
    l.connect(lg);
    lg.connect(g.gain);
    o.connect(f);
    f.connect(g);
    g.connect(master);
    o.start(n);
    l.start(n);
    o.stop(n + 1.8);
    l.stop(n + 1.8);
  }

  function sad() {
    FP.state.sadT = 2.5;
    if (!AC) return;
    const n = AC.currentTime;
    const o = AC.createOscillator();
    const v = AC.createOscillator();
    const vg = AC.createGain();
    const g = AC.createGain();
    const f = AC.createBiquadFilter();
    o.type = "sawtooth";
    f.type = "bandpass";
    f.frequency.value = 1000;
    f.Q.value = 2;
    o.frequency.setValueAtTime(650, n);
    o.frequency.exponentialRampToValueAtTime(220, n + 1.3);
    v.frequency.value = 7;
    vg.gain.value = 18;
    v.connect(vg);
    vg.connect(o.frequency);
    g.gain.setValueAtTime(0, n);
    g.gain.linearRampToValueAtTime(0.3, n + 0.1);
    g.gain.linearRampToValueAtTime(0, n + 1.4);
    o.connect(f);
    f.connect(g);
    g.connect(master);
    o.start(n);
    v.start(n);
    o.stop(n + 1.5);
    v.stop(n + 1.5);
  }

  function chirp() {
    if (!AC) return;
    const n = AC.currentTime;
    const o = AC.createOscillator();
    const g = AC.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(700, n);
    o.frequency.linearRampToValueAtTime(1300, n + 0.15);
    o.frequency.linearRampToValueAtTime(900, n + 0.3);
    g.gain.setValueAtTime(0.3, n);
    g.gain.linearRampToValueAtTime(0, n + 0.35);
    o.connect(g);
    g.connect(master);
    o.start(n);
    o.stop(n + 0.4);
  }

  function ding() {
    if (!AC) return;
    const n = AC.currentTime;
    [1046.5, 1318.5, 1567.98, 2093].forEach((freq, i) => {
      const o = AC.createOscillator();
      const g = AC.createGain();
      const t0 = n + i * 0.06;
      o.type = i === 3 ? "sine" : "triangle";
      o.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(0.2, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.75);
      o.connect(g);
      g.connect(master);
      o.start(t0);
      o.stop(t0 + 0.78);
    });
  }

  function noiseBurst(n, dur, type, f0, f1, peak) {
    const len = Math.max(1, Math.floor(AC.sampleRate * dur));
    const buf = AC.createBuffer(1, len, AC.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = AC.createBufferSource();
    const f = AC.createBiquadFilter();
    const g = AC.createGain();
    src.buffer = buf;
    f.type = type;
    f.frequency.setValueAtTime(f0, n);
    f.frequency.exponentialRampToValueAtTime(f1, n + dur);
    g.gain.setValueAtTime(0, n);
    g.gain.linearRampToValueAtTime(peak, n + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, n + dur);
    src.connect(f);
    f.connect(g);
    g.connect(master);
    src.start(n);
  }

  // water plop + splash (hook landing / thrown back)
  function splash() {
    if (!AC) return;
    const n = AC.currentTime;
    noiseBurst(n, 0.55, "lowpass", 2400, 300, 0.32);
    const o = AC.createOscillator();
    const g = AC.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(420, n);
    o.frequency.exponentialRampToValueAtTime(140, n + 0.18);
    g.gain.setValueAtTime(0.28, n);
    g.gain.exponentialRampToValueAtTime(0.001, n + 0.22);
    o.connect(g);
    g.connect(master);
    o.start(n);
    o.stop(n + 0.25);
  }

  // little bobber nibbles
  function nibble() {
    if (!AC) return;
    const n = AC.currentTime;
    [0, 0.14, 0.28].forEach((dt) => {
      const o = AC.createOscillator();
      const g = AC.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(320, n + dt);
      o.frequency.exponentialRampToValueAtTime(190, n + dt + 0.09);
      g.gain.setValueAtTime(0.22, n + dt);
      g.gain.exponentialRampToValueAtTime(0.001, n + dt + 0.1);
      o.connect(g);
      g.connect(master);
      o.start(n + dt);
      o.stop(n + dt + 0.12);
    });
  }

  // fast reel clicks + yank
  function reel() {
    if (!AC) return;
    const n = AC.currentTime;
    noiseBurst(n, 0.4, "highpass", 600, 3000, 0.2);
    for (let i = 0; i < 7; i++) {
      const o = AC.createOscillator();
      const g = AC.createGain();
      const t0 = n + i * 0.05;
      o.type = "square";
      o.frequency.value = 1500 + (i % 2) * 300;
      g.gain.setValueAtTime(0.07, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.03);
      o.connect(g);
      g.connect(master);
      o.start(t0);
      o.stop(t0 + 0.04);
    }
  }

  // something heavy caught on the hook (boot / kelp)
  function catchJunk() {
    if (!AC) return;
    const n = AC.currentTime;
    const o = AC.createOscillator();
    const g = AC.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(260, n);
    o.frequency.exponentialRampToValueAtTime(90, n + 0.35);
    g.gain.setValueAtTime(0.3, n);
    g.gain.exponentialRampToValueAtTime(0.001, n + 0.4);
    o.connect(g);
    g.connect(master);
    o.start(n);
    o.stop(n + 0.45);
  }

  // rod whoosh when throwing the junk back
  function whoosh() {
    if (!AC) return;
    noiseBurst(AC.currentTime, 0.5, "bandpass", 500, 2600, 0.18);
  }

  FP.audio = {
    startAudio,
    toggleSound,
    isSoundOn,
    setMasterVol,
    getMasterVol,
    applyMaster,
    meow,
    engine,
    purr,
    sad,
    chirp,
    ding,
    splash,
    nibble,
    reel,
    catchJunk,
    whoosh,
  };
})();