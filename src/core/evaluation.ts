import { SUITS, type Card, type Suit } from './cards';

/** What a player needs to know about a hand before the bidding starts. */
export interface Evaluation {
  /** Number of cards in each suit. */
  readonly lengths: Readonly<Record<Suit, number>>;
  /** High-card points in each suit. */
  readonly suitPoints: Readonly<Record<Suit, number>>;
  /** High-card points (F): ace 4, king 3, queen 2, jack 1. */
  readonly highCardPoints: number;
  /** High-card and length points (FL), valid while no fit is known. */
  readonly lengthPoints: number;
}

/** A suit needs this many high-card points before its length counts. */
const MIN_POINTS_FOR_LENGTH = 3;

const perSuit = (value: (suit: Suit) => number): Record<Suit, number> => ({
  clubs: value('clubs'),
  diamonds: value('diamonds'),
  hearts: value('hearts'),
  spades: value('spades'),
});

const lengthBonus = (length: number, points: number): number =>
  points >= MIN_POINTS_FOR_LENGTH ? Math.max(0, length - 4) : 0;

/**
 * Counts high-card points, length points and distribution of a hand.
 *
 * @param hand - Thirteen cards.
 * @returns The evaluation without regard to a fit.
 */
export function evaluate(hand: readonly Card[]): Evaluation {
  const lengths = perSuit((suit) => hand.filter((card) => card.suit === suit).length);
  const suitPoints = perSuit((suit) =>
    hand
      .filter((card) => card.suit === suit)
      .reduce((sum, card) => sum + Math.max(0, card.rank - 10), 0),
  );
  const highCardPoints = SUITS.reduce((sum, suit) => sum + suitPoints[suit], 0);
  const lengthPoints = SUITS.reduce(
    (sum, suit) => sum + lengthBonus(lengths[suit], suitPoints[suit]),
    highCardPoints,
  );
  return { lengths, suitPoints, highCardPoints, lengthPoints };
}

/** What a hand is worth in a trump suit, by source. */
export interface FitParts {
  readonly highCardPoints: number;
  /** Points for side suits with at most two cards. */
  readonly shortSuits: readonly { readonly suit: Suit; readonly points: number }[];
  /** Length points in side suits. */
  readonly longSuits: readonly { readonly suit: Suit; readonly points: number }[];
  /** Number of trumps in both hands as far as it is certain. */
  readonly commonLength: number;
  /** Points for the ninth and every further common trump. */
  readonly trumpPoints: number;
}

/** Splits the points of {@link fitPoints} by source. */
export function fitParts(evaluation: Evaluation, trump: Suit, partnerLength: number): FitParts {
  const side = (points: (suit: Suit) => number) =>
    SUITS.filter((suit) => suit !== trump)
      .map((suit) => ({ suit, points: points(suit) }))
      .filter((entry) => entry.points > 0);
  const commonLength = evaluation.lengths[trump] + partnerLength;
  return {
    highCardPoints: evaluation.highCardPoints,
    shortSuits: side((suit) => 3 - evaluation.lengths[suit]),
    longSuits: side((suit) => lengthBonus(evaluation.lengths[suit], evaluation.suitPoints[suit])),
    commonLength,
    trumpPoints: commonLength >= 9 ? commonLength - 7 : 0,
  };
}

/**
 * Counts high-card and distribution points (FV) once a fit has been found.
 *
 * Void 3, singleton 2, doubleton 1; length counts in side suits only. The ninth common trump
 * adds 2, every further one adds 1, in minor suits as well.
 *
 * @param evaluation - Evaluation of the player's own hand.
 * @param trump - The agreed suit.
 * @param partnerLength - Number of trumps the partner has promised.
 * @returns The value of the hand in this trump suit.
 */
export function fitPoints(evaluation: Evaluation, trump: Suit, partnerLength: number): number {
  const parts = fitParts(evaluation, trump, partnerLength);
  return [...parts.shortSuits, ...parts.longSuits].reduce(
    (sum, { points }) => sum + points,
    parts.highCardPoints + parts.trumpPoints,
  );
}
