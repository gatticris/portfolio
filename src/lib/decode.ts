// Pixel "decode": on hover, the letters of a pixel title shuffle through random characters
// for a moment and then settle back into the real words, like an old pixel display.
// Only with a mouse, and never for visitors who ask for reduced motion.

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#%&*+=<>/';
const DURATION = 450; // ms for the whole word to settle

const running = new WeakSet<HTMLElement>();

/** Scrambles the text of each element and lets it settle from left to right. */
export function decode(els: HTMLElement[]) {
  els.forEach((el) => {
    if (running.has(el)) return;
    const text = el.textContent ?? '';
    if (!text.trim()) return;
    running.add(el);
    // Keep the word exactly as wide as it is, so the line never jumps.
    const width = el.getBoundingClientRect().width;
    el.style.display = 'inline-block';
    el.style.width = `${width}px`;
    el.style.whiteSpace = 'nowrap';
    const start = performance.now();
    let lastSwap = 0;
    const frame = (now: number) => {
      const t = Math.min((now - start) / DURATION, 1);
      if (now - lastSwap > 40 || t === 1) {
        lastSwap = now;
        // Each letter settles a little after the one before it.
        el.textContent = [...text]
          .map((c, i, all) =>
            c === ' ' || /[.,:;!?—–\-+]/.test(c) || t >= (i + 1) / all.length
              ? c
              : GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
          )
          .join('');
      }
      if (t < 1) requestAnimationFrame(frame);
      else {
        el.textContent = text;
        el.style.removeProperty('width');
        el.style.removeProperty('white-space');
        el.style.removeProperty('display');
        running.delete(el);
      }
    };
    requestAnimationFrame(frame);
  });
}

/**
 * Hovering a trigger decodes the elements inside it that match `target`
 * (or the trigger itself when no target is given).
 */
export function decodeOnHover(trigger: string, target?: string) {
  const mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!mouse || still) return;
  document.querySelectorAll<HTMLElement>(trigger).forEach((el) => {
    el.addEventListener('pointerenter', () =>
      decode(target ? [...el.querySelectorAll<HTMLElement>(target)] : [el]),
    );
  });
}
