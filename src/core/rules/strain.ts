import { STRAINS, type Bid, type Call, type Strain } from '../auction';
import { SUITS, type Suit } from '../cards';

/**
 * Position of a strain in the bridge ranking.
 *
 * @param strain - Suit or no-trump; undefined ranks below clubs.
 * @returns 0 for clubs up to 4 for no-trump, -1 for undefined.
 */
export const rank = (strain: Strain | undefined): number =>
  strain === undefined ? -1 : STRAINS.indexOf(strain);

/** The two major suits in ascending order. */
export const MAJORS: readonly Suit[] = ['hearts', 'spades'];
/** The two minor suits in ascending order. */
export const MINORS: readonly Suit[] = ['clubs', 'diamonds'];

/**
 * Checks for a major suit.
 *
 * @param strain - Suit or no-trump.
 * @returns True for hearts and spades.
 */
export const isMajor = (strain: Strain | undefined): boolean =>
  strain === 'hearts' || strain === 'spades';

/**
 * Checks whether a call is one particular bid.
 *
 * @param call - Call to check.
 * @param level - Wanted level.
 * @param strain - Wanted strain.
 * @returns True if the call is exactly this bid.
 */
export const isBid = (call: Call | undefined, level: number, strain: Strain | undefined): boolean =>
  call?.type === 'bid' && call.level === level && call.strain === strain;

/**
 * Compares two calls by value.
 *
 * @param a - First call.
 * @param b - Second call.
 * @returns True if both say the same.
 */
export const sameCall = (a: Call, b: Call): boolean =>
  a.type === 'bid' && b.type === 'bid'
    ? a.level === b.level && a.strain === b.strain
    : a.type === b.type;

/** Level at which a strain makes game. */
export const GAME_LEVEL: Readonly<Record<Strain, 3 | 4 | 5>> = {
  clubs: 5,
  diamonds: 5,
  hearts: 4,
  spades: 4,
  notrump: 3,
};

/**
 * Checks whether a bid reaches game.
 *
 * @param bid - Any bid.
 * @returns True for 3NT, four of a major, five of a minor and everything higher in the strain.
 */
export const isGame = (bid: Bid): boolean => bid.level >= GAME_LEVEL[bid.strain];

/**
 * Builds a value for each suit.
 *
 * @param value - Computes the value of one suit.
 * @returns The values by suit.
 */
export const perSuit = <T>(value: (suit: Suit) => T): Record<Suit, T> =>
  Object.fromEntries(SUITS.map((suit) => [suit, value(suit)])) as Record<Suit, T>;
