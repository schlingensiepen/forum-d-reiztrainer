import { SUITS, type Card, type Rank, type Suit } from '../cards';
import { evaluate, fitPoints, type Evaluation } from '../evaluation';
import { perSuit } from './strain';

/** Suit quality from poor to solid. */
export const Quality = {
  poor: 0,
  acceptable: 1,
  good: 2,
  veryGood: 3,
  nearlySolid: 4,
  solid: 5,
} as const;

/** Everything the bidding rules ask about a hand. */
export interface HandFacts extends Evaluation {
  /** Ranks held in each suit. */
  readonly ranks: Readonly<Record<Suit, readonly Rank[]>>;
  /** Suit lengths in descending order. */
  readonly shape: readonly number[];
  /** 4-3-3-3, 4-4-3-2 or 5-3-3-2. */
  readonly balanced: boolean;
  /** Number of aces. */
  readonly aces: number;
  /** Quality of each suit, see {@link Quality}. */
  readonly quality: Readonly<Record<Suit, number>>;
  /** Suits in which the hand holds a stopper. */
  readonly stopped: Readonly<Record<Suit, boolean>>;
}

/** Kinds of distribution: balanced, or named after the number of suits with four or more cards. */
export const HAND_TYPES = ['balanced', 'oneSuited', 'twoSuited', 'threeSuited'] as const;
/** One of the {@link HAND_TYPES}. */
export type HandType = (typeof HAND_TYPES)[number];

/** The kind of a distribution. Every hand has exactly one. */
export function handType({ balanced, shape }: Pick<HandFacts, 'balanced' | 'shape'>): HandType {
  if (balanced) return 'balanced';
  const longSuits = shape.filter((length) => length >= 4).length;
  return longSuits === 1 ? 'oneSuited' : longSuits === 2 ? 'twoSuited' : 'threeSuited';
}

const BALANCED_SHAPES = ['4333', '4432', '5332'];

function qualityOf(ranks: readonly Rank[], points: number): number {
  const has = (rank: Rank) => ranks.includes(rank);
  const length = ranks.length;
  const top = [14, 13, 12].filter((rank) => has(rank as Rank)).length;
  const middle = has(11) || has(10);
  if (top === 3 && (has(11) || length >= 7)) return Quality.solid;
  if ((has(10) && top + Number(has(11)) >= 3) || (length >= 6 && top === 3)) {
    return Quality.nearlySolid;
  }
  if (top === 3 || (top >= 2 && (middle || length >= 7))) return Quality.veryGood;
  if (((has(14) || has(13)) && middle) || top >= 2 || (has(12) && has(11) && has(10))) {
    return Quality.good;
  }
  return points >= 3 ? Quality.acceptable : Quality.poor;
}

const isStopped = (ranks: readonly Rank[]): boolean =>
  ranks.includes(14) ||
  (ranks.includes(13) && ranks.length >= 2) ||
  (ranks.includes(12) && ranks.length >= 3) ||
  (ranks.includes(11) && ranks.length >= 4);

/**
 * Collects the facts about a hand once, so that the rules can ask for them cheaply.
 *
 * @param hand - Thirteen cards.
 * @returns The facts.
 */
export function handFacts(hand: readonly Card[]): HandFacts {
  const evaluation = evaluate(hand);
  const ranks = perSuit((suit) =>
    hand.filter((card) => card.suit === suit).map((card) => card.rank),
  );
  const shape = SUITS.map((suit) => evaluation.lengths[suit]).sort((a, b) => b - a);
  return {
    ...evaluation,
    ranks,
    shape,
    balanced: BALANCED_SHAPES.includes(shape.join('')),
    aces: hand.filter((card) => card.rank === 14).length,
    quality: perSuit((suit) => qualityOf(ranks[suit], evaluation.suitPoints[suit])),
    stopped: perSuit((suit) => isStopped(ranks[suit])),
  };
}

export { fitPoints };
