/**
 * Lightweight Web Audio ambient chime/pad player for the memory book.
 * Fades in smoothly when the cover is opened and supports mute/unmute.
 */
class BookAudioController {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private loopTimer: number | null = null;
  private started = false;
  private muted = false;

  private ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playNote(freq: number, duration: number, delay = 0, gainPeak = 0.06) {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const noteGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.18);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(noteGain);
    noteGain.connect(master);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  private startChordLoop() {
    if (this.loopTimer !== null) return;
    // Gentle warm Fmaj7 -> Dm9 -> Bbmaj7 -> C6 arpeggio cycle
    const chords = [
      [174.61, 220.0, 261.63, 329.63],
      [146.83, 220.0, 261.63, 329.63],
      [116.54, 174.61, 220.0, 293.66],
      [130.81, 196.0, 261.63, 329.63],
    ];
    let step = 0;

    const triggerChord = () => {
      if (!this.ctx || this.muted) {
        step = (step + 1) % chords.length;
        return;
      }
      const notes = chords[step];
      notes.forEach((freq, idx) => {
        this.playNote(freq, 2.8, idx * 0.22, 0.045);
      });
      step = (step + 1) % chords.length;
    };

    triggerChord();
    this.loopTimer = window.setInterval(triggerChord, 3200);
  }

  public fadeIn(durationSec = 1.6) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    if (!this.started) {
      this.started = true;
      this.startChordLoop();
    }

    const targetGain = this.muted ? 0 : 0.7;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(targetGain, now + durationSec);
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(muted ? 0 : 0.7, now + 0.25);
  }

  public dispose() {
    if (this.loopTimer !== null) {
      clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
    }
    this.started = false;
  }
}

export const bookAudio = new BookAudioController();
