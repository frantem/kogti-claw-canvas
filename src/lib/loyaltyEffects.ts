import confetti from "canvas-confetti";

const BRAND_COLORS = ["#D97861", "#E39A73", "#E8B088", "#D9A6A8", "#F6EFE6"];

/** Short "stamp" thud with a soft chime. Silent when the browser blocks audio. */
export function playStampSound(celebrate: boolean) {
  try {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return;
    const ctx: AudioContext = new Ctx();
    if (ctx.state === "suspended") void ctx.resume().catch(() => {});
    const t = ctx.currentTime;
    const tone = (freq: number, start: number, length: number, type: OscillatorType, peak: number, endFreq = freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t + start);
      osc.frequency.exponentialRampToValueAtTime(endFreq, t + start + length);
      gain.gain.setValueAtTime(0.0001, t + start);
      gain.gain.exponentialRampToValueAtTime(peak, t + start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + start + length);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t + start);
      osc.stop(t + start + length + 0.02);
    };
    tone(170, 0, 0.16, "sine", 0.5, 55);
    const chime = celebrate ? [784, 988, 1175, 1568] : [988, 1319];
    chime.forEach((freq, i) => tone(freq, 0.08 + i * 0.09, 0.5, "triangle", 0.12));
    window.setTimeout(() => void ctx.close().catch(() => {}), 1600);
  } catch {
    // audio is optional
  }
}

export function vibrate(celebrate: boolean) {
  try {
    navigator.vibrate?.(celebrate ? [40, 60, 40, 60, 120] : 45);
  } catch {
    // vibration is optional
  }
}

export function celebrate(big: boolean) {
  const base = { colors: BRAND_COLORS, disableForReducedMotion: true, zIndex: 60, scalar: 0.9 };
  confetti({ ...base, particleCount: big ? 140 : 90, spread: 80, startVelocity: 42, origin: { y: 0.55 } });
  window.setTimeout(() => {
    confetti({ ...base, particleCount: big ? 70 : 40, angle: 60, spread: 60, origin: { x: 0, y: 0.7 } });
    confetti({ ...base, particleCount: big ? 70 : 40, angle: 120, spread: 60, origin: { x: 1, y: 0.7 } });
  }, 260);
  if (big) {
    window.setTimeout(
      () => confetti({ ...base, particleCount: 120, spread: 120, startVelocity: 30, ticks: 260, origin: { y: 0.35 } }),
      700,
    );
  }
}
