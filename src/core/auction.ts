import { SUITS } from './cards';
import { sameSide, seatAfter, type Seat } from './seats';

/** Strains in ascending rank. */
export const STRAINS = [...SUITS, 'notrump'] as const;
/** A suit or no-trump. */
export type Strain = (typeof STRAINS)[number];
/** Level of a bid. */
export type Level = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** A bid that names a contract. */
export interface Bid {
  readonly type: 'bid';
  readonly level: Level;
  readonly strain: Strain;
}

/** Anything a player can say. */
export type Call =
  Bid | { readonly type: 'pass' } | { readonly type: 'double' } | { readonly type: 'redouble' };

/** State of a bid after a possible double. */
export type Doubling = 'none' | 'doubled' | 'redoubled';

/** Result of a finished auction. */
export type AuctionResult =
  | { readonly type: 'passed-out' }
  | {
      readonly type: 'contract';
      readonly bid: Bid;
      readonly doubling: Doubling;
      readonly declarer: Seat;
    };

/** An auction as it stands. Values never change; {@link addCall} returns a new one. */
export interface Auction {
  readonly dealer: Seat;
  readonly calls: readonly Call[];
}

/** The highest bid so far with its bidder. */
export interface LastBid {
  readonly bid: Bid;
  readonly seat: Seat;
  readonly doubling: Doubling;
}

const bidRank = (bid: Bid): number => bid.level * STRAINS.length + STRAINS.indexOf(bid.strain);

const seatOfCall = (auction: Auction, index: number): Seat => seatAfter(auction.dealer, index);

/**
 * Finds the bid that has to be overcalled.
 *
 * @param auction - Any auction.
 * @returns The last bid, its bidder and whether it is doubled; undefined before the opening.
 */
export function lastBid(auction: Auction): LastBid | undefined {
  let doubling: Doubling = 'none';
  for (let index = auction.calls.length - 1; index >= 0; index--) {
    const call = auction.calls[index] as Call;
    if (call.type === 'bid') return { bid: call, seat: seatOfCall(auction, index), doubling };
    if (call.type === 'redouble') doubling = 'redoubled';
    if (call.type === 'double' && doubling === 'none') doubling = 'doubled';
  }
  return undefined;
}

/**
 * Finds the player whose turn it is.
 *
 * @param auction - Unfinished auction.
 * @returns The seat that calls next.
 */
export function seatToCall(auction: Auction): Seat {
  return seatOfCall(auction, auction.calls.length);
}

/**
 * Checks whether the auction is over: four passes at the start or three after a bid.
 *
 * @param auction - Any auction.
 * @returns True if nobody may call any more.
 */
export function isFinished(auction: Auction): boolean {
  const needed = auction.calls.some((call) => call.type === 'bid') ? 3 : 4;
  return (
    auction.calls.length >= needed &&
    auction.calls.slice(-needed).every((call) => call.type === 'pass')
  );
}

/**
 * Checks a call against the laws of bridge.
 *
 * @param auction - Auction so far.
 * @param call - Call of the player whose turn it is.
 * @returns True if the call is allowed.
 */
export function isLegal(auction: Auction, call: Call): boolean {
  if (isFinished(auction)) return false;
  if (call.type === 'pass') return true;
  const last = lastBid(auction);
  if (call.type === 'bid') return !last || bidRank(call) > bidRank(last.bid);
  if (!last) return false;
  const ownBid = sameSide(last.seat, seatToCall(auction));
  return call.type === 'double'
    ? !ownBid && last.doubling === 'none'
    : ownBid && last.doubling === 'doubled';
}

/**
 * Adds a call.
 *
 * @param auction - Auction so far.
 * @param call - Legal call of the player whose turn it is.
 * @returns The auction including the call.
 */
export function addCall(auction: Auction, call: Call): Auction {
  if (!isLegal(auction, call)) throw new Error(`Illegal call: ${JSON.stringify(call)}`);
  return { ...auction, calls: [...auction.calls, call] };
}

/**
 * Determines contract and declarer. The declarer is the player of the winning side who
 * named the strain first.
 *
 * @param auction - Any auction.
 * @returns The result, or undefined while the auction is still running.
 */
export function auctionResult(auction: Auction): AuctionResult | undefined {
  if (!isFinished(auction)) return undefined;
  const last = lastBid(auction);
  if (!last) return { type: 'passed-out' };
  const first = auction.calls.findIndex(
    (call, index) =>
      call.type === 'bid' &&
      call.strain === last.bid.strain &&
      sameSide(seatOfCall(auction, index), last.seat),
  );
  return {
    type: 'contract',
    bid: last.bid,
    doubling: last.doubling,
    declarer: seatOfCall(auction, first),
  };
}

/**
 * Finds the dealer of the following round.
 *
 * @param dealer - Dealer of the current round, passed out or not.
 * @returns The next seat clockwise.
 */
export function nextDealer(dealer: Seat): Seat {
  return seatAfter(dealer);
}

/** All 35 bids in ascending order. */
export const ALL_BIDS: readonly Bid[] = ([1, 2, 3, 4, 5, 6, 7] as const).flatMap((level) =>
  STRAINS.map((strain): Bid => ({ type: 'bid', level, strain })),
);
