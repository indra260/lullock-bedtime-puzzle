// sound.js — Lullock's quiet, generated entirely in the browser.
//
// No audio files: a low two-note pad hums underneath the puzzle, a soft
// pluck sounds when a petal settles, and everything fades as the room dims.
// The Web Audio API builds it all from oscillators, so the game ships no
// sound files and makes no network request. Audio only starts after the
// player's first touch or click, as browsers require.

const PAD_FREQUENCIES = [130.81, 196.0]; // C3 and G3, a calm open fifth
const PLUCK_NOTES = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25];
const BREATH_FREQUENCY = 174.61; // F3, the breathing swell

export class LullockSound {
  constructor() {
    this.context = null;
    this.master = null;
    this.padGain = null;
    this.breathGain = null;
    this.padOscillators = [];
    this.started = false;
    this.pluckStep = 0;
  }

  /** Begin the hum. Safe to call on every gesture; it starts only once. */
  ensureStarted() {
    if (this.started) {
      if (this.context && this.context.state === 'suspended') {
        this.context.resume().catch(() => {});
      }
      return;
    }
    try {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      this.context = new AudioContextClass();
      this.master = this.context.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.context.destination);

      // The pad: two slow sine voices through a gentle low-pass filter.
      const filter = this.context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 620;
      this.padGain = this.context.createGain();
      this.padGain.gain.value = 0.5;
      this.padGain.connect(filter);
      filter.connect(this.master);
      for (const frequency of PAD_FREQUENCIES) {
        const voice = this.context.createOscillator();
        voice.type = 'sine';
        voice.frequency.value = frequency;
        voice.detune.value = (Math.random() - 0.5) * 4;
        voice.connect(this.padGain);
        voice.start();
        this.padOscillators.push(voice);
      }

      // The breathing swell: a third voice that only wakes for the cue.
      this.breathGain = this.context.createGain();
      this.breathGain.gain.value = 0;
      const breathVoice = this.context.createOscillator();
      breathVoice.type = 'sine';
      breathVoice.frequency.value = BREATH_FREQUENCY;
      breathVoice.connect(this.breathGain);
      breathVoice.connect(this.master);
      breathVoice.start();

      this.started = true;
      this.context.resume().catch(() => {});
    } catch {
      this.context = null;
    }
  }

  /** Follow the room: the hum thins as dusk deepens, over two slow seconds. */
  setDusk(dusk, hum) {
    if (!this.context || !this.master) return;
    const now = this.context.currentTime;
    const target = 0.16 * hum;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(Math.max(0.012, target), now + 2);
  }

  /** One soft pluck when a petal settles, climbing the scale as the night goes on. */
  pluck() {
    if (!this.context || !this.master) return;
    const now = this.context.currentTime;
    const frequency = PLUCK_NOTES[this.pluckStep % PLUCK_NOTES.length];
    this.pluckStep += 1;
    const voice = this.context.createOscillator();
    voice.type = 'sine';
    voice.frequency.value = frequency;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.22, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
    voice.connect(gain);
    gain.connect(this.master);
    voice.start(now);
    voice.stop(now + 2.5);
  }

  /** The breathing swell: in for four seconds, out for four, again and again. */
  setBreath(phase) {
    // phase: 0 at the start of an in-breath, 1 at the end of an out-breath.
    if (!this.context || !this.breathGain) return;
    const now = this.context.currentTime;
    const level = 0.1 * Math.sin(phase * Math.PI);
    this.breathGain.gain.cancelScheduledValues(now);
    this.breathGain.gain.setValueAtTime(this.breathGain.gain.value, now);
    this.breathGain.gain.linearRampToValueAtTime(Math.max(0, level), now + 0.4);
  }

  /** Let the last breath die away when the session closes. */
  hush() {
    if (!this.context || !this.master || !this.breathGain) return;
    const now = this.context.currentTime;
    this.breathGain.gain.linearRampToValueAtTime(0, now + 3);
    this.master.gain.linearRampToValueAtTime(0.008, now + 4);
  }
}
