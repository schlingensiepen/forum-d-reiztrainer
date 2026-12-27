import { expect, test } from 'vitest';
import { evaluate, fitPoints } from '../../src/core/evaluation';
import { hand } from './notation';

test.each([
  ['♠84 ♥AKB972 ♦D6 ♣K73', 13, 15],
  ['♠AK1073 ♥D104 ♦B10 ♣A85', 14, 15],
  ['♠B5 ♥63 ♦A9742 ♣B1062', 6, 7],
  ['♠1032 ♥B1083 ♦B10642 ♣3', 2, 2],
])('%s has %i high-card and %i length points', (text, highCardPoints, lengthPoints) => {
  expect(evaluate(hand(text))).toMatchObject({ highCardPoints, lengthPoints });
});

test('lengths are counted per suit', () => {
  expect(evaluate(hand('♠84 ♥AKB972 ♦D6 ♣K73')).lengths).toEqual({
    spades: 2,
    hearts: 6,
    diamonds: 2,
    clubs: 3,
  });
});

test.each([
  ['ninth trump, doubleton and long side suit', '♠AK1073 ♥D104 ♦B10 ♣A85', 'hearts', 6, 18],
  ['eight trumps add nothing', '♠AK1073 ♥D104 ♦B10 ♣A85', 'hearts', 5, 16],
  ['no length points in the trump suit', '♠84 ♥AKB972 ♦D6 ♣K73', 'hearts', 3, 17],
  ['tenth trump, also in a minor suit', '♠84 ♥D73 ♦K6 ♣AKB972', 'clubs', 4, 18],
  ['void and singleton', '♠ ♥A9765 ♦K8652 ♣743', 'hearts', 3, 11],
  ['singleton counts 2', '♠7 ♥A976 ♦K862 ♣7432', 'hearts', 4, 9],
] as const)('fit points: %s', (_, text, trump, partnerLength, expected) => {
  expect(fitPoints(evaluate(hand(text)), trump, partnerLength)).toBe(expected);
});
