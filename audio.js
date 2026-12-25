/**
 * Procedural Web Audio API Space-Robotics Music & SFX Engine
 * Zero external MP3s, 100% copyright-free, real-time synthesized:
 * - Cinematic Evolving Space-Robotics BGM (Dm9 -> BbMaj7 -> C6/9 -> Am7):
 *   * Warm detuned analog pad with slow filter breathing
 *   * Crystalline orbital arpeggio through lush stereo delay/reverb tail
 *   * Subtle deep sub-bass pulse
 * - Physics-Reactive SFX:
 *   * Velocity-reactive brushless Hero Drone hum
 *   * 3D Rocket Ignition roar + Hyperspace Warp shimmer
 *   * Orbital Stargate Doppler whoosh between portfolio stations
 *   * Precision robotics UI micro-sounds (IBVS lock, hover tick, lightbox, click)
 */
export function createSpaceAudio() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) {
    return {
      isMuted: () => true,
      isRunning: () => false,
      toggleMute: () => true,
      unlock: () => Promise.resolve(false),
      playSystemOnline: () => {},
      playClick: () => {},
      playHover: () => {},
      playLockToggle: () => {},
      playModal: () => {},
      playGateWhoosh: () => {},
      updateDroneSpeed: () => {},
      updateRocketWarp: () => {}
    };
  }

  let ctx = null;
  let masterGain = null;
  let bgmBus = null;
  let delayIn = null;
  let muted = localStorage.getItem('heidi_sfx') === 'off';
  let unlocked = false;
  let musicTimer = null;

  // Continuous SFX nodes
  let droneOsc1 = null;
  let droneOsc2 = null;
  let droneFilter = null;
  let droneGain = null;

  let rocketNoiseFilter = null;
  let rocketNoiseGain = null;
  let warpOsc = null;
  let warpFilter = null;
  let warpGain = null;

  // --- Cinematic Space-Robotics Chord Progression (D Dorian / Minor) ---
  // Dm9 -> BbMaj7 -> C6/9 -> Am7
  const chords = [
    { bass: 73.42, pad: [146.83, 220.0, 261.63, 329.63], arp: [293.66, 349.23, 440.0, 523.25, 659.25, 523.25, 440.0, 329.63] },
    { bass: 58.27, pad: [116.54, 174.61, 220.0, 293.66], arp: [233.08, 293.66, 349.23, 440.0, 587.33, 440.0, 349.23, 293.66] },
    { bass: 65.41, pad: [130.81, 196.0, 220.0, 329.63], arp: [261.63, 329.63, 392.0, 440.0, 587.33, 440.0, 392.0, 329.63] },
    { bass: 55.00, pad: [110.0, 164.81, 196.0, 261.63], arp: [220.0, 261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 261.63] }
  ];
  let stepIndex = 0;

  function createNoiseBuffer(audioCtx, seconds = 3) {
    const length = audioCtx.sampleRate * seconds;
    const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      data[i] = last * 3.2;
    }
    return buffer;
  }

  function schedulePadChord(chord, durSec) {
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    // Warm breathing low-pass filter for cosmic pad
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(240, now);
    filter.frequency.exponentialRampToValueAtTime(680, now + durSec * 0.48);
    filter.frequency.exponentialRampToValueAtTime(260, now + durSec);
    filter.Q.value = 1.2;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.11, now + 1.1);
    env.gain.setValueAtTime(0.10, now + durSec - 1.2);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durSec + 0.4);

    filter.connect(env);
    env.connect(bgmBus);
    env.connect(delayIn);

    chord.pad.forEach((freq, idx) => {
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      oscA.type = idx === 0 ? 'triangle' : 'sawtooth';
      oscB.type = 'sine';
      oscA.frequency.setValueAtTime(freq * 0.997, now);
      oscB.frequency.setValueAtTime(freq * 1.003, now);

      const g = ctx.createGain();
      g.gain.value = idx === 0 ? 0.34 : 0.16;
      oscA.connect(g);
      oscB.connect(g);
      g.connect(filter);

      oscA.start(now);
      oscB.start(now);
      oscA.stop(now + durSec + 0.5);
      oscB.stop(now + durSec + 0.5);
    });
  }

  function scheduleSubPulse(freq, durSec) {
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, now + durSec);

    osc.connect(g);
    g.connect(bgmBus);
    osc.start(now);
    osc.stop(now + durSec + 0.05);
  }

  function scheduleArpNote(freq, accent = false) {
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    osc.type = 'triangle';
    harmonic.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    harmonic.frequency.setValueAtTime(freq * 2, now);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(accent ? 2400 : 1500, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.55);

    const g = ctx.createGain();
    const peak = accent ? 0.075 : 0.045;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

    const hg = ctx.createGain();
    hg.gain.value = 0.25;

    osc.connect(filter);
    harmonic.connect(hg);
    hg.connect(filter);
    filter.connect(g);
    g.connect(bgmBus);
    g.connect(delayIn);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + 0.7);
    harmonic.stop(now + 0.7);
  }

  function startMusicSequencer() {
    if (musicTimer) return;
    // 92 BPM -> eighth-note step = ~326 ms; 16 steps per chord (~5.2s per chord, 20.8s full cycle)
    const stepMs = 326;
    const chordSteps = 16;

    const tick = () => {
      if (!ctx || ctx.state !== 'running') return;
      const chordIdx = Math.floor(stepIndex / chordSteps) % chords.length;
      const localStep = stepIndex % chordSteps;
      const chord = chords[chordIdx];

      // Trigger lush analog pad at the start of every chord bar
      if (localStep === 0) {
        schedulePadChord(chord, (chordSteps * stepMs) / 1000);
      }

      // Gentle cinematic sub-bass pulse on beats 0, 6, 10
      if (localStep === 0 || localStep === 6 || localStep === 10) {
        scheduleSubPulse(chord.bass, 0.95);
      }

      // Crystalline robotic arpeggio (with breathing rests for space elegance)
      if (localStep !== 7 && localStep !== 15) {
        const note = chord.arp[localStep % chord.arp.length];
        scheduleArpNote(note, localStep === 0 || localStep === 8);
      }

      stepIndex++;
    };

    tick();
    musicTimer = setInterval(tick, stepMs);
  }

  function initGraph() {
    if (ctx) return;
    ctx = new AudioCtx();

    masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0 : 0.78;
    masterGain.connect(ctx.destination);

    // --- BGM Mix Bus + Lush Cosmic Stereo Delay/Echo ---
    bgmBus = ctx.createGain();
    bgmBus.gain.value = 0.72;
    bgmBus.connect(masterGain);

    delayIn = ctx.createGain();
    delayIn.gain.value = 0.42;

    const delayL = ctx.createDelay(1.2);
    const delayR = ctx.createDelay(1.2);
    delayL.delayTime.value = 0.489; // dotted eighth cosmic echo
    delayR.delayTime.value = 0.652; // quarter cosmic echo

    const fbL = ctx.createGain();
    const fbR = ctx.createGain();
    fbL.gain.value = 0.36;
    fbR.gain.value = 0.34;

    const echoFilter = ctx.createBiquadFilter();
    echoFilter.type = 'lowpass';
    echoFilter.frequency.value = 1800;

    const merger = ctx.createChannelMerger(2);

    delayIn.connect(echoFilter);
    echoFilter.connect(delayL);
    echoFilter.connect(delayR);

    delayL.connect(fbL);
    fbL.connect(delayR);
    delayR.connect(fbR);
    fbR.connect(delayL);

    delayL.connect(merger, 0, 0);
    delayR.connect(merger, 0, 1);
    merger.connect(bgmBus);

    // --- Hero Brushless Drone Hum ---
    droneGain = ctx.createGain();
    droneGain.gain.value = 0.0;
    droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'bandpass';
    droneFilter.frequency.value = 260;
    droneFilter.Q.value = 2.6;

    droneOsc1 = ctx.createOscillator();
    droneOsc1.type = 'sawtooth';
    droneOsc1.frequency.value = 115;

    droneOsc2 = ctx.createOscillator();
    droneOsc2.type = 'triangle';
    droneOsc2.frequency.value = 232;

    droneOsc1.connect(droneFilter);
    droneOsc2.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(masterGain);
    droneOsc1.start();
    droneOsc2.start();

    // --- Rocket Exhaust Roar ---
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = createNoiseBuffer(ctx, 3);
    noiseSrc.loop = true;

    rocketNoiseFilter = ctx.createBiquadFilter();
    rocketNoiseFilter.type = 'lowpass';
    rocketNoiseFilter.frequency.value = 180;
    rocketNoiseFilter.Q.value = 1.4;

    rocketNoiseGain = ctx.createGain();
    rocketNoiseGain.gain.value = 0;

    noiseSrc.connect(rocketNoiseFilter);
    rocketNoiseFilter.connect(rocketNoiseGain);
    rocketNoiseGain.connect(masterGain);
    noiseSrc.start();

    // --- Hyperspace Warp Shimmer ---
    warpOsc = ctx.createOscillator();
    warpOsc.type = 'sawtooth';
    warpOsc.frequency.value = 146.8;

    warpFilter = ctx.createBiquadFilter();
    warpFilter.type = 'bandpass';
    warpFilter.frequency.value = 320;
    warpFilter.Q.value = 4.5;

    warpGain = ctx.createGain();
    warpGain.gain.value = 0;

    warpOsc.connect(warpFilter);
    warpFilter.connect(warpGain);
    warpGain.connect(masterGain);
    warpOsc.start();

    // Note: Do NOT start the sequencer until AudioContext is confirmed 'running'!
  }

  function ensureRunningSequencer() {
    if (ctx && ctx.state === 'running') {
      unlocked = true;
      if (!musicTimer) {
        stepIndex = 0; // Start cleanly on chord 0 immediately!
        startMusicSequencer();
      }
      return true;
    }
    return false;
  }

  function unlock() {
    if (!ctx) initGraph();
    if (!ctx) return Promise.resolve(false);

    if (ctx.state === 'running') {
      ensureRunningSequencer();
      return Promise.resolve(true);
    }

    return ctx.resume()
      .then(() => ensureRunningSequencer())
      .catch(() => false);
  }

  function setMuted(nextMuted) {
    muted = nextMuted;
    localStorage.setItem('heidi_sfx', muted ? 'off' : 'on');
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.78, ctx.currentTime, 0.08);
    }
  }

  function toggleMute() {
    // If UI shows AUDIO ON but browser was still blocking autoplay, first click unlocks & plays immediately!
    if (!muted && (!ctx || ctx.state !== 'running')) {
      unlock().then((ok) => {
        if (ok) playSystemOnline();
      });
      return muted;
    }
    unlock();
    setMuted(!muted);
    if (!muted) playClick();
    return muted;
  }

  // --- One-Shot Precision Robotics SFX ---
  function playTone(freqStart, freqEnd, duration, vol = 0.08, type = 'sine', delay = 0) {
    if (!ctx || muted || ctx.state !== 'running') return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playSystemOnline() {
    if (!ctx || muted) return;
    playTone(293.66, 293.66, 0.55, 0.05, 'sine', 0.0);
    playTone(440.0, 440.0, 0.65, 0.045, 'triangle', 0.09);
    playTone(587.33, 659.25, 0.85, 0.04, 'sine', 0.18);
  }

  function playClick() {
    playTone(880, 520, 0.06, 0.05, 'triangle');
  }

  let lastHoverAt = 0;
  function playHover() {
    const now = performance.now();
    if (now - lastHoverAt < 110) return;
    lastHoverAt = now;
    playTone(1240, 1480, 0.045, 0.028, 'sine');
  }

  function playLockToggle(locked) {
    if (locked) {
      playTone(540, 880, 0.09, 0.06, 'triangle', 0);
      playTone(880, 1180, 0.14, 0.055, 'sine', 0.07);
    } else {
      playTone(720, 420, 0.12, 0.055, 'triangle', 0);
    }
  }

  function playModal(open) {
    if (open) {
      playTone(320, 640, 0.22, 0.045, 'sine');
      playTone(640, 960, 0.25, 0.03, 'triangle', 0.04);
    } else {
      playTone(540, 260, 0.16, 0.04, 'sine');
    }
  }

  let lastGateAt = 0;
  function playGateWhoosh() {
    if (!ctx || muted || ctx.state !== 'running') return;
    const nowMs = performance.now();
    if (nowMs - lastGateAt < 450) return;
    lastGateAt = nowMs;

    const now = ctx.currentTime;

    // 1. Precision Mechanical Servo Actuation Whir (6 robotic aperture blades swinging open!)
    const servo = ctx.createOscillator();
    servo.type = 'sawtooth';
    servo.frequency.setValueAtTime(140, now);
    servo.frequency.exponentialRampToValueAtTime(420, now + 0.16);
    servo.frequency.exponentialRampToValueAtTime(210, now + 0.34);

    const servoFilter = ctx.createBiquadFilter();
    servoFilter.type = 'bandpass';
    servoFilter.frequency.setValueAtTime(520, now);
    servoFilter.Q.value = 5.0;

    const servoGain = ctx.createGain();
    servoGain.gain.setValueAtTime(0.0001, now);
    servoGain.gain.linearRampToValueAtTime(0.085, now + 0.04);
    servoGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

    servo.connect(servoFilter);
    servoFilter.connect(servoGain);
    servoGain.connect(masterGain);
    servo.start(now);
    servo.stop(now + 0.38);

    // 2. Crisp Pneumatic Actuator Air-Release Burst
    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, 1);
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.Q.value = 2.4;
    hp.frequency.setValueAtTime(900, now + 0.05);
    hp.frequency.exponentialRampToValueAtTime(2400, now + 0.18);
    hp.frequency.exponentialRampToValueAtTime(420, now + 0.45);

    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, now + 0.04);
    ng.gain.linearRampToValueAtTime(0.14, now + 0.1);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);

    noise.connect(hp);
    hp.connect(ng);
    ng.connect(masterGain);
    noise.start(now + 0.04);
    noise.stop(now + 0.52);

    // 3. Dual Telemetry LiDAR Target-Lock Ping upon arrival
    playTone(740, 1108.7, 0.12, 0.042, 'triangle', 0.16);
    playTone(1108.7, 1480, 0.24, 0.036, 'sine', 0.24);
  }

  // --- Continuous Physics-Driven Audio Updates ---
  function updateDroneSpeed(speedNorm, inHero) {
    if (!ctx || !unlocked || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const clamped = Math.max(0, Math.min(1, speedNorm));
    const targetGain = inHero ? (0.012 + clamped * 0.05) : 0;
    const baseFreq = 112 + clamped * 78;

    droneGain.gain.setTargetAtTime(targetGain, now, 0.08);
    droneOsc1.frequency.setTargetAtTime(baseFreq, now, 0.07);
    droneOsc2.frequency.setTargetAtTime(baseFreq * 2.02, now, 0.07);
    droneFilter.frequency.setTargetAtTime(240 + clamped * 520, now, 0.08);
  }

  function updateRocketWarp(flamePower, warpIntensity) {
    if (!ctx || !unlocked || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const fp = Math.max(0, Math.min(1, flamePower));
    const wi = Math.max(0, Math.min(1, warpIntensity));

    // Gently duck BGM slightly during roaring rocket liftoff so the launch hits hard
    if (bgmBus) {
      bgmBus.gain.setTargetAtTime(0.72 - fp * 0.28, now, 0.12);
    }

    rocketNoiseGain.gain.setTargetAtTime(fp * 0.34, now, 0.08);
    rocketNoiseFilter.frequency.setTargetAtTime(130 + fp * 540 + wi * 380, now, 0.08);

    warpGain.gain.setTargetAtTime(wi * 0.085, now, 0.09);
    warpOsc.frequency.setTargetAtTime(130 + wi * 165, now, 0.09);
    warpFilter.frequency.setTargetAtTime(280 + wi * 1150, now, 0.09);
  }

  return {
    isMuted: () => muted,
    isRunning: () => Boolean(ctx && ctx.state === 'running'),
    toggleMute,
    unlock,
    playSystemOnline,
    playClick,
    playHover,
    playLockToggle,
    playModal,
    playGateWhoosh,
    updateDroneSpeed,
    updateRocketWarp
  };
}
