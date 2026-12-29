/** Animates a DOM update with the browser's View Transitions; without support, or with reduced motion, just updates. */
export async function withViewTransition(update: () => void): Promise<void> {
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    update();
    return;
  }
  const transition = document.startViewTransition(update);
  transition.ready.catch(() => {}); // Rejects when a newer transition interrupts this one; the update still ran.
  await transition.finished;
}
