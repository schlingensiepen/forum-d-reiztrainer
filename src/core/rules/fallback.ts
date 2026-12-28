import type { Bid, Call, Level, Strain } from '../auction';
import { SUITS, type Suit } from '../cards';
import { sameSide } from '../seats';
import type { Forcing, Position } from './bidding';
import { NO_LIMIT, NO_MEANING, type Meaning } from './meaning';
import { GAME_LEVEL, isBid, isGame, isMajor, rank, sameCall } from './strain';
import type { View } from './view';

/** Points both hands need together for game. */
export const GAME_POINTS: Readonly<Record<Strain, number>> = {
  clubs: 29,
  diamonds: 29,
  hearts: 26,
  spades: 26,
  notrump: 25,
};
export const SMALL_SLAM_POINTS = 33;
const GRAND_SLAM_POINTS = 37;
const PASS: Call = { type: 'pass' };

/** Call and rule id of a decision that no table covers. */
export interface FallbackDecision {
  readonly call: Call;
  readonly ruleId: string;
}

const isOurs = (position: Position): boolean =>
  !!position.lastBid && sameSide(position.lastBid.seat, position.seat);

/** A bid in the opponents' suit is never meant as the contract, however high it is. */
const hasReachedGame = (position: Position): boolean => {
  const last = position.lastBid;
  return (
    isOurs(position) &&
    !!last &&
    isGame(last.bid) &&
    !(last.seat === position.partnerSeat && position.lastTags(last.seat).has('cue-bid'))
  );
};

const sideHasActed = (position: Position): boolean =>
  position.bidding.calls.some(
    ({ call, seat }) => call.type !== 'pass' && sameSide(seat, position.seat),
  );

/** Own key cards: aces and the king of trumps. */
export const keyCards = (view: View): number =>
  view.hand.aces + (view.trump && view.hand.ranks[view.trump].includes(13) ? 1 : 0);

function afterKeyCardAnswer(view: View, answer: Bid, trump: Suit): FallbackDecision {
  const own = keyCards(view);
  const possible = { clubs: [3, 0], diamonds: [4, 1], hearts: [2], spades: [2], notrump: [0] }[
    answer.strain
  ];
  const partner = possible.find((count) => count + own <= 5) ?? possible.at(-1) ?? 0;
  const missing = 5 - own - partner;
  if (missing >= 2) {
    const signOff = view.bidIn(trump);
    return { call: answer.strain === trump || !signOff ? PASS : signOff, ruleId: 'ALLG-RK5' };
  }
  const level = missing === 0 && view.fl + view.partnerMin >= GRAND_SLAM_POINTS ? 7 : 6;
  const slam: Bid = { type: 'bid', level, strain: trump };
  return { call: view.isLegal(slam) ? slam : PASS, ruleId: 'ALLG-RK6' };
}

/** Suits in which both hands are known to hold enough trumps. */
export function fits(view: View): { target: Strain; minor: Suit | undefined } {
  const candidates = SUITS.filter(
    (suit) =>
      (view.common(suit) >= 8 || (isMajor(suit) && view.len(suit) >= 6)) &&
      (!view.theirSuits.has(suit) || view.partnerKnown.minLength[suit] >= 4),
  );
  const pick = (suits: readonly Suit[]) =>
    [...suits].sort(
      (a, b) => view.common(b) - view.common(a) || view.len(b) - view.len(a) || rank(b) - rank(a),
    )[0];
  return {
    target: pick(candidates.filter((suit) => isMajor(suit))) ?? 'notrump',
    minor: pick(candidates.filter((suit) => !isMajor(suit))),
  };
}

/** Cheapest sensible bid of a player who must not pass. */
function forcedBid(view: View, target: Strain, minor: Suit | undefined): Call {
  const shown = view.partnerKnown.shown.filter((suit) => view.common(suit) >= 7);
  const candidates: Suit[] = [
    ...(target === 'notrump' ? [] : [target]),
    ...(minor ? [minor] : []),
    ...view.freeSuits.filter((suit) => view.len(suit) >= 6),
    ...[...shown].sort((a, b) => view.common(b) - view.common(a)),
  ];
  for (const suit of candidates) {
    const bid = view.bidIn(suit);
    if (bid && bid.level <= 4) return bid;
  }
  const notrump = view.bidIn('notrump');
  if (notrump && notrump.level <= 3) return notrump;
  const longest = [...view.freeSuits].sort(
    (a, b) => view.len(b) - view.len(a) || rank(b) - rank(a),
  )[0];
  return (longest && view.bidIn(longest)) ?? PASS;
}

/** A better contract than the own last bid, if one is certain and cheap. */
function correction(view: View, last: Bid, target: Strain): Bid | undefined {
  const { shown } = view.partnerKnown;
  const current = last.strain === 'notrump' ? 7.5 : view.common(last.strain);
  const pool = SUITS.filter(
    (suit) =>
      suit !== last.strain &&
      (shown.includes(suit) ||
        suit === target ||
        (view.len(suit) >= 6 && view.freeSuits.includes(suit))),
  );
  let best: Suit | undefined;
  let bestScore = current;
  for (const suit of pool) {
    // The partner's first suit is usually longer than promised.
    const score = view.common(suit) + (suit === shown[0] ? 0.5 : 0);
    if (score > bestScore) [best, bestScore] = [suit, score];
  }
  const bid = best && view.bidIn(best);
  if (!best || !bid || bid.level > 2) return undefined;
  return bid.level === last.level || view.common(best) >= current + 2 ? bid : undefined;
}

/**
 * Decides when no table line applies: adds the own strength to what the partner has
 * promised and bids game, invites or stops. Always yields exactly one legal call.
 *
 * @param view - The player's view.
 * @param tableUses4NT - Whether 4NT has another meaning in this situation.
 * @returns The call and the step that produced it.
 */
export function fallback(view: View, tableUses4NT: boolean): FallbackDecision {
  const { seat, partnerSeat, partnerMin, bidding, trump } = view;
  const last = view.lastBid;
  const ours = isOurs(view);
  const iAsked = view.lastTags(seat).has('ask-key-cards');

  if (iAsked && ours && trump && last?.bid.level === 5 && last.seat === partnerSeat) {
    return afterKeyCardAnswer(view, last.bid, trump);
  }
  if (!last || !sideHasActed(view)) return { call: PASS, ruleId: 'ALLG-P0' };

  const { target, minor } = fits(view);
  const strongest = Math.max(Math.min(view.partnerMax, NO_LIMIT - view.f), partnerMin);

  // Slam
  const partnerAsked = ours && view.lastTags(partnerSeat).has('ask-key-cards');
  if (last.bid.level < 6 && !partnerAsked && !iAsked) {
    const together = view.fl + partnerMin;
    if (trump && view.common(trump) >= 8 && (trump === target || trump === minor)) {
      const ask: Bid = { type: 'bid', level: 4, strain: 'notrump' };
      if (together >= SMALL_SLAM_POINTS && view.isLegal(ask) && !tableUses4NT) {
        return { call: ask, ruleId: 'ALLG-RKF' };
      }
    } else if (target === 'notrump' && together >= SMALL_SLAM_POINTS) {
      const level = together >= GRAND_SLAM_POINTS ? 7 : 6;
      const slam: Bid = { type: 'bid', level, strain: 'notrump' };
      if (view.isLegal(slam)) return { call: slam, ruleId: 'ALLG-SCHLEMM' };
    }
  }

  const game: Bid = { type: 'bid', level: GAME_LEVEL[target], strain: target };
  if (hasReachedGame(view)) {
    const improves = isBid(last.bid, 3, 'notrump') && target !== 'notrump' && view.isLegal(game);
    return improves ? { call: game, ruleId: 'ALLG-KORR' } : { call: PASS, ruleId: 'ALLG-ZIEL' };
  }

  // Game or invitation
  const invitation: Bid = { ...game, level: (game.level - 1) as Level };
  const needed = GAME_POINTS[target] - (target === 'notrump' ? view.fl : view.fvIn(target));
  const mustReachGame = bidding.gameForced.has(seat) && bidding.calls.at(-1)?.call.type === 'pass';
  if (needed <= partnerMin || mustReachGame) {
    if (view.isLegal(game)) return { call: game, ruleId: 'ALLG-VS' };
  } else if (bidding.invited.has(seat)) {
    if (needed <= (partnerMin + strongest) / 2 && view.isLegal(game)) {
      return { call: game, ruleId: 'ALLG-VS' };
    }
  } else if (
    needed <= Math.min(partnerMin + 3, strongest) &&
    view.isLegal(invitation) &&
    !bidding.calls.some((entry) => entry.seat === seat && sameCall(entry.call, invitation))
  ) {
    return { call: invitation, ruleId: 'ALLG-EINL' };
  }

  // No game in sight
  if (bidding.forced.has(seat)) {
    const call = forcedBid(view, target, minor);
    return { call, ruleId: call.type === 'pass' ? 'ALLG-STOP' : 'ALLG-ZWANG' };
  }
  if (ours && last.doubling === 'none') {
    const better = correction(view, last.bid, target);
    if (better) return { call: better, ruleId: 'ALLG-AUSB' };
  }
  return { call: PASS, ruleId: 'ALLG-STOP' };
}

/**
 * Tells what a call says that no table line covers. Depends on the bidding only, so that
 * every player at the table can work it out.
 *
 * @param position - The table before the call.
 * @param call - The call that was made.
 * @returns Meaning and forcing quality.
 */
export function fallbackMeaning(
  position: Position,
  call: Call,
): { readonly meaning: Meaning; readonly forcing: Forcing } {
  const { seat, bidding, partnerMin, partnerKnown } = position;
  const partnerMax = Math.max(position.partnerMax, partnerMin);
  const nothing = { meaning: NO_MEANING, forcing: 'none' } as const;
  if (call.type === 'pass') {
    if (!sideHasActed(position)) return nothing;
    const most = Math.max(0, 28 - partnerMin);
    return { meaning: { ...NO_MEANING, strength: [0, most] }, forcing: 'none' };
  }
  if (call.type !== 'bid') return nothing;
  const { level, strain } = call;
  if (isBid(call, 4, 'notrump')) {
    const tags = new Set(['ask-key-cards', 'artificial'] as const);
    return { meaning: { ...NO_MEANING, tags }, forcing: 'one-round' };
  }
  const forced = bidding.forced.has(seat) && !hasReachedGame(position);
  if (position.lastTags(seat).has('ask-key-cards') || (forced && level < 6)) return nothing;

  let meaning = NO_MEANING;
  if (strain !== 'notrump' && level >= GAME_LEVEL[strain] - 1) {
    const length = Math.max(
      0,
      Math.min(isMajor(strain) ? 6 : 8, 8 - partnerKnown.minLength[strain]),
    );
    meaning = {
      ...meaning,
      minLength: { ...meaning.minLength, [strain]: length },
      shown: length >= 4 ? [strain] : [],
    };
  }
  const withStrength = (min: number, max = NO_LIMIT): Meaning => ({
    ...meaning,
    strength: [Math.max(0, min), max],
  });
  const points = GAME_POINTS[strain];
  if (level >= 6) {
    const min = strain === 'notrump' ? SMALL_SLAM_POINTS - partnerMin : 0;
    return { meaning: withStrength(min), forcing: 'none' };
  }
  if (isGame(call)) {
    if (bidding.gameForced.has(seat) || hasReachedGame(position)) {
      return { meaning, forcing: 'none' };
    }
    const middle = (partnerMin + Math.min(partnerMax, NO_LIMIT)) / 2;
    const min = bidding.invited.has(seat) ? Math.ceil(points - middle) : points - partnerMin;
    return { meaning: withStrength(min), forcing: 'none' };
  }
  const invites = level === GAME_LEVEL[strain] - 1 && (isMajor(strain) || strain === 'notrump');
  if (!invites) return { meaning, forcing: 'none' };
  const min = Math.max(0, points - partnerMin - 3, points - Math.min(partnerMax, NO_LIMIT));
  return {
    meaning: withStrength(min, Math.max(min, points - 1 - partnerMin)),
    forcing: 'invitational',
  };
}
