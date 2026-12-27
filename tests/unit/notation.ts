import type { Call, Level, Strain } from '../../src/core/auction';
import type { Card, Rank, Suit } from '../../src/core/cards';

const SUIT_OF: Record<string, Suit> = {
  '♠': 'spades',
  '♥': 'hearts',
  '♦': 'diamonds',
  '♣': 'clubs',
};
const RANK_OF: Record<string, Rank> = { A: 14, K: 13, D: 12, B: 11, '10': 10 };

/** Reads a hand in German notation, e.g. `♠84 ♥AKB972 ♦D6 ♣K73`. */
export const hand = (text: string): Card[] =>
  text.split(' ').flatMap((group) => {
    const suit = SUIT_OF[group.charAt(0)] as Suit;
    return (group.slice(1).match(/10|./g) ?? []).map((rank) => ({
      suit,
      rank: RANK_OF[rank] ?? (Number(rank) as Rank),
    }));
  });

/** Writes a hand in German notation. */
export const write = (cards: readonly Card[]): string =>
  Object.entries(SUIT_OF)
    .map(
      ([symbol, suit]) =>
        symbol +
        cards
          .filter((card) => card.suit === suit)
          .map((card) => Object.keys(RANK_OF).find((k) => RANK_OF[k] === card.rank) ?? card.rank)
          .join(''),
    )
    .join(' ');

/** Reads calls such as `1♥ P 2SA X XX`. */
export const calls = (text: string): Call[] =>
  text.split(' ').map((word): Call => {
    if (word === 'P') return { type: 'pass' };
    if (word === 'X') return { type: 'double' };
    if (word === 'XX') return { type: 'redouble' };
    const strain: Strain = SUIT_OF[word.slice(1)] ?? 'notrump';
    return { type: 'bid', level: Number(word.charAt(0)) as Level, strain };
  });
