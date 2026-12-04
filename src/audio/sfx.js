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
    const o = AC.createOscillator();
    const g = AC.createGain();
    const f = AC.createBiquadFilter();
    const n = AC.currentTime;
    o.type = "sawtooth";
    f.type = "bandpass";
    f.Q.value = 3;
    o.frequency.setValueAtTime(500, n);
    o.frequency.linearRampToValueAtTime(900, n + 0.15);
    o.frequency.linearRampToValueAtTime(550, n + 0.55);
    f.frequency.setValueAtTime(1200, n);
    f.frequency.linearRampToValueAtTime(2200, n + 0.2);
    g.gain.setValueAtTime(0, n);
    g.gain.linearRampToValueAtTime(0.4, n + 0.08);
    g.gain.linearRampToValueAtTime(0, n + 0.6);
    o.connect(f);
    f.connect(g);
    g.connect(master);
    o.start(n);
    o.stop(n + 0.65);
  }

  function engine() {
    if (!AC) return;
    const n = AC.currentTime;
    const o = AC.createOscillator();
    const f = AC.createBiquadFilter();
    const g = AC.createGain();
    o.type = "sawtooth";
    f.type = "lowpass";
    f.frequency.value = 700;
    o.frequency.setValueAtTime(70, n);
    o.frequency.linearRampToValueAtTime(210, n + 3.5);
    o.frequency.exponentialRampToValueAtTime(55, n + 5.5);
    g.gain.setValueAtTime(0, n);
    g.gain.linearRampToValueAtTime(0.05, n + 1);
    g.gain.linearRampToValueAtTime(0.22, n + 3.5);
    g.gain.linearRampToValueAtTime(0, n + 5.5);
    o.connect(f);
    f.connect(g);
    g.connect(master);
    o.start(n);
    o.stop(n + 5.6);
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
  };
})();
