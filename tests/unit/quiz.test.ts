import { meaningText, statementReason, statementText } from '../../src/i18n/bridge.de';
import { termsIn } from '../../src/i18n/glossary.de';
import { expect, test } from 'vitest';
import { SUITS } from '../../src/core/cards';
import { createQuiz, follows, isSolved, QUIZ_SIZE, quizAbout } from '../../src/core/quiz';
import { createRound, type Round } from '../../src/core/round';
import { NO_MEANING } from '../../src/core/rules/meaning';
import { SEATS, type Seat } from '../../src/core/seats';

const rounds: Round[] = Array.from({ length: 1500 }, (_, dealNumber) =>
  createRound({
    ruleSet: dealNumber % 2 ? 'D+' : 'D',
    dealer: SEATS[dealNumber % 4] as Seat,
    dealNumber,
  }),
);
const questions = rounds.flatMap((round) =>
  round.bidding.calls.map((entry, index) => ({
    round,
    entry,
    index,
    items: quizAbout(round.bidding, index, round.id.dealNumber, 'all'),
  })),
);
const asked = questions.filter(({ items }) => items.length > 0);

const oneHeart = {
  call: { type: 'bid', level: 1, strain: 'hearts' },
  forcing: 'none',
  meaning: {
    ...NO_MEANING,
    points: { FL: [12, 23] },
    minLength: { ...NO_MEANING.minLength, hearts: 5 },
  },
} as const;

test('knows what follows from a call', () => {
  expect(follows({ type: 'min-points', measure: 'FL', value: 12 }, oneHeart)).toBe(true);
  expect(follows({ type: 'min-points', measure: 'FL', value: 13 }, oneHeart)).toBe(false);
  expect(follows({ type: 'max-points', measure: 'FL', value: 23 }, oneHeart)).toBe(true);
  expect(follows({ type: 'max-points', measure: 'FL', value: 22 }, oneHeart)).toBe(false);
  // Length points only add: the upper limit in FL also holds for high cards alone.
  expect(follows({ type: 'max-points', measure: 'F', value: 23 }, oneHeart)).toBe(true);
  expect(follows({ type: 'min-length', suit: 'hearts', value: 5 }, oneHeart)).toBe(true);
  expect(follows({ type: 'min-length', suit: 'hearts', value: 6 }, oneHeart)).toBe(false);
  // Five hearts leave room for eight cards.
  expect(follows({ type: 'max-length', suit: 'spades', value: 8 }, oneHeart)).toBe(true);
  expect(follows({ type: 'max-length', suit: 'spades', value: 7 }, oneHeart)).toBe(false);
  expect(follows({ type: 'balanced' }, oneHeart)).toBe(false);
  expect(follows({ type: 'forcing' }, oneHeart)).toBe(false);
  expect(follows({ type: 'forcing' }, { ...oneHeart, forcing: 'one-round' })).toBe(true);
  expect(follows({ type: 'forcing' }, { ...oneHeart, forcing: 'invitational' })).toBe(false);
  expect(follows({ type: 'nothing-about', suit: 'hearts' }, oneHeart)).toBe(false);
});

test('a bid that shows a stopper does say something about its suit', () => {
  const shown = {
    call: { type: 'bid', level: 3, strain: 'spades' },
    forcing: 'one-round',
    meaning: { ...NO_MEANING, tags: new Set(['artificial', 'stopper'] as const) },
  } as const;
  expect(follows({ type: 'stopper', suit: 'spades' }, shown)).toBe(true);
  expect(follows({ type: 'stopper', suit: 'hearts' }, shown)).toBe(false);
  expect(follows({ type: 'nothing-about', suit: 'spades' }, shown)).toBe(false);
  const relay = { ...shown, meaning: { ...NO_MEANING, tags: new Set(['artificial'] as const) } };
  expect(follows({ type: 'nothing-about', suit: 'spades' }, relay)).toBe(true);
});

test('asks five different statements with at least one certain and one open', () => {
  expect(asked.length).toBeGreaterThan(1500);
  for (const { items, round } of asked) {
    const label = `deal ${round.id.dealNumber}`;
    expect(items, label).toHaveLength(QUIZ_SIZE);
    expect(new Set(items.map(({ statement }) => JSON.stringify(statement))).size, label).toBe(5);
    expect(
      items.some(({ certain }) => certain),
      label,
    ).toBe(true);
    expect(
      items.some(({ certain }) => !certain),
      label,
    ).toBe(true);
  }
});

test('never calls a statement certain that the real hand contradicts', () => {
  for (const { items, round, entry } of asked) {
    const hand = round.facts[entry.seat];
    for (const { statement, certain } of items) {
      if (!certain) continue;
      const label = `deal ${round.id.dealNumber}, ${entry.ruleId}: ${JSON.stringify(statement)}`;
      if (statement.type === 'min-length') {
        expect(hand.lengths[statement.suit], label).toBeGreaterThanOrEqual(statement.value);
      }
      if (statement.type === 'max-length') {
        expect(hand.lengths[statement.suit], label).toBeLessThanOrEqual(statement.value);
      }
      if (statement.type === 'stopper') {
        expect(hand.stopped[statement.suit], label).toBe(true);
      }
      if (statement.type === 'balanced') expect(hand.balanced, label).toBe(true);
      const value =
        'measure' in statement && statement.measure !== 'FV'
          ? { F: hand.highCardPoints, FL: hand.lengthPoints }[statement.measure]
          : undefined;
      if (value === undefined) continue;
      if (statement.type === 'min-points') {
        expect(value, label).toBeGreaterThanOrEqual(statement.value);
      }
      if (statement.type === 'max-points') {
        expect(value, label).toBeLessThanOrEqual(statement.value);
      }
    }
  }
});

test('asks only about other players and only about passes that tell something', () => {
  for (const { items, entry, index, round } of questions) {
    if (entry.seat === 'south') expect(items).toEqual([]);
    if (entry.call.type !== 'pass' || items.length === 0) continue;
    const before = round.bidding.calls.slice(0, index);
    const opening = before.findIndex(({ call }) => call.type === 'bid');
    expect(opening).toBeGreaterThanOrEqual(0);
    const passes = before
      .slice(opening)
      .filter(({ call, seat }) => seat === entry.seat && call.type === 'pass');
    expect(passes).toEqual([]);
  }
  const passes = asked.filter(({ entry }) => entry.call.type === 'pass');
  // A pass of one player does not use up the question about another one.
  const afterOtherPass = passes.filter(({ round, index }) => {
    const before = round.bidding.calls.slice(0, index);
    const opening = before.findIndex(({ call }) => call.type === 'bid');
    return before.slice(opening).some(({ call }) => call.type === 'pass');
  });
  expect(afterOtherPass.length).toBeGreaterThan(0);
});

test('can ask about the partner only, or not at all', () => {
  for (const { round, index, entry, items } of asked) {
    const ask = (mode: 'partner' | 'off') =>
      quizAbout(round.bidding, index, round.id.dealNumber, mode);
    expect(ask('off')).toEqual([]);
    expect(ask('partner')).toEqual(entry.seat === 'north' ? items : []);
  }
});

test('asks the same question again for the same seed', () => {
  expect(createQuiz(oneHeart, 7)).toEqual(createQuiz(oneHeart, 7));
  const variants = new Set(
    Array.from({ length: 20 }, (_, seed) => JSON.stringify(createQuiz(oneHeart, seed))),
  );
  expect(variants.size).toBeGreaterThan(10);
  for (const { items, entry, index, round } of asked.slice(0, 100)) {
    expect(items).toEqual(createQuiz(entry, round.id.dealNumber + 7919 * (index + 1)));
  }
});

test('is solved only by exactly the certain statements', () => {
  const items = SUITS.map((suit, index) => ({
    statement: { type: 'min-length', suit, value: 4 } as const,
    certain: index < 2,
  }));
  expect(isSolved(items, [0, 1])).toBe(true);
  expect(isSolved(items, [0])).toBe(false);
  expect(isSolved(items, [0, 1, 2])).toBe(false);
  expect(isSolved(items, [])).toBe(false);
});

test('explains every statement and finds the technical terms in it', () => {
  for (let dealNumber = 0; dealNumber < 300; dealNumber++) {
    const round = createRound({ ruleSet: 'D', dealer: 'north', dealNumber });
    round.bidding.calls.forEach((entry, index) => {
      for (const item of quizAbout(round.bidding, index, dealNumber, 'all')) {
        const texts = [
          statementText(item.statement, entry.seat),
          statementReason(item, entry),
          meaningText(entry, true),
        ];
        for (const text of texts) expect(text).not.toMatch(/undefined|NaN|^$/);
        if (item.statement.type === 'forcing') {
          expect(texts[0]).toContain('forcierend');
          expect(termsIn(texts[0] ?? '').map(({ name }) => name)).toContain('forcierend');
        }
      }
    });
  }
});
