import {
  addCall,
  isLegal,
  lastBid,
  seatToCall,
  STRAINS,
  type Auction,
  type Bid,
  type Call,
  type Level,
  type Strain,
} from '../auction';
import { SUITS, type Suit } from '../cards';
import { SEATS, sameSide, seatAfter, type Seat } from '../seats';
import { addMeaning, NO_MEANING, type Meaning, type Tag } from './meaning';
import { isMajor, MAJORS, rank } from './strain';

/** The two rule sets of the trainer. */
export type RuleSet = 'D' | 'D+';

/**
 * What a call demands of the partner: nothing, a game bid with a good hand, one more bid,
 * one more bid from both, or bidding on until game is reached.
 */
export type Forcing = 'none' | 'invitational' | 'one-round' | 'self-forcing' | 'game';

/** A call together with what it means. */
export interface ExplainedCall {
  readonly call: Call;
  /** Rule that produced the call. */
  readonly ruleId: string;
  /** Kind of exercise this decision belongs to. */
  readonly task: string;
  /** Table in force, undefined if none covers the situation. */
  readonly table: string | undefined;
  readonly meaning: Meaning;
  readonly forcing: Forcing;
  /** Levels skipped by a bid; 0 for the cheapest one. */
  readonly jump: number;
  /** Suit chosen by the rule. */
  readonly suit?: Suit;
}

/** An auction with everything the players have told each other so far. */
export interface Bidding {
  readonly ruleSet: RuleSet;
  readonly auction: Auction;
  readonly calls: readonly (ExplainedCall & { readonly seat: Seat })[];
  readonly known: Readonly<Record<Seat, Meaning>>;
  /** Seats that must not pass at their next turn. */
  readonly forced: ReadonlySet<Seat>;
  /** Seats that owe a further bid of their own. */
  readonly owesBid: ReadonlySet<Seat>;
  /** Seats whose partner has just invited to game. */
  readonly invited: ReadonlySet<Seat>;
  /** Seats whose side has agreed to reach game. */
  readonly gameForced: ReadonlySet<Seat>;
}

/**
 * Starts the bidding of a round.
 *
 * @param dealer - Player who calls first.
 * @param ruleSet - Rule set for all four players.
 * @returns The empty bidding.
 */
export function startBidding(dealer: Seat, ruleSet: RuleSet): Bidding {
  return {
    ruleSet,
    auction: { dealer, calls: [] },
    calls: [],
    known: { north: NO_MEANING, east: NO_MEANING, south: NO_MEANING, west: NO_MEANING },
    forced: new Set(),
    owesBid: new Set(),
    invited: new Set(),
    gameForced: new Set(),
  };
}

const withSeat = (seats: ReadonlySet<Seat>, seat: Seat, member: boolean): Set<Seat> => {
  const result = new Set(seats);
  if (member) result.add(seat);
  else result.delete(seat);
  return result;
};

/**
 * Adds a call and updates what everybody knows.
 *
 * @param bidding - Bidding so far.
 * @param explained - Legal call of the player whose turn it is.
 * @returns The bidding including the call.
 */
export function applyCall(bidding: Bidding, explained: ExplainedCall): Bidding {
  const seat = seatToCall(bidding.auction);
  const partner = seatAfter(seat, 2);
  const { forcing, call } = explained;
  // Whoever has just called has done their duty; interference releases the next player.
  let forced = withSeat(bidding.forced, seat, false);
  if (call.type !== 'pass') forced = withSeat(forced, seatAfter(seat), false);
  const owesBid = withSeat(bidding.owesBid, seat, forcing === 'self-forcing');
  const demands = forcing === 'one-round' || forcing === 'self-forcing' || forcing === 'game';
  const known = addMeaning(bidding.known[seat], explained.meaning);
  // A suit bid naturally counts as shown even if it promises three cards only (one of a minor).
  const shown =
    call.type === 'bid' && call.strain !== 'notrump' && !explained.meaning.tags.has('artificial')
      ? [...new Set([...known.shown, call.strain])]
      : known.shown;
  return {
    ruleSet: bidding.ruleSet,
    auction: addCall(bidding.auction, call),
    calls: [...bidding.calls, { ...explained, seat }],
    known: { ...bidding.known, [seat]: { ...known, shown } },
    forced: withSeat(forced, partner, demands || owesBid.has(partner)),
    owesBid,
    invited: withSeat(bidding.invited, partner, forcing === 'invitational'),
    gameForced:
      forcing === 'game' ? new Set([...bidding.gameForced, seat, partner]) : bidding.gameForced,
  };
}

/** The table as the player whose turn it is sees it, without the own hand. */
export interface Position {
  readonly bidding: Bidding;
  readonly seat: Seat;
  readonly partnerSeat: Seat;
  /** Last suit the partner has shown naturally. */
  readonly partner: Suit | undefined;
  /** First suit the player has shown naturally. */
  readonly own: Suit | undefined;
  /** Last suit an opponent has shown naturally. */
  readonly theirs: Suit | undefined;
  /** First suit an opponent has shown naturally. */
  readonly theirOpening: Suit | undefined;
  /** The two lowest suits no opponent has shown. */
  readonly lowestFree: Suit | undefined;
  readonly nextFree: Suit | undefined;
  /** Major the opponents have not shown, once they have opened the other one. */
  readonly otherMajor: Suit | undefined;
  /** Only suit nobody has shown, once the three others have been bid. */
  readonly unnamed: Suit | undefined;
  /** Last suit of the own side that was shown naturally. */
  readonly trump: Suit | undefined;
  /** First suit the partner has shown naturally. */
  readonly opening: Suit | undefined;
  /** Last further suit the player has shown naturally. */
  readonly second: Suit | undefined;
  /** Only suit the own side has not bid, once it has bid the three others. */
  readonly fourth: Suit | undefined;
  /** Lowest minor suit the own side has not bid. */
  readonly unbidMinor: Suit | undefined;
  /** Suits the own side has shown naturally. */
  readonly ourSuits: ReadonlySet<Suit>;
  /** Whether the player must not pass. */
  readonly isForced: boolean;
  /** Last bid of the partner. */
  readonly partnerBid: Bid | undefined;
  readonly partnerKnown: Meaning;
  readonly partnerMin: number;
  readonly partnerMax: number;
  readonly ownMax: number;
  /** Level of the last bid, 0 before the opening. */
  readonly level: number;
  /** Suits shown by the opponents. */
  readonly theirSuits: ReadonlySet<Suit>;
  readonly lastBid: ReturnType<typeof lastBid>;
  /** Meaning of the last call of a seat. */
  readonly lastTags: (seat: Seat) => ReadonlySet<Tag>;
  readonly isLegal: (call: Call) => boolean;
  /** Cheapest bid in a strain, or a higher one if levels are skipped. */
  readonly bidIn: (strain: Strain, skip?: number) => Bid | undefined;
  /** Level of the cheapest bid in a strain, 9 if there is none. */
  readonly cheapestLevel: (strain: Strain | undefined) => number;
}

/**
 * Looks at the bidding from the seat that calls next.
 *
 * @param bidding - Unfinished bidding.
 * @returns The public facts for this player.
 */
export function positionOf(bidding: Bidding): Position {
  const seat = seatToCall(bidding.auction);
  const partnerSeat = seatAfter(seat, 2);
  const last = lastBid(bidding.auction);
  const naturalSuits = bidding.calls.flatMap(({ call, meaning, seat: caller }) =>
    call.type === 'bid' && call.strain !== 'notrump' && !meaning.tags.has('artificial')
      ? [{ caller, suit: call.strain }]
      : [],
  );
  const bidIn = (strain: Strain, skip = 0): Bid | undefined => {
    const cheapest = !last
      ? 1
      : rank(strain) > rank(last.bid.strain)
        ? last.bid.level
        : last.bid.level + 1;
    const level = cheapest + skip;
    return level <= 7 ? { type: 'bid', level: level as Level, strain } : undefined;
  };
  const known = bidding.known;
  const own = naturalSuits.find(({ caller }) => caller === seat)?.suit;
  const ourSuits = new Set(
    naturalSuits.flatMap(({ caller, suit }) => (sameSide(caller, seat) ? [suit] : [])),
  );
  const unbid = SUITS.filter((suit) => !ourSuits.has(suit));
  const theirSuits = new Set(
    SEATS.filter((other) => !sameSide(other, seat)).flatMap((other) => known[other].shown),
  );
  const [lowestFree, nextFree] = SUITS.filter((suit) => !theirSuits.has(suit));
  const theirOpening = naturalSuits.find(({ caller }) => !sameSide(caller, seat))?.suit;
  const unnamed = unbid.filter((suit) => !theirSuits.has(suit));
  return {
    bidding,
    seat,
    partnerSeat,
    partner: naturalSuits.findLast(({ caller }) => caller === partnerSeat)?.suit,
    own,
    opening: naturalSuits.find(({ caller }) => caller === partnerSeat)?.suit,
    second: naturalSuits.findLast(({ caller, suit }) => caller === seat && suit !== own)?.suit,
    fourth: unbid.length === 1 ? unbid[0] : undefined,
    unbidMinor: unbid.find((suit) => !isMajor(suit)),
    ourSuits,
    isForced: bidding.forced.has(seat),
    theirs: naturalSuits.findLast(({ caller }) => !sameSide(caller, seat))?.suit,
    theirOpening,
    lowestFree,
    nextFree,
    otherMajor: isMajor(theirOpening)
      ? MAJORS.find((suit) => suit !== theirOpening && !theirSuits.has(suit))
      : undefined,
    unnamed: unnamed.length === 1 ? unnamed[0] : undefined,
    trump: naturalSuits.findLast(({ caller }) => sameSide(caller, seat))?.suit,
    partnerBid: bidding.calls
      .filter((entry) => entry.seat === partnerSeat)
      .map((entry) => entry.call)
      .findLast((call) => call.type === 'bid'),
    partnerKnown: known[partnerSeat],
    partnerMin: known[partnerSeat].strength[0],
    partnerMax: known[partnerSeat].strength[1],
    ownMax: known[seat].strength[1],
    level: last?.bid.level ?? 0,
    theirSuits,
    lastBid: last,
    lastTags: (who) =>
      bidding.calls.findLast((entry) => entry.seat === who)?.meaning.tags ?? new Set(),
    isLegal: (call) => isLegal(bidding.auction, call),
    bidIn,
    cheapestLevel: (strain) => (strain && bidIn(strain)?.level) ?? 9,
  };
}

/** Order of bids: higher level first, then higher strain. */
export const bidValue = (bid: Bid | undefined): number =>
  bid ? bid.level * STRAINS.length + rank(bid.strain) : 99;
