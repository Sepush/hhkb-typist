let context: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined' || !('AudioContext' in window)) return null;
  if (!context) {
    context = new AudioContext();
  }
  if (context.state === 'suspended') {
    void context.resume();
  }
  return context;
}

function playTopre(kind: 'alpha' | 'space' | 'mod' | 'error' | 'release') {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const isSpace = kind === 'space';
  const isMod = kind === 'mod';

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  const baseFreq = kind === 'error' ? 340 : isSpace ? 112 : isMod ? 145 : 172;
  const freq = baseFreq * (0.95 + Math.random() * 0.1);
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.42, now + 0.045);

  const peak = kind === 'error' ? 0.045 : kind === 'release' ? 0.035 : 0.13;
  const duration = kind === 'release' ? 0.032 : 0.055;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peak, now + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.01);

  if (kind !== 'release') {
    const bufferSize = Math.floor(ctx.sampleRate * 0.018);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.22));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = kind === 'error' ? 1500 : 2300;
    filter.Q.value = 1.4;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.11;
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
  }
}

export const soundPlayer = {
  down(kind: 'alpha' | 'space' | 'mod' | 'error') {
    playTopre(kind);
  },
  up() {
    playTopre('release');
  },
};
