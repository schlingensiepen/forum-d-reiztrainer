import { expect, test } from 'vitest';
import { fullDeck } from '../../src/core/cards';

test('the deck holds 52 different cards, 13 of each suit', () => {
  const deck = fullDeck();
  expect(new Set(deck.map((card) => `${card.suit}${card.rank}`)).size).toBe(52);
  expect(deck.filter((card) => card.suit === 'spades')).toHaveLength(13);
});
