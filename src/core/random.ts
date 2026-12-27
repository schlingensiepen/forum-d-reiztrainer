/**
 * Creates a repeatable random generator (mulberry32).
 *
 * The browser's own generator cannot be seeded, but a deal must be repeatable by its number.
 *
 * @param seed - Whole number from 0 to 2^32 - 1.
 * @returns A function that yields whole numbers from 0 to 2^32 - 1.
 */
export function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (t ^ (t >>> 14)) >>> 0;
  };
}
