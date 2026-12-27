import type { Suit } from '../cards';
import { fitPoints } from '../evaluation';
import type { Position } from './bidding';
import type { HandFacts } from './hand-facts';
import { MAJORS } from './strain';
import { SUITS } from '../cards';

/** The table together with the own hand: everything a player may base a call on. */
export interface View extends Position {
  readonly hand: HandFacts;
  /** High-card points. */
  readonly f: number;
  /** High-card and length points. */
  readonly fl: number;
  /** Points in support of the partner's suit; `fl` while the partner has shown none. */
  readonly fv: number;
  readonly balanced: boolean;
  /** Own number of cards in a suit. */
  readonly len: (suit: Suit | undefined) => number;
  /** Quality of the own suit. */
  readonly quality: (suit: Suit | undefined) => number;
  /** Whether the hand stops a suit. */
  readonly stops: (suit: Suit | undefined) => boolean;
  /** Points if this suit became trumps; `fl` if there is no such suit. */
  readonly fvIn: (suit: Suit | undefined) => number;
  /** Own cards plus those the partner has promised. */
  readonly common: (suit: Suit) => number;
  /** Suits that no opponent has shown. */
  readonly freeSuits: readonly Suit[];
  /** Major suits nobody else has shown. */
  readonly unbidMajors: readonly Suit[];
}

/**
 * Combines the public position with a hand.
 *
 * @param position - The table from the player's seat.
 * @param hand - The player's own cards.
 * @returns The view the rules are evaluated on.
 */
export function viewOf(position: Position, hand: HandFacts): View {
  const partnerLength = position.partnerKnown.minLength;
  const fvIn = (suit: Suit | undefined) =>
    suit ? fitPoints(hand, suit, partnerLength[suit]) : hand.lengthPoints;
  return {
    ...position,
    hand,
    f: hand.highCardPoints,
    fl: hand.lengthPoints,
    fv: fvIn(position.partner),
    balanced: hand.balanced,
    len: (suit) => (suit ? hand.lengths[suit] : 0),
    quality: (suit) => (suit ? hand.quality[suit] : 0),
    stops: (suit) => !!suit && hand.stopped[suit],
    fvIn,
    common: (suit) => hand.lengths[suit] + partnerLength[suit],
    freeSuits: SUITS.filter((suit) => !position.theirSuits.has(suit)),
    unbidMajors: MAJORS.filter(
      (suit) => !position.theirSuits.has(suit) && suit !== position.partner,
    ),
  };
}
