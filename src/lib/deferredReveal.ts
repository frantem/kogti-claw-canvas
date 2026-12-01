// Lets navigation force every DeferredSection to mount at once, so anchor targets exist in the DOM.
let revealed = false;
const listeners = new Set<() => void>();

export const isDeferredRevealed = () => revealed;

export const revealDeferredSections = () => {
  if (revealed) return;
  revealed = true;
  listeners.forEach((listener) => listener());
};

export const subscribeDeferredReveal = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
