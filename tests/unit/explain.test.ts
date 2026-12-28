import { expect, test } from 'vitest';
import { ALL_BIDS, isLegal, type Call } from '../../src/core/auction';
import { fitParts, fitPoints } from '../../src/core/evaluation';
import { mismatch, nearestAlternative, objectionTo } from '../../src/core/explain';
import { createRound } from '../../src/core/round';
import { positionOf, type Bidding } from '../../src/core/rules/bidding';
import { tableMeaning } from '../../src/core/rules/decide';
import { handFacts } from '../../src/core/rules/hand-facts';
import { NO_MEANING } from '../../src/core/rules/meaning';
import { sameCall } from '../../src/core/rules/strain';
import { TABLES } from '../../src/core/rules/tables';
import { SEATS, type Seat } from '../../src/core/seats';
import { callText, shapeName } from '../../src/i18n/bridge.de';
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
    value: 3,
  });
  expect(mismatch(meaning({ maxLength: { ...maxLength, spades: 4 } }), facts)).toEqual({
    type: 'too-long',
    suit: 'spades',
    length: 4,
    value: 5,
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
  expect(explain('1♥')).toBe(
    '1♥ verspricht mindestens 5 Cœurs. Du hast nur 2. Dein Partner würde sich auf Karten verlassen, die du nicht hast.',
  );
  expect(explain('1SA')).toBe(
    '1 SA zeigt ein gleichmäßiges Blatt. Deins hat die Verteilung 6-3-2-2 und ist ungleichmäßig. Dein Partner würde in jeder Farbe mit mindestens zwei Karten rechnen.',
  );
  expect(explain('P')).toBe(
    'Passe zeigt höchstens 12 FL. Dein Blatt hat 15 FL und ist dafür zu stark. Dein Partner würde dich für schwächer halten und könnte zu früh aufhören.',
  );
  expect(explain('7SA')).toBe(
    'Für 7 SA gibt es in dieser Lage keine Regel. Dein Partner wüsste nicht, was du ihm damit sagen willst.',
  );
});

test('names the values of the hand that led to a call', () => {
  const round = createRound({ ruleSet: 'D+', dealer: 'west', dealNumber: 15 });
  const texts = round.bidding.calls.map((_, index) => plain(explainCall(round, index).evidence));
  // ♠– ♥109832 ♦B103 ♣KB984 raises one heart.
  expect(texts).toContain(
    'Blatt von Ost: 12 FV (5 F, 3 für die Chicane in Pik, 1 für die Länge in Treff, 3 für 10 gemeinsame Trümpfe), 5 Cœurs.',
  );
});

test('every reason is a sentence or more, not a note', () => {
  for (const [id, reason] of Object.entries(ruleReasons)) {
    expect(reason.split(' ').length, id).toBeGreaterThan(12);
    expect(reason, id).toMatch(/\.$/);
  }
});

test('the parts of the points in support of a suit add up', () => {
  for (const { facts } of rounds) {
    for (const seat of SEATS) {
      const parts = fitParts(facts[seat], 'hearts', 4);
      const sum = [...parts.shortSuits, ...parts.longSuits].reduce((a, b) => a + b.points, 0);
      expect(parts.highCardPoints + sum + parts.trumpPoints).toBe(
        fitPoints(facts[seat], 'hearts', 4),
      );
    }
  }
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
  // Tables of "D plus" share some rules with the others, but no id stands for two rules.
  const rules = new Set(Object.values(TABLES).flat());
  const ids = [...rules].map((rule) => rule.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(Object.keys(ruleReasons).sort()).toEqual([...ids].sort());
});

test('names every distribution', () => {
  const names: [string, number[]][] = [
    ['gleichmäßig', [5, 3, 3, 2]],
    ['Einfärber', [6, 3, 2, 2]],
    ['Einfärber', [7, 3, 3, 0]],
    ['Zweifärber', [5, 4, 3, 1]],
    ['Zweifärber', [5, 5, 3, 0]],
    ['Dreifärber', [4, 4, 4, 1]],
    ['Dreifärber', [5, 4, 4, 0]],
  ];
  for (const [name, shape] of names) {
    expect(shapeName({ balanced: name === 'gleichmäßig', shape }), shape.join('-')).toBe(name);
  }
});
