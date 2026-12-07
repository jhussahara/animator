// Trigonometry in degrees, for the extension's circles, arcs, and the
// sin/cos built-ins (Gleam's standard library has no trig functions).
export function sinDeg(d) {
  return Math.sin((d * Math.PI) / 180);
}

export function cosDeg(d) {
  return Math.cos((d * Math.PI) / 180);
}
