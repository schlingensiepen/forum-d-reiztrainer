import { expect, test } from 'vitest';
import { ALL_BIDS, isLegal, type Call } from '../../src/core/auction';
import { mismatch, nearestAlternative, objectionTo } from '../../src/core/explain';
import { createRound } from '../../src/core/round';
import { positionOf, type Bidding } from '../../src/core/rules/bidding';
import { tableMeaning } from '../../src/core/rules/decide';
import { handFacts } from '../../src/core/rules/hand-facts';
import { NO_MEANING } from '../../src/core/rules/meaning';
import { sameCall } from '../../src/core/rules/strain';
import { TABLES } from '../../src/core/rules/tables';
import { SEATS, type Seat } from '../../src/core/seats';
import { callText } from '../../src/i18n/bridge.de';
import { explainCall, explainWrongCall } from '../../src/i18n/explain.de';
import { ruleReasons } from '../../src/i18n/reasons.de';
import { calls, hand } from './notation';

const plain = (text: string | undefined) => text?.replaceAll('\u00a0', ' ');

const rounds = Array.from({ length: 600 }, (_, dealNumber) =>
  createRound({
    ruleSet: dealNumber % 2 ? 'D+' : 'D',
    dealer: SEATS[dealNumber % 4] as Seat,
    dealNumber,
  }),
);

test('names the promise a hand breaks', () => {
  const facts = handFacts(hand('♠AK1073 ♥D104 ♦B10 ♣A85')); // 14 F, 15 FL, 5-3-2-3
  const meaning = (change: object) => ({ ...NO_MEANING, ...change });
  expect(mismatch(NO_MEANING, facts)).toBeUndefined();
  expect(mismatch(meaning({ points: { FL: [15, 15] } }), facts)).toBeUndefined();
  expect(mismatch(meaning({ points: { FL: [6, 14] } }), facts)).toMatchObject({
    type: 'too-strong',
  });
  expect(mismatch(meaning({ points: { F: [15, 40] } }), facts)).toMatchObject({ type: 'too-weak' });
  const { minLength, maxLength } = NO_MEANING;
  expect(mismatch(meaning({ minLength: { ...minLength, hearts: 4 } }), facts)).toEqual({
    type: 'too-short',
    suit: 'hearts',
    length: 4,
  });
  expect(mismatch(meaning({ maxLength: { ...maxLength, spades: 4 } }), facts)).toEqual({
    type: 'too-long',
    suit: 'spades',
    length: 4,
  });
  expect(mismatch(meaning({ balanced: true }), facts)).toBeUndefined();
  const uneven = handFacts(hand('♠AK10732 ♥D104 ♦B ♣A85'));
  expect(mismatch(meaning({ balanced: true }), uneven)).toEqual({ type: 'unbalanced' });
});

test('explains wrong calls of South', () => {
  const round = createRound({ ruleSet: 'D', dealer: 'north', dealNumber: 101 });
  const index = round.bidding.calls.findIndex(({ seat }) => seat === 'south');
  const explain = (text: string) => plain(explainWrongCall(round, index, calls(text)[0] as Call));
  // ♠AKD1086 ♥K3 ♦B63 ♣63 opens one spade.
  expect(explain('1♥')).toBe('1♥ verspricht mindestens 5 Cœurs. Die hast du nicht.');
  expect(explain('1SA')).toBe('1 SA zeigt ein gleichmäßiges Blatt. Das hast du nicht.');
  expect(explain('P')).toBe('Passe zeigt höchstens 12 FL. Dafür ist dein Blatt zu stark.');
  expect(explain('7SA')).toBe('Für 7 SA gibt es in dieser Lage keine Regel.');
});

test('has an explanation for every call and every wrong answer', () => {
  for (const round of rounds) {
    round.bidding.calls.forEach((entry, index) => {
      const { reason, note, alternative } = explainCall(round, index);
      expect(reason).not.toMatch(/[{}]|undefined/);
      expect(!!note).toBe(entry.ruleId.startsWith('ALLG'));
      expect(alternative ?? '').not.toContain(`Nicht ${callText(entry.call)}:`);
      if (entry.seat !== 'south') return;
      const { auction } = round.steps[index] as Bidding;
      for (const bid of ALL_BIDS.filter((option) => isLegal(auction, option)).slice(0, 12)) {
        if (sameCall(bid, entry.call)) continue;
        expect(explainWrongCall(round, index, bid)).not.toMatch(/[{}]|undefined/);
      }
    });
  }
});

test('gives only objections that are true', () => {
  let count = 0;
  for (const round of rounds) {
    round.bidding.calls.forEach((entry, index) => {
      const before = round.steps[index] as Bidding;
      const facts = round.facts[entry.seat];
      const other = nearestAlternative(before, facts, entry);
      if (!other) return;
      count++;
      expect(isLegal(before.auction, other.call)).toBe(true);
      const meaning = tableMeaning(positionOf(before), other.call);
      if (other.objection.type === 'precedence') {
        expect(meaning && mismatch(meaning, facts)).toBeUndefined();
        expect(objectionTo(before, facts, other.call)).toEqual({ type: 'precedence' });
      }
    });
  }
  expect(count).toBeGreaterThan(1000);
});

test('every rule has a reason and every reason a rule', () => {
  const ids = Object.values(TABLES).flatMap((table) => table.map((rule) => rule.id));
  expect(new Set(ids).size).toBe(ids.length);
  expect(Object.keys(ruleReasons).sort()).toEqual([...ids].sort());
});
