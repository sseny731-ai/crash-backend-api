export function randomCrashPoint(): number {
  const r = Math.random();

  if (r < 0.5) return Number((1 + Math.random() * 2).toFixed(2));
  if (r < 0.8) return Number((3 + Math.random() * 7).toFixed(2));
  if (r < 0.95) return Number((10 + Math.random() * 40).toFixed(2));

  return Number((50 + Math.random() * 150).toFixed(2));
}