import { expect, test } from 'vitest';
import {
  addCall,
  ALL_BIDS,
  auctionResult,
  isFinished,
  isLegal,
  nextDealer,
  seatToCall,
  type Auction,
  type Call,
} from '../../src/core/auction';
import { calls } from './notation';

const auction = (text: string, dealer: Auction['dealer'] = 'north'): Auction =>
  calls(text).reduce(addCall, { dealer, calls: [] } as Auction);
const only = (text: string): Call => calls(text)[0] as Call;

test('four passes end the round without a contract', () => {
  expect(isFinished(auction('P P P'))).toBe(false);
  expect(auctionResult(auction('P P P'))).toBeUndefined();
  expect(auctionResult(auction('P P P P'))).toEqual({ type: 'passed-out' });
});

test('three passes after a bid end the round', () => {
  expect(isFinished(auction('P P P 1♥ P P'))).toBe(false);
  expect(isFinished(auction('P P P 1♥ P P P'))).toBe(true);
  expect(isLegal(auction('1♥ P P P'), only('P'))).toBe(false);
});

test('the declarer is the first of the side to name the strain', () => {
  expect(auctionResult(auction('1♥ P 1♠ P 2♥ P 4♥ P P P'))).toEqual({
    type: 'contract',
    bid: only('4♥'),
    doubling: 'none',
    declarer: 'north',
  });
  // East named spades before North/South did, but plays for the other side.
  expect(auctionResult(auction('1♥ 1♠ X P 2♠ P 4♠ P P P'))).toMatchObject({ declarer: 'north' });
});

test.each([
  ['1♥ X P P P', 'doubled'],
  ['1♥ X XX P P P', 'redoubled'],
  ['1♥ X 2♥ P P P', 'none'],
])('%s ends %s', (text, doubling) => {
  expect(auctionResult(auction(text))).toMatchObject({ doubling });
});

test.each([
  ['1♥', '1♦', false],
  ['1♥', '1♥', false],
  ['1♥', '1♠', true],
  ['1♥', '1SA', true],
  ['1♥', '2♣', true],
  ['1♥', 'X', true],
  ['1♥ P', 'X', false],
  ['1♥ P P', 'X', true],
  ['1♥ X', 'XX', true],
  ['1♥ X P', 'XX', false],
  ['1♥ X P P', 'XX', true],
  ['1♥ X XX', 'X', false],
  ['1♥ X', 'X', false],
  ['1♥', 'XX', false],
  ['1♥ P', 'XX', false],
  ['1♥ X XX P', 'XX', false],
  ['P', 'X', false],
])('after %s the call %s is legal: %s', (before, call, legal) => {
  expect(isLegal(auction(before), only(call))).toBe(legal);
});

test('there are 35 bids, each higher than the one before', () => {
  expect(ALL_BIDS).toHaveLength(35);
  ALL_BIDS.slice(1).forEach((bid, index) => {
    const before: Auction = { dealer: 'north', calls: [ALL_BIDS[index] as Call] };
    expect(isLegal(before, bid)).toBe(true);
  });
});

test('an illegal call is rejected', () => {
  expect(() => addCall(auction('1♥'), only('1♣'))).toThrow('Illegal call');
});

test('turn and deal move clockwise', () => {
  expect(seatToCall(auction('P P', 'south'))).toBe('north');
  expect(nextDealer('west')).toBe('north');
});
