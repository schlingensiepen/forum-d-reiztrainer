import { expect, test } from 'vitest';
import { deal, MAX_DEAL_NUMBER } from '../../src/core/deal';
import { createRandom } from '../../src/core/random';
import { write } from './notation';

test.each([
  [1, [2693262067, 11749833, 2265367787]],
  [2, [3153583793, 1395857638, 1225337227]],
  [12345, [4207900869, 1317490944, 2079646450]],
  [4294967295, [3850105811, 813802916, 3073704848]],
])('the generator started with %i yields the reference numbers', (seed, expected) => {
  const random = createRandom(seed);
  expect([random(), random(), random()]).toEqual(expected);
});

test('deal 1 gives the reference hands', () => {
  const hands = deal(1);
  expect(write(hands.north)).toBe('♠84 ♥543 ♦B95 ♣KD1093');
  expect(write(hands.east)).toBe('♠B10763 ♥K ♦K10762 ♣84');
  expect(write(hands.south)).toBe('♠KD52 ♥DB1062 ♦43 ♣A6');
});

test('every deal hands out 52 different cards, 13 to each seat', () => {
  for (let number = 0; number < 2000; number++) {
    const hands = Object.values(deal(number));
    expect(hands.map((cards) => cards.length)).toEqual([13, 13, 13, 13]);
    expect(new Set(hands.flat().map((card) => `${card.suit}${card.rank}`)).size).toBe(52);
  }
});

test.each([-1, 1.5, MAX_DEAL_NUMBER + 1, NaN])('deal number %d is rejected', (number) => {
  expect(() => deal(number)).toThrow(RangeError);
});
