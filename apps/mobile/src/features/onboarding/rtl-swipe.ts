export function rtlSwipeStep(dx: number, dy: number, minimumDistance: number): -1 | 0 | 1 {
  const horizontalDistance = Math.abs(dx);
  if (horizontalDistance < minimumDistance || horizontalDistance <= Math.abs(dy)) return 0;
  // The next slide is to the left, so the finger moves right to reveal it.
  return dx > 0 ? 1 : -1;
}
