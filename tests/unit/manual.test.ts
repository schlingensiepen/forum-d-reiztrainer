import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { seatToCall, type Call } from '../../src/core/auction';
import {
  applyCall,
  positionOf,
  startBidding,
  type Bidding,
  type RuleSet,
} from '../../src/core/rules/bidding';
import { decide, tableInForce } from '../../src/core/rules/decide';
import { fallbackMeaning } from '../../src/core/rules/fallback';
import { handFacts } from '../../src/core/rules/hand-facts';
import { commonMeaning } from '../../src/core/rules/meaning';
import { situationOf } from '../../src/core/rules/situation';
import { meaningOf, rulesBehind } from '../../src/core/rules/table';
import { sameCall } from '../../src/core/rules/strain';
import { calls, hand, write } from './notation';

/** Adds a call of a player whose hand is not known. */
function addGiven(bidding: Bidding, call: Call): Bidding {
  const position = positionOf(bidding);
  const possible = rulesBehind(tableInForce(position), position, call);
  const first = possible[0]?.rule;
  const jump =
    call.type === 'bid' ? call.level - (position.bidIn(call.strain)?.level ?? call.level) : 0;
  return applyCall(bidding, {
    ...fallbackMeaning(position, call),
    ...(first && {
      meaning: commonMeaning(possible.map(({ rule, chosen }) => meaningOf(rule, position, chosen))),
      forcing: first.forcing,
    }),
    call,
    jump,
    ruleId: first?.id ?? '',
    task: first?.task ?? '',
    table: situationOf(position),
  });
}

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
