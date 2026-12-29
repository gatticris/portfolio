// The "2026, wrapped" box (or its small circle) sits over the page, and the mouse often crosses a project
// picture just to reach it. The picture's hover effects therefore wait until the mouse slows down on the
// picture, away from the box or circle. Without the Wrapped on the page they start at once.
const CHECK = 100; // ms between two looks at the mouse
const STILL = 10; // px: moved less than this since the last look = settled
const NEAR = 50; // px around the box or circle that don't count
const JUST_CLOSED = 1000; // ms after closing the box or the video: the picture under the mouse waits for it to move

/** Runs `start` once the mouse has settled on `el`; never, if it leaves first. */
export function whenSettled(el: HTMLElement, enter: PointerEvent, start: (e: PointerEvent) => void) {
  const root = document.querySelector<HTMLElement>('.wrapped');
  if (!root) return start(enter);
  let now = enter;
  let before = enter;
  let moved = Date.now() - Number(root.dataset.closedAt ?? 0) > JUST_CLOSED;
  const gap = (a: PointerEvent, b: PointerEvent) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  const move = (e: PointerEvent) => {
    now = e;
    if (gap(e, enter) > STILL) moved = true;
  };
  const stop = () => {
    window.clearInterval(timer);
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerleave', stop);
  };
  const timer = window.setInterval(() => {
    const target = root.querySelector(root.classList.contains('is-mini') ? '.wrapped__mini' : '.wrapped__card')!;
    const r = target.getBoundingClientRect();
    const near =
      now.clientX > r.left - NEAR &&
      now.clientX < r.right + NEAR &&
      now.clientY > r.top - NEAR &&
      now.clientY < r.bottom + NEAR;
    const settled = gap(now, before) < STILL;
    before = now;
    if (!settled || near || !moved) return;
    stop();
    start(now);
  }, CHECK);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerleave', stop);
}
