import { useCallback, useEffect, useRef } from "react";

let globalAudioCtx = null;
let ambientDroneNode = null;
let schedulerInterval = null;

export function useHorrorAudio() {
  const modeRef = useRef("menu"); // "menu", "ambient", "chase", "ritual"
  const nextBeatTime = useRef(0);
  const nextBellTime = useRef(0);
  const droneGainsRef = useRef([]);

  const getContext = useCallback(() => {
    if (!window.AudioContext && !window.webkitAudioContext) return null;
    if (!globalAudioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      globalAudioCtx = new AudioContext();
    }
    if (globalAudioCtx.state === "suspended") {
      globalAudioCtx.resume();
    }
    return globalAudioCtx;
  }, []);

  const playClick = useCallback(() => {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(150, now + 0.05);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }, [getContext]);

  const playFootstep = useCallback((running = false) => {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Synthesize footstep: bandpass filtered noise click
    const bufferSize = ctx.sampleRate * 0.08;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(running ? 110 : 85, now);
    filter.Q.setValueAtTime(3, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(running ? 0.07 : 0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start(now);
  }, [getContext]);

  const playDamage = useCallback(() => {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    
    // Crackle noise
    const bufferSize = ctx.sampleRate * 0.25;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = "lowpass";
    noiseFilter.frequency.setValueAtTime(400, now);
    
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.35, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    // Deep punch frequency drop
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.linearRampToValueAtTime(35, now + 0.2);
    
    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.4, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    noise.connect(noiseFilter).connect(noiseGain).connect(ctx.destination);
    osc.connect(oscGain).connect(ctx.destination);
    
    noise.start(now);
    osc.start(now);
    osc.stop(now + 0.25);
  }, [getContext]);

  const playHealing = useCallback(() => {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const delay = 0.05;
    const freqs = [330, 440, 550, 660, 880];
    
    // Play ascending chime arpeggio
    freqs.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + index * delay);
      gain.gain.setValueAtTime(0.001, now + index * delay);
      gain.gain.exponentialRampToValueAtTime(0.08, now + index * delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + index * delay + 0.28);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + index * delay);
      osc.stop(now + index * delay + 0.3);
    });
  }, [getContext]);

  const playDeath = useCallback(() => {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Eerie descending pitch drop
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 1.2);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(400, now);
    filter.frequency.exponentialRampToValueAtTime(40, now + 1.2);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.linearRampToValueAtTime(0.001, now + 1.2);

    // Rumbling explosion noise
    const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseData.length; i++) {
      noiseData[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = "lowpass";
    noiseFilter.frequency.setValueAtTime(100, now);
    noiseFilter.frequency.exponentialRampToValueAtTime(20, now + 1.5);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.5, now);
    noiseGain.gain.linearRampToValueAtTime(0.001, now + 1.5);

    osc.connect(filter).connect(gain).connect(ctx.destination);
    noise.connect(noiseFilter).connect(noiseGain).connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 1.25);
    noise.start(now);
  }, [getContext]);

  const playPickup = useCallback(() => {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.16);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  }, [getContext]);

  const playLanternPickup = useCallback(() => {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.3);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.42);
  }, [getContext]);

  const playPulse = useCallback(() => {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(72, now);
    osc.frequency.linearRampToValueAtTime(54, now + 0.55);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.22, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.76);
  }, [getContext]);

  const playScream = useCallback(() => {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 1.15, ctx.sampleRate);
    const channel = noiseBuffer.getChannelData(0);
    for (let i = 0; i < channel.length; i++) {
      channel[i] = (Math.random() * 2 - 1) * (1 - i / channel.length);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const noiseFilter = ctx.createBiquadFilter();
    const noiseGain = ctx.createGain();
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.setValueAtTime(1200, now);
    noiseFilter.frequency.exponentialRampToValueAtTime(360, now + 1.05);
    noiseFilter.Q.value = 6;
    noiseGain.gain.setValueAtTime(0.001, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.2, now + 0.08);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 1.12);

    const oscGain = ctx.createGain();
    const osc = ctx.createOscillator();
    const wobble = ctx.createOscillator();
    const wobbleGain = ctx.createGain();
    osc.type = "sawtooth";
    wobble.type = "sine";
    osc.frequency.setValueAtTime(560, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 1.05);
    wobble.frequency.setValueAtTime(13, now);
    wobbleGain.gain.value = 45;
    oscGain.gain.setValueAtTime(0.001, now);
    oscGain.gain.exponentialRampToValueAtTime(0.12, now + 0.06);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 1.08);

    wobble.connect(wobbleGain).connect(osc.frequency);
    osc.connect(oscGain).connect(ctx.destination);
    noise.connect(noiseFilter).connect(noiseGain).connect(ctx.destination);

    wobble.start(now);
    wobble.stop(now + 1.15);
    osc.start(now);
    osc.stop(now + 1.15);
    noise.start(now);
  }, [getContext]);

  const playGhostAttack = useCallback(() => {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    
    // Quick high-pitch screeching saw
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.35);
    
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.3, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
    
    // Attack roar noise
    const bufferSize = ctx.sampleRate * 0.38;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.cos((i / bufferSize) * Math.PI / 2);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.setValueAtTime(600, now);
    noiseFilter.frequency.linearRampToValueAtTime(150, now + 0.35);
    
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.28, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    
    noise.connect(noiseFilter).connect(noiseGain).connect(ctx.destination);
    noise.start(now);
  }, [getContext]);

  const playGhostGrowl = useCallback(() => {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(65, now);
    lfo.frequency.value = 8;
    lfoGain.gain.value = 15;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.1);
    gain.gain.linearRampToValueAtTime(0.001, now + 0.85);

    lfo.connect(lfoGain).connect(osc.frequency);
    osc.connect(gain).connect(ctx.destination);

    lfo.start(now);
    osc.start(now);
    lfo.stop(now + 0.9);
    osc.stop(now + 0.9);
  }, [getContext]);

  const playBell = useCallback(() => {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    
    // Temple bell additive synthesis: multiple inharmonic sine waves
    const modes = [220, 276, 332, 410, 520, 770];
    const amplitudes = [0.18, 0.12, 0.1, 0.08, 0.06, 0.03];
    const decays = [2.2, 1.8, 1.4, 1.1, 0.7, 0.4];

    modes.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(amplitudes[index], now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + decays[index]);
      
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + decays[index] + 0.1);
    });
  }, [getContext]);

  const playAchievement = useCallback(() => {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    
    // Triumphant synthesized chord arpeggio
    const chord = [261.63, 329.63, 392.00, 523.25]; // C major chord
    chord.forEach((freq, idx) => {
      const delay = idx * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + delay);
      
      gain.gain.setValueAtTime(0.001, now + delay);
      gain.gain.linearRampToValueAtTime(0.12, now + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.45);
      
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + 0.5);
    });
  }, [getContext]);

  const playFinal = useCallback((won) => {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    const osc = ctx.createOscillator();
    osc.type = won ? "sine" : "square";
    osc.frequency.setValueAtTime(won ? 196 : 88, now);
    osc.frequency.exponentialRampToValueAtTime(won ? 660 : 42, now + 1.2);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(won ? 0.14 : 0.18, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.35);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.42);
  }, [getContext]);

  // Audio scheduler for dynamic exploration / chase / ritual music
  const startMusicScheduler = useCallback(() => {
    const ctx = getContext();
    if (!ctx) return;
    if (schedulerInterval) return;

    // Start background drone oscillators (low frequency dark chord)
    const droneFreqs = [55, 55.4, 110, 165]; // Detuned A bass drone
    droneGainsRef.current = [];
    ambientDroneNode = ctx.createGain();
    ambientDroneNode.gain.setValueAtTime(0.14, ctx.currentTime);
    ambientDroneNode.connect(ctx.destination);

    droneFreqs.forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.value = 0.04;
      osc.connect(gain).connect(ambientDroneNode);
      osc.start();
      droneGainsRef.current.push({ osc, gain });
    });

    nextBeatTime.current = ctx.currentTime;
    nextBellTime.current = ctx.currentTime + 3.0;

    schedulerInterval = window.setInterval(() => {
      const audioCtx = getContext();
      if (!audioCtx) return;
      const now = audioCtx.currentTime;
      const mode = modeRef.current;

      // 1. Manage ambient drone swells (eerie filter sweeping feeling)
      const droneVolume = mode === "menu" ? 0.05 : mode === "chase" ? 0.18 : 0.22;
      ambientDroneNode.gain.setTargetAtTime(droneVolume, now, 0.4);

      // 2. Schedule Chase Drums (fast 132 BPM heartbeat kicks)
      if (mode === "chase") {
        if (now >= nextBeatTime.current - 0.05) {
          const beatLength = 60 / 132;
          const kickOsc = audioCtx.createOscillator();
          const kickGain = audioCtx.createGain();
          kickOsc.type = "sine";
          kickOsc.frequency.setValueAtTime(95, nextBeatTime.current);
          kickOsc.frequency.exponentialRampToValueAtTime(45, nextBeatTime.current + 0.14);
          
          kickGain.gain.setValueAtTime(0.24, nextBeatTime.current);
          kickGain.gain.exponentialRampToValueAtTime(0.001, nextBeatTime.current + 0.16);
          
          kickOsc.connect(kickGain).connect(audioCtx.destination);
          kickOsc.start(nextBeatTime.current);
          kickOsc.stop(nextBeatTime.current + 0.2);
          nextBeatTime.current += beatLength;
        }
      } else {
        nextBeatTime.current = now + 0.2;
      }

      // 3. Schedule Ritual Chanting & Bells
      if (mode === "ritual") {
        // Slow vocal chant sweep (sweeping low sawtooth chords)
        if (Math.random() < 0.15) {
          const chantOsc = audioCtx.createOscillator();
          const chantFilter = audioCtx.createBiquadFilter();
          const chantGain = audioCtx.createGain();
          
          chantOsc.type = "sawtooth";
          chantOsc.frequency.setValueAtTime(110 + (Math.random() > 0.5 ? 27.5 : 0), now);
          
          chantFilter.type = "bandpass";
          chantFilter.frequency.setValueAtTime(350, now);
          chantFilter.frequency.exponentialRampToValueAtTime(800, now + 1.2);
          chantFilter.Q.setValueAtTime(7, now);
          
          chantGain.gain.setValueAtTime(0.001, now);
          chantGain.gain.linearRampToValueAtTime(0.08, now + 0.3);
          chantGain.gain.exponentialRampToValueAtTime(0.001, now + 1.6);
          
          chantOsc.connect(chantFilter).connect(chantGain).connect(audioCtx.destination);
          chantOsc.start(now);
          chantOsc.stop(now + 1.8);
        }

        // Periodically toll bell in background
        if (now >= nextBellTime.current) {
          playBell();
          nextBellTime.current = now + 4.5 + Math.random() * 4.0;
        }
      } else {
        nextBellTime.current = now + 2.0;
      }
    }, 100);
  }, [getContext, playBell]);

  const setMusicMode = useCallback((newMode) => {
    modeRef.current = newMode;
    // Resumes context if state changes
    getContext();
    if (newMode !== "menu" && !schedulerInterval) {
      startMusicScheduler();
    }
  }, [getContext, startMusicScheduler]);

  // Cleanup loops
  useEffect(() => {
    return () => {
      // We don't actively destroy global ctx to avoid recreations,
      // but let's halt the scheduler loop if component unmounts.
      if (schedulerInterval) {
        window.clearInterval(schedulerInterval);
        schedulerInterval = null;
      }
    };
  }, []);

  return {
    unlock: getContext,
    setMusicMode,
    playClick,
    playFootstep,
    playDamage,
    playHealing,
    playDeath,
    playPickup,
    playLanternPickup,
    playPulse,
    playScream,
    playGhostGrowl,
    playGhostAttack,
    playBell,
    playAchievement,
    playFinal
  };
}
