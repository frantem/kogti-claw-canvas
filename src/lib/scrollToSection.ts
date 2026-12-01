import { revealDeferredSections } from "./deferredReveal";

const FIND_TIMEOUT_MS = 6000;
const SETTLE_MS = 4000;
const TICK_MS = 120;
const TOLERANCE_PX = 6;

let cancelCurrent: (() => void) | null = null;

/**
 * Scrolls to a page section by id. Sections on the home page mount lazily and
 * change height while images and data load, so this waits for the target to
 * exist and keeps re-aligning until the layout stops moving or the user
 * starts scrolling themselves.
 */
export function scrollToSection(id: string) {
  cancelCurrent?.();
  revealDeferredSections();

  const startedAt = performance.now();
  let foundAt: number | null = null;
  let lastScrollAt = 0;
  let stopped = false;

  const stop = () => {
    if (stopped) return;
    stopped = true;
    window.clearInterval(timer);
    userEvents.forEach((name) => window.removeEventListener(name, stop));
    window.removeEventListener("scroll", onScroll);
    if (cancelCurrent === stop) cancelCurrent = null;
  };
  const onScroll = () => {
    lastScrollAt = performance.now();
  };
  const userEvents = ["touchstart", "wheel", "keydown", "mousedown"] as const;

  const align = () => {
    const now = performance.now();
    const el = document.getElementById(id);
    if (!el) {
      if (now - startedAt > FIND_TIMEOUT_MS) stop();
      return;
    }
    if (foundAt === null) foundAt = now;
    if (now - foundAt > SETTLE_MS) {
      stop();
      return;
    }
    // Let a running smooth scroll finish before judging the position.
    if (now - lastScrollAt < TICK_MS) return;

    const offset = el.getBoundingClientRect().top;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const target = Math.max(0, Math.min(window.scrollY + offset, maxScroll));
    if (Math.abs(target - window.scrollY) > TOLERANCE_PX) {
      window.scrollTo({ top: target, behavior: "smooth" });
      lastScrollAt = now;
    }
  };

  userEvents.forEach((name) => window.addEventListener(name, stop, { passive: true }));
  window.addEventListener("scroll", onScroll, { passive: true });
  const timer = window.setInterval(align, TICK_MS);
  cancelCurrent = stop;
  // The tap that started this navigation must not cancel it.
  window.setTimeout(align, 0);
}
