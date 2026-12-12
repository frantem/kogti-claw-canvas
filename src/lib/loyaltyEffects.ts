import confetti from "canvas-confetti";

// Terracotta, peach, apricot, rose gold and gold from the KOGTI palette.
const BRAND_COLORS = ["#D97861", "#E39A73", "#E8B088", "#C08081", "#D9A6A8", "#E8C27A"];
const SPARKLE_COLORS = ["#E8C27A", "#F3DDA6", "#F6EFE6"];

/** When the falling stamp touches the card; the keyframes in tailwind.config.ts follow it. */
export const STAMP_IMPACT_MS = 300;

const between = (min: number, max: number) => min + Math.random() * (max - min);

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

/** Confetti and sparkles thrown from the stamp itself; no two bursts are the same. */
export function stampBurst(slot: Element | null) {
  const rect = slot?.getBoundingClientRect();
  const origin = rect
    ? { x: (rect.left + rect.width / 2) / window.innerWidth, y: (rect.top + rect.height / 2) / window.innerHeight }
    : { x: 0.5, y: 0.45 };
  const base = { disableForReducedMotion: true, zIndex: 60, origin };
  // Lean the burst towards the middle of the screen so it stays in view.
  const lean = (origin.x - 0.5) * 60;
  confetti({
    ...base,
    colors: BRAND_COLORS,
    shapes: ["circle", "square"],
    particleCount: Math.round(between(50, 75)),
    angle: 90 + lean + between(-14, 14),
    spread: between(70, 115),
    startVelocity: between(24, 34),
    gravity: between(0.8, 1.05),
    drift: between(-0.35, 0.35),
    ticks: 170,
    scalar: between(0.65, 0.9),
  });
  confetti({
    ...base,
    colors: SPARKLE_COLORS,
    shapes: ["star"],
    flat: true,
    particleCount: Math.round(between(14, 22)),
    spread: 360,
    startVelocity: between(11, 19),
    gravity: 0.35,
    decay: 0.92,
    ticks: 95,
    scalar: between(0.5, 0.8),
  });
}

/** The bigger shower for a visit that brings a discount. */
export function celebrate(big: boolean) {
  const base = { colors: BRAND_COLORS, disableForReducedMotion: true, zIndex: 60, scalar: 0.9 };
  const side = () => Math.round(between(big ? 55 : 30, big ? 80 : 45));
  confetti({ ...base, particleCount: side(), angle: between(52, 66), spread: between(50, 70), origin: { x: 0, y: 0.7 } });
  confetti({ ...base, particleCount: side(), angle: between(114, 128), spread: between(50, 70), origin: { x: 1, y: 0.7 } });
  if (big) {
    window.setTimeout(
      () =>
        confetti({
          ...base,
          colors: [...BRAND_COLORS, ...SPARKLE_COLORS],
          shapes: ["circle", "square", "star"],
          particleCount: Math.round(between(100, 140)),
          spread: between(110, 140),
          startVelocity: 30,
          ticks: 260,
          origin: { x: between(0.4, 0.6), y: 0.35 },
        }),
      450,
    );
  }
}

/** Everything the guest feels when the stamp lands: haptics, sound, confetti. */
export function playStampEffects(slot: Element | null, discount: number) {
  vibrate(discount > 0);
  playStampSound(discount > 0);
  stampBurst(slot);
  if (discount > 0) window.setTimeout(() => celebrate(discount >= 20), 380);
}
