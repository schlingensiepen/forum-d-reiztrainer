import { expect, test } from 'vitest';
import { auctionResult, isFinished, seatToCall } from '../../src/core/auction';
import { SUITS } from '../../src/core/cards';
import { deal } from '../../src/core/deal';
import { applyCall, startBidding, type RuleSet } from '../../src/core/rules/bidding';
import { decide } from '../../src/core/rules/decide';
import { fitPoints, handFacts, type HandFacts } from '../../src/core/rules/hand-facts';
import type { Meaning } from '../../src/core/rules/meaning';
import { createRound, formatRoundId, parseRoundId, type RoundId } from '../../src/core/round';
import { callText } from '../../src/i18n/bridge.de';
import { SEATS, type Seat } from '../../src/core/seats';
import { hand } from './notation';
import { RARE_DEALS } from './rare-deals';

/** Names what a hand lacks to keep the promise of its own call. */
function brokenPromise(meaning: Meaning, facts: HandFacts): string | undefined {
  for (const suit of SUITS) {
    const length = facts.lengths[suit];
    if (length < meaning.minLength[suit] || length > meaning.maxLength[suit]) return suit;
  }
  if (meaning.balanced && !facts.balanced) return 'balanced';
  const { F, FL, FV } = meaning.points;
  const outside = (value: number, range = [0, 40] as readonly [number, number]) =>
    value < range[0] || value > range[1];
  if (outside(facts.highCardPoints, F)) return 'F';
  if (outside(facts.lengthPoints, FL)) return 'FL';
  const { fit } = meaning;
  if (fit && outside(fitPoints(facts, fit.trump, fit.partnerLength), FV)) return 'FV';
  return undefined;
}

test.each(['D', 'D+'] as const)(
  'in %s every hand gets one honest call and the bidding ends',
  (ruleSet: RuleSet) => {
    const broken: string[] = [];
    for (let number = 0; number < 4000; number++) {
      const hands = deal(number);
      const facts = Object.fromEntries(
        SEATS.map((seat) => [seat, handFacts(hands[seat])]),
      ) as Record<Seat, HandFacts>;
      let bidding = startBidding(SEATS[number % 4] as Seat, ruleSet);
      while (!isFinished(bidding.auction)) {
        const seat = seatToCall(bidding.auction);
        const decision = decide(bidding, facts[seat]);
        const lack = brokenPromise(decision.meaning, facts[seat]);
        if (lack) broken.push(`${number} ${seat} ${decision.ruleId}: ${lack}`);
        bidding = applyCall(bidding, decision);
        expect(bidding.calls.length, `deal ${number}`).toBeLessThan(40);
      }
    }
    expect(broken).toEqual([]);
  },
);

test('the round of the approved design is bid as drawn', () => {
  const hands: Record<Seat, HandFacts> = {
    north: handFacts(hand('♠84 ♥AKB972 ♦D6 ♣K73')),
    east: handFacts(hand('♠D962 ♥85 ♦K853 ♣D94')),
    south: handFacts(hand('♠AK1073 ♥D104 ♦B10 ♣A85')),
    west: handFacts(hand('♠B5 ♥63 ♦A9742 ♣B1062')),
  };
  let bidding = startBidding('north', 'D');
  while (!isFinished(bidding.auction)) {
    bidding = applyCall(bidding, decide(bidding, hands[seatToCall(bidding.auction)]));
  }
  const words = bidding.calls.map(({ call }) =>
    call.type === 'bid' ? `${call.level} ${call.strain}` : call.type,
  );
  expect(words).toEqual([
    '1 hearts',
    'pass',
    '1 spades',
    'pass',
    '2 hearts',
    'pass',
    '4 hearts',
    'pass',
    'pass',
    'pass',
  ]);
  expect(auctionResult(bidding.auction)).toMatchObject({ declarer: 'north' });
});

/**
 * The file was checked call by call against a second, independent implementation of the rules.
 * After an intended change of a rule, look at the differences and update it with `vitest -u`.
 */
test('bids known deals as recorded', async () => {
  const lines = (['D', 'D+'] as const).flatMap((ruleSet) =>
    [...Array(200).keys(), ...RARE_DEALS[ruleSet]].map((dealNumber) => {
      const { id, bidding } = createRound({
        ruleSet,
        dealer: SEATS[dealNumber % 4] as Seat,
        dealNumber,
      });
      const words = bidding.calls.map(({ call, ruleId }) => `${callText(call)}[${ruleId}]`);
      return `${formatRoundId(id)}: ${words.join(' ').replaceAll('\u00a0', '')}\n`;
    }),
  );
  await expect(lines.join('')).toMatchFileSnapshot('./recorded-auctions.txt');
});

const bids = (id: string): string => {
  const { bidding } = createRound(parseRoundId(id) as RoundId);
  return bidding.calls.map(({ call }) => callText(call).replaceAll('\u00a0', '')).join(' ');
};

test('responder asks with a new minor instead of jumping to game', () => {
  expect(bids('D-W-1067')).toContain('1♦ Passe 1♠ Passe 1SA Passe 2♣');
});
