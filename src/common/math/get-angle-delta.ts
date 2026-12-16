// Shortest rotation in degrees from an angle to another, in [-180, 180[.
export function getAngleDelta(from: number, to: number) {
  return ((((to - from) % 360) + 540) % 360) - 180;
}
