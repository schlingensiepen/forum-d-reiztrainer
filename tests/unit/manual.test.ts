import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { seatToCall, type Call } from '../../src/core/auction';
import { startBidding, type RuleSet } from '../../src/core/rules/bidding';
import { decide } from '../../src/core/rules/decide';
import { handFacts } from '../../src/core/rules/hand-facts';
import { sameCall } from '../../src/core/rules/strain';
import { addGiven } from './given';
import { calls, hand, write } from './notation';

const manual = readFileSync('handbuch.html', 'utf8');
const examples = [...manual.matchAll(/<\w+[^>]*\sdata-hand="[^>]*>/g)].map(([tag]) => {
  const attribute = (name: string) => new RegExp(`data-${name}="([^"]*)"`).exec(tag)?.[1] ?? '';
  return {
    cards: attribute('hand'),
    auction: attribute('auction'),
    call: attribute('call'),
    ruleSet: (attribute('rules') || 'D') as RuleSet,
  };
});

test('the manual contains examples', () => expect(examples.length).toBeGreaterThan(20));

test.each(examples)('the manual bids like the trainer: $cards | $auction | $call', (example) => {
  const cards = hand(example.cards);
  expect(cards).toHaveLength(13);
  expect(write(cards)).toBe(example.cards);
  let bidding = startBidding('north', example.ruleSet);
  for (const call of example.auction ? calls(example.auction) : []) {
    bidding = addGiven(bidding, call);
  }
  const { call, ruleId } = decide(bidding, handFacts(cards));
  const expected = calls(example.call)[0] as Call;
  expect(
    sameCall(call, expected),
    `${seatToCall(bidding.auction)} bids ${JSON.stringify(call)} by ${ruleId}`,
  ).toBe(true);
});

test('every link inside the manual leads somewhere', () => {
  const ids = new Set([...manual.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id));
  const targets = [...manual.matchAll(/href="#([^"]+)"/g)].map(([, id]) => id);
  expect(targets.filter((id) => !ids.has(id))).toEqual([]);
  expect(targets.length).toBeGreaterThan(5);
});
