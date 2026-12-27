import { RANKS, SUITS, type Card } from './cards';
import { createRandom } from './random';
import type { Seat } from './seats';

/** The four hands of a round. */
export type Deal = Readonly<Record<Seat, readonly Card[]>>;

/** Highest deal number. */
export const MAX_DEAL_NUMBER = 2 ** 32 - 1;

/** Spades to clubs, each from ace to two. Changing this order changes every numbered deal. */
const ORDERED_DECK: readonly Card[] = [...SUITS]
  .reverse()
  .flatMap((suit) => [...RANKS].reverse().map((rank) => ({ suit, rank })));

/**
 * Deals the cards of a numbered deal. The same number always gives the same hands.
 *
 * @param dealNumber - Whole number from 0 to {@link MAX_DEAL_NUMBER}.
 * @returns Thirteen cards for each seat, sorted by suit and rank.
 */
export function deal(dealNumber: number): Deal {
  if (!Number.isInteger(dealNumber) || dealNumber < 0 || dealNumber > MAX_DEAL_NUMBER) {
    throw new RangeError(`Invalid deal number: ${dealNumber}`);
  }
  const random = createRandom(dealNumber);
  const order = ORDERED_DECK.map((_, index) => index);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor((random() * (i + 1)) / 2 ** 32);
    [order[i], order[j]] = [order[j] as number, order[i] as number];
  }
  const hand = (start: number) =>
    order
      .slice(start, start + 13)
      .sort((a, b) => a - b)
      .map((index) => ORDERED_DECK[index] as Card);
  return { north: hand(0), east: hand(13), south: hand(26), west: hand(39) };
}
