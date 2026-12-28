import { expect, test } from 'vitest';
import type { Call } from '../../src/core/auction';
import { startBidding, type RuleSet } from '../../src/core/rules/bidding';
import { decide } from '../../src/core/rules/decide';
import { handFacts } from '../../src/core/rules/hand-facts';
import { addGiven } from './given';
import { calls, hand } from './notation';

/** The rule sets, the calls so far, the hand of the next player and the call it must make. */
const CASES: [string, RuleSet, string, string, string][] = [
  ['both majors over a minor', 'D+', '1♦', '♠KD1073 ♥AB984 ♦5 ♣82', '2♦'],
  ['the other major and clubs', 'D+', '1♥', '♠AB1084 ♥3 ♦72 ♣KDB95', '2♥'],
  ['the two lowest free suits', 'D+', '1♠', '♠4 ♥82 ♦KD1063 ♣AB975', '2SA'],
  ['the other major and diamonds', 'D+', '1♥', '♠AB1084 ♥3 ♦KDB95 ♣72', '3♣'],
  ['no two-suiter in D', 'D', '1♦', '♠KD1073 ♥AB984 ♦5 ♣82', '1♠'],
  ['preference after both majors', 'D+', '1♦ 2♦ P', '♠84 ♥K73 ♦A962 ♣B1054', '2♥'],
  ['both majors against 1NT', 'D+', '1SA', '♠KD973 ♥AB84 ♦K5 ♣82', '2♣'],
  ['one long major against 1NT', 'D+', '1SA', '♠KDB973 ♥84 ♦A5 ♣B82', '2♦'],
  ['partner bids hearts to be corrected', 'D+', '1SA 2♦ P', '♠84 ♥73 ♦KB62 ♣D10854', '2♥'],
  ['a major and a minor against 1NT', 'D+', '1SA', '♠KD973 ♥84 ♦5 ♣AB982', '2♠'],
  ['support double shows three cards', 'D+', '1♦ P 1♥ 1♠', '♠84 ♥K73 ♦AKB62 ♣D85', 'X'],
  ['the raise shows four cards', 'D+', '1♦ P 1♥ 1♠', '♠84 ♥KD73 ♦AKB62 ♣85', '2♥'],
  ['weak hand bids 2NT for 3 clubs', 'D+', '1SA 2♠', '♠84 ♥73 ♦KB9862 ♣1074', '2SA'],
  ['opener completes the relay', 'D+', '1SA 2♠ 2SA P', '♠AB4 ♥KD73 ♦AD5 ♣B62', '3♣'],
  ['and responder names the suit', 'D+', '1SA 2♠ 2SA P 3♣ P', '♠84 ♥73 ♦KB9862 ♣1074', '3♦'],
  ['takeout double of a weak two', 'D+', '2♠', '♠4 ♥AB73 ♦KD84 ♣A962', 'X'],
  ['no cue bid above game in D+', 'D+', '1♥ 3♠', '♠4 ♥KB73 ♦AD84 ♣K962', '4♥'],
  ['no cue bid above game in D', 'D', '1♥ 2♠', '♠4 ♥KB73 ♦AD84 ♣A962', '3♠'],
];

test.each(CASES)('%s', (_name, ruleSet, auction, cards, expected) => {
  expect(hand(cards)).toHaveLength(13);
  let bidding = startBidding('north', ruleSet);
  for (const call of calls(auction)) bidding = addGiven(bidding, call);
  expect(decide(bidding, handFacts(hand(cards))).call).toEqual(calls(expected)[0] as Call);
});

test('says that 2♦ over 1♦ shows both majors, not diamonds', () => {
  const bidding = calls('1♦ 2♦').reduce(addGiven, startBidding('north', 'D+'));
  const meaning = bidding.calls[1]?.meaning;
  expect(meaning?.minLength.spades).toBe(5);
  expect(meaning?.minLength.hearts).toBe(5);
});
