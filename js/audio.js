// Web Audio API Synthesizer for 8-bit / 16-bit Stardew Carnival Sound FX & Music

class SoundController {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicPlaying = false;
    this.musicTimer = null;
    this.tempo = 140;
    this.noteStep = 0;
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
    return this.muted;
  }

  playTone(freq, type, duration, startVol = 0.15, endVol = 0.001) {
    if (this.muted) return;
    this.init();
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const now = this.ctx.currentTime;

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(startVol, now);
      gain.gain.exponentialRampToValueAtTime(endVol, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {
      console.warn("Audio error:", e);
    }
  }

  playJump() {
    if (this.muted) return;
    this.init();
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(450, now + 0.15);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.15);
    } catch (e) {}
  }

  playLand() {
    this.playTone(80, 'triangle', 0.08, 0.2);
  }

  playSplash() {
    if (this.muted) return;
    this.init();
    try {
      this.playTone(180, 'sine', 0.25, 0.3, 0.01);
      this.playTone(320, 'triangle', 0.18, 0.2, 0.01);
    } catch (e) {}
  }

  playCoin() {
    if (this.muted) return;
    this.init();
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(987.77, now); // B5
      osc.frequency.setValueAtTime(1318.51, now + 0.08); // E6

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.3);
    } catch (e) {}
  }

  playPop() {
    if (this.muted) return;
    this.init();
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.06);

      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.06);
    } catch (e) {}
  }

  playBell() {
    if (this.muted) return;
    this.init();
    try {
      const now = this.ctx.currentTime;
      [1046.5, 2093.0, 3135.96].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.25 / (i + 1), now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 1.2);
      });
    } catch (e) {}
  }

  playClick() {
    this.playTone(600, 'square', 0.03, 0.1);
  }

  playHit() {
    this.playTone(120, 'sawtooth', 0.12, 0.25);
  }

  playFanfare() {
    if (this.muted) return;
    const notes = [
      { f: 523.25, d: 0.12, t: 0 },      // C5
      { f: 659.25, d: 0.12, t: 0.12 },   // E5
      { f: 783.99, d: 0.12, t: 0.24 },   // G5
      { f: 1046.50, d: 0.35, t: 0.36 }   // C6
    ];
    notes.forEach(n => {
      setTimeout(() => {
        this.playTone(n.f, 'triangle', n.d, 0.2);
      }, n.t * 1000);
    });
  }

  playFirework() {
    if (this.muted) return;
    this.init();
    try {
      const now = this.ctx.currentTime;
      // Launch whistle
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.linearRampToValueAtTime(1200, now + 0.25);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);

      // Burst pop
      setTimeout(() => {
        this.playPop();
        setTimeout(() => this.playTone(180, 'sawtooth', 0.15, 0.15), 30);
      }, 250);
    } catch (e) {}
  }

  playThunder() {
    if (this.muted) return;
    this.init();
    try {
      const now = this.ctx.currentTime;
      // Low rumble
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(90, now);
      osc.frequency.exponentialRampToValueAtTime(30, now + 0.9);

      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.9);

      // Second dissonant chord
      setTimeout(() => {
        this.playTone(55, 'sawtooth', 0.8, 0.3);
        this.playTone(77.78, 'triangle', 0.7, 0.25);
      }, 100);
    } catch (e) {}
  }

  playSpookyChime() {
    if (this.muted) return;
    this.init();
    try {
      const freqs = [311.13, 293.66, 277.18, 220.00]; // Eb, D, C#, A (diminished / eerie)
      freqs.forEach((f, i) => {
        setTimeout(() => {
          this.playTone(f, 'sawtooth', 0.45, 0.18);
        }, i * 110);
      });
    } catch (e) {}
  }

  playCure() {
    if (this.muted) return;
    this.init();
    try {
      const freqs = [440, 554.37, 659.25, 880, 1108.73, 1318.51]; // A major sparkling ascending arpeggio
      freqs.forEach((f, i) => {
        setTimeout(() => {
          this.playTone(f, 'sine', 0.35, 0.15);
        }, i * 80);
      });
    } catch (e) {}
  }

  playSimonBeep() {
    this.playTone(880, 'triangle', 0.15, 0.2);
  }

  // --- Stardew Valley Fair 3/4 Carnival Waltz Melody Synthesizer ---
  startMusic() {
    if (this.musicPlaying || this.muted) return;
    this.init();
    this.musicPlaying = true;

    // Cozy Stardew Carnival Theme Melody (C Major / G Major friendly progression)
    // Format: [Frequency, Duration (beats), BassNoteFreq]
    const melody = [
      // Measure 1
      [523.25, 1, 130.81], [659.25, 1, 261.63], [783.99, 1, 261.63],
      // Measure 2
      [880.00, 2, 174.61], [783.99, 1, 349.23],
      // Measure 3
      [659.25, 1, 130.81], [587.33, 1, 261.63], [523.25, 1, 261.63],
      // Measure 4
      [587.33, 2, 196.00], [0, 1, 392.00],
      // Measure 5
      [659.25, 1, 164.81], [783.99, 1, 329.63], [880.00, 1, 329.63],
      // Measure 6
      [1046.50, 2, 220.00], [880.00, 1, 440.00],
      // Measure 7
      [783.99, 1.5, 196.00], [659.25, 1.5, 392.00],
      // Measure 8
      [523.25, 3, 130.81]
    ];

    let noteIdx = 0;
    const beatDurationMs = 380; // 3/4 waltz pace

    const playNextNote = () => {
      if (!this.musicPlaying || this.muted) return;

      const [freq, beats, bassFreq] = melody[noteIdx];
      const durSeconds = (beats * beatDurationMs) / 1000;

      // Play lead melody (flute / music-box style sine wave)
      if (freq > 0) {
        this.playTone(freq, 'sine', durSeconds * 0.9, 0.06, 0.001);
        // Harmony chime
        this.playTone(freq * 0.5, 'triangle', durSeconds * 0.8, 0.03, 0.001);
      }

      // Play bass oom-pah-pah accompaniment
      if (bassFreq > 0) {
        this.playTone(bassFreq, 'triangle', 0.25, 0.05, 0.001);
      }

      noteIdx = (noteIdx + 1) % melody.length;
      this.musicTimer = setTimeout(playNextNote, beats * beatDurationMs);
    };

    playNextNote();
  }

  stopMusic() {
    this.musicPlaying = false;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

window.sound = new SoundController();
