// audio.js — procedural WebAudio for VESPER DRIFT: thruster hush, scan
// chirps and the discovery chime, all synthesised, no audio assets and
// no network. One job: sound, started only after the first input.
window.VD = window.VD || {};

VD.makeAudio = function makeAudio() {
  let ctx = null;
  function ensure() {
    if (ctx) return ctx;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (err) {
      ctx = null;
    }
    return ctx;
  }
  function tone(freq, seconds, type, gainValue, slideTo) {
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || "sine";
    osc.frequency.value = freq;
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + seconds);
    gain.gain.setValueAtTime(gainValue || 0.08, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + seconds);
    osc.connect(gain).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + seconds);
  }
  function scanChirp(progress) {
    tone(420 + progress * 660, 0.09, "sine", 0.05);
  }
  function discoveryChime() {
    tone(523, 0.35, "triangle", 0.09);
    setTimeout(() => tone(659, 0.35, "triangle", 0.09), 90);
    setTimeout(() => tone(784, 0.55, "triangle", 0.1), 180);
  }
  function thrustHush() {
    tone(72, 0.22, "sawtooth", 0.025, 54);
  }
  function tradeClink() {
    tone(880, 0.12, "square", 0.05);
    setTimeout(() => tone(1174, 0.16, "square", 0.05), 70);
  }
  return { ensure, scanChirp, discoveryChime, thrustHush, tradeClink };
};
