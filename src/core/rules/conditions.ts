import type { Suit } from '../cards';
import { SUITS } from '../cards';
import { MAJORS, rank } from './strain';
import type { View } from './view';

export { keyCards } from './fallback';

/** Whether the hand holds a major suit of at least this length. */
export const hasMajor = (view: View, length: number): boolean =>
  MAJORS.some((suit) => view.len(suit) >= length);

/** Whether the hand stops every suit except the partner's. */
export const stopsOthers = (view: View): boolean =>
  SUITS.every((suit) => suit === view.partner || view.stops(suit));

/** Whether the hand has three cards in every suit the opponents have not shown. */
export const supportsUnbid = (view: View): boolean =>
  view.freeSuits.every((suit) => view.len(suit) >= 3);

/** Whether the hand holds the queen of trumps. */
export const holdsTrumpQueen = (view: View): boolean =>
  !!view.trump && view.hand.ranks[view.trump].includes(12);

/** Whether a second suit leaves room to go back to the first one at the two level. */
export const isCheap = (view: View, suit: Suit): boolean =>
  !!view.own && rank(suit) < rank(view.own) && view.cheapestLevel(suit) === 2;

/** Whether the hand stops both suits that neither the player nor the partner has bid last. */
export const stopsSideSuits = (view: View): boolean =>
  SUITS.every((suit) => suit === view.own || suit === view.partner || view.stops(suit));

/** Whether the hand stops all suits the own side has not bid; notrump of the partner suffices. */
export const stopsUnbid = (view: View): boolean =>
  view.partnerBid?.strain === 'notrump' ||
  SUITS.every((suit) => view.ourSuits.has(suit) || view.stops(suit));

/** Whether the hand adds the stoppers the partner has not shown. */
export const stopsForNotrump = (view: View): boolean =>
  !!view.partnerBid &&
  SUITS.every(
    (suit) => suit === view.partner || suit === view.partnerBid?.strain || view.stops(suit),
  );

/** Whether a doubleton in an unbid suit is headed by an ace, king or queen. */
export const hasHonourInShortSuit = (view: View): boolean =>
  SUITS.some(
    (suit) =>
      suit !== view.own &&
      suit !== view.partner &&
      view.len(suit) === 2 &&
      (view.hand.ranks[suit][0] ?? 0) >= 12,
  );
