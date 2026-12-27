/** Suits in ascending bridge rank. */
export const SUITS = ['clubs', 'diamonds', 'hearts', 'spades'] as const;
/** One of the four suits. */
export type Suit = (typeof SUITS)[number];

/** Ranks in ascending order; 11 to 14 are jack, queen, king and ace. */
export const RANKS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14] as const;
/** Rank of a card. */
export type Rank = (typeof RANKS)[number];

/** A playing card. */
export interface Card {
  readonly suit: Suit;
  readonly rank: Rank;
}

/**
 * Builds the full deck.
 *
 * @returns 52 different cards in a fixed order.
 */
export function fullDeck(): readonly Card[] {
  return SUITS.flatMap((suit) => RANKS.map((rank) => ({ suit, rank })));
}
