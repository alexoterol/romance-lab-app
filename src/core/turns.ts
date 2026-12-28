/** Recorre una lista a saltos, sin repetir ninguno hasta haber pasado por todos. */
export function atTurn<T>(list: readonly T[], turn: number, jump = 17): T {
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
  let step = jump;
  while (gcd(step, list.length) !== 1) step++;
  return list[(turn * step) % list.length]!;
}
