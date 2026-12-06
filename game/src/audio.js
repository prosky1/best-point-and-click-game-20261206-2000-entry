// Synthesized WebAudio sounds — no external files, created on first user gesture.
let audioContext = null;

function ensureAudioContext() {
  if (!audioContext) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (Ctor) audioContext = new Ctor();
  }
  if (audioContext && audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function tone(freq, startOffset, duration, type, gainValue) {
  const ac = ensureAudioContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  const t0 = ac.currentTime + (startOffset || 0);
  gain.gain.setValueAtTime(gainValue || 0.08, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + duration);
}

export function playSound(name) {
  try {
    if (name === 'click') tone(660, 0, 0.07, 'square', 0.05);
    else if (name === 'step') tone(180, 0, 0.05, 'triangle', 0.03);
    else if (name === 'pickup') { tone(520, 0, 0.09, 'sine', 0.08); tone(780, 0.08, 0.12, 'sine', 0.08); }
    else if (name === 'talk') tone(440, 0, 0.08, 'sine', 0.06);
    else if (name === 'door') tone(240, 0, 0.16, 'triangle', 0.07);
    else if (name === 'success') { tone(523, 0, 0.14, 'sine', 0.09); tone(659, 0.12, 0.14, 'sine', 0.09); tone(784, 0.24, 0.22, 'sine', 0.1); }
    else if (name === 'error') tone(160, 0, 0.15, 'sawtooth', 0.05);
  } catch (err) {
    // Audio is decorative; never let it break the game.
  }
}

export function startAmbience() {
  try {
    const ac = ensureAudioContext();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.value = 55;
    gain.gain.value = 0.015;
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
  } catch (err) {
    // Ambience is optional.
  }
}
