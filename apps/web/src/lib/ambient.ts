// Musique d'ambiance DOUCE générée dans le navigateur (Web Audio) : aucun fichier audio, donc aucun droit d'auteur,
// aucun poids à télécharger. Nappes calmes (accords Do maj7 → La m7 → Fa maj7 → Sol 6), basse très douce,
// et de petites notes cristallines aléatoires, le tout dans une réverbération.

/** Accords : [basse, puis 4 notes] en Hz. */
const CHORDS: number[][] = [
  [65.41, 261.63, 329.63, 392.0, 493.88],   // Cmaj7
  [55.0, 220.0, 261.63, 329.63, 392.0],     // Am7
  [87.31, 261.63, 329.63, 349.23, 440.0],   // Fmaj7
  [49.0, 196.0, 246.94, 293.66, 392.0],     // G6
];
const BELLS = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77]; // gamme pentatonique : toujours consonant
export const CHORD_SECONDS = 8;

/** Réverbération : bruit qui s'éteint progressivement. */
function impulse(ctx: BaseAudioContext, seconds: number, decay: number) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return buf;
}

/** Chaîne audio : filtre doux → (sec + réverbération) → volume général. Retourne l'entrée et le contrôle de volume. */
export function buildChain(ctx: BaseAudioContext) {
  const master = ctx.createGain();
  master.gain.value = 0;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 1800;
  filter.Q.value = 0.3;
  const dry = ctx.createGain(); dry.gain.value = 0.65;
  const wet = ctx.createGain(); wet.gain.value = 0.55;
  const verb = ctx.createConvolver(); verb.buffer = impulse(ctx, 3.5, 2.4);
  filter.connect(dry).connect(master);
  filter.connect(verb).connect(wet).connect(master);
  master.connect(ctx.destination);
  return { input: filter, master };
}

/** Programme un accord (et parfois une petite note) à l'instant `t` (secondes du contexte audio). */
export function scheduleChord(ctx: BaseAudioContext, dest: AudioNode, t: number, index: number) {
  const chord = CHORDS[index % CHORDS.length];
  const len = CHORD_SECONDS + 3; // léger chevauchement avec l'accord suivant
  chord.forEach((freq, n) => {
    const isBass = n === 0;
    for (const detune of isBass ? [0] : [-6, 6]) {
      const osc = ctx.createOscillator();
      osc.type = isBass ? "sine" : "triangle";
      osc.frequency.value = freq;
      osc.detune.value = detune;
      const g = ctx.createGain();
      const peak = isBass ? 0.22 : 0.05;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + 3);
      g.gain.setValueAtTime(peak, t + len - 4);
      g.gain.linearRampToValueAtTime(0.0001, t + len);
      osc.connect(g).connect(dest);
      osc.start(t);
      osc.stop(t + len + 0.1);
    }
  });
  // 2 ou 3 petites notes cristallines par accord, à des moments irréguliers
  const bells = 2 + Math.floor(Math.random() * 2);
  for (let b = 0; b < bells; b++) {
    const at = t + 1.5 + Math.random() * (CHORD_SECONDS - 3);
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = BELLS[Math.floor(Math.random() * BELLS.length)];
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(0.07, at + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 3.2);
    osc.connect(g).connect(dest);
    osc.start(at);
    osc.stop(at + 3.4);
  }
}

const VOLUME = 0.8;

/** Lecteur temps réel : démarre en fondu, enchaîne les accords, s'arrête en fondu. */
export class AmbientPlayer {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private input: AudioNode | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private nextAt = 0;
  private index = 0;
  private stopTimer: ReturnType<typeof setTimeout> | null = null;

  get playing() { return !!this.timer; }

  async start() {
    if (this.stopTimer) { clearTimeout(this.stopTimer); this.stopTimer = null; }
    if (!this.ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
      const { input, master } = buildChain(this.ctx);
      this.input = input; this.master = master;
    }
    const ctx = this.ctx!;
    await ctx.resume();
    if (!this.timer) {
      this.nextAt = ctx.currentTime + 0.1;
      this.tick();
      this.timer = setInterval(() => this.tick(), 1000);
    }
    const g = this.master!.gain;
    g.cancelScheduledValues(ctx.currentTime);
    g.setValueAtTime(g.value, ctx.currentTime);
    g.linearRampToValueAtTime(VOLUME, ctx.currentTime + 2.5); // fondu d'entrée
  }

  /** Programme les accords avec 2 s d'avance, pour éviter tout « trou » même si l'onglet ralentit. */
  private tick() {
    const ctx = this.ctx!;
    while (this.nextAt < ctx.currentTime + 2) {
      scheduleChord(ctx, this.input!, this.nextAt, this.index++);
      this.nextAt += CHORD_SECONDS;
    }
  }

  stop() {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    const g = this.master.gain;
    g.cancelScheduledValues(ctx.currentTime);
    g.setValueAtTime(g.value, ctx.currentTime);
    g.linearRampToValueAtTime(0, ctx.currentTime + 1); // fondu de sortie
    // On libère le processeur audio une fois le silence atteint ; les notes déjà programmées sont jetées.
    this.stopTimer = setTimeout(() => { void ctx.close(); this.ctx = null; this.master = null; this.input = null; this.index = 0; }, 1300);
  }
}
