import type { Call, Strain } from '../auction';
import { sameSide, seatAfter } from '../seats';
import type { Position } from './bidding';
import type { Tag } from './meaning';
import { isBid, isGame, isMajor, rank } from './strain';
import { plusSituation } from './situation-plus';
import type { TableId } from './tables';

const isMinor = (strain: Strain): boolean => strain === 'clubs' || strain === 'diamonds';
const isPass = (call: Call | undefined): boolean => call?.type === 'pass';

/** Conventional calls of the partner that have a table of answers. */
const ANSWERS: readonly (readonly [Tag, TableId])[] = [
  ['ask-majors', 'STAY'],
  ['transfer', 'TRF'],
  ['pick-major', 'WAHL'],
  ['ask-key-cards', 'RK'],
  ['pass-or-correct', 'W3N'],
  ['new-minor', 'WNU'],
  ['fourth-suit', 'W4F'],
  ['stopper', 'R1f'],
  ['ask-strength', 'WWT'],
];

/** The bidding from the opening bid on, seen from the player whose turn it is. */
export interface Course {
  readonly entries: Position['bidding']['calls'];
  readonly opening: Extract<Call, { type: 'bid' }>;
  /** Call of the right-hand opponent. */
  readonly right: Call | undefined;
  /** Opening of one in a suit. */
  readonly oneOfSuit: boolean;
}

function conventions(position: Position, course: Course): TableId | undefined {
  const { entries, opening, right } = course;
  const { seat, partnerSeat } = position;
  if (!isPass(right)) return undefined;
  const mine = entries.findLast((entry) => entry.seat === seat);
  const partners = entries.findLast((entry) => entry.seat === partnerSeat);
  if (!partners) return undefined;
  if (!isPass(partners.call)) {
    const answer = ANSWERS.find(([tag]) => partners.meaning.tags.has(tag));
    if (answer) return answer[1];
    if (partners.meaning.tags.has('relay') && entries[0]?.seat === seat) {
      return isBid(opening, 2, 'clubs') ? 'W2C' : 'W2D';
    }
  }
  const left = entries.findLast((entry) => entry.seat === seatAfter(seat));
  if (!mine || !(left === undefined || isPass(left.call)) || partners.call.type !== 'bid') {
    return undefined;
  }
  if (mine.meaning.tags.has('ask-majors')) return 'RS';
  if (mine.meaning.tags.has('transfer')) return 'RT';
  if (mine.meaning.tags.has('relay')) {
    const answer = partners.call;
    if (isBid(opening, 2, 'clubs') && answer.level === 2 && isMajor(answer.strain)) return 'R2C';
    if (isBid(opening, 2, 'clubs') && answer.level === 3 && isMinor(answer.strain)) return 'R2Cm';
    if (isBid(answer, 2, 'notrump')) return 'A1N';
  }
  return undefined;
}

function firstResponse(position: Position, course: Course): TableId | undefined {
  const { opening, right, oneOfSuit } = course;
  const plus = position.bidding.ruleSet === 'D+';
  const oneNotrump = isBid(opening, 1, 'notrump');
  if (isPass(right)) {
    if (oneOfSuit) return isMajor(opening.strain) ? 'A1M' : 'A1m';
    if (oneNotrump || isBid(opening, 2, 'notrump')) return 'A1N';
    if (isBid(opening, 2, 'clubs')) return 'A2C';
    if (isBid(opening, 2, 'diamonds')) return 'A2D';
    if (opening.level === 2) return 'AWT';
    return isBid(opening, 3, 'notrump') ? 'A3N' : undefined;
  }
  if (right?.type === 'double') {
    if (oneOfSuit) return plus ? 'PK2' : 'K2';
    return oneNotrump ? 'A1N' : undefined;
  }
  if (right?.type !== 'bid') return undefined;
  if (oneOfSuit) {
    if (isBid(right, 1, 'notrump')) return plus ? 'PK3' : 'K3';
    return right.strain === 'notrump' ? undefined : plus ? 'PK1' : 'K1';
  }
  return oneNotrump ? overNotrump(position, right) : undefined;
}

/** The opponents have bid at the two level over 1NT of the partner. */
function overNotrump(position: Position, right: Call | undefined): TableId | undefined {
  if (right?.type !== 'bid' || right.level !== 2 || right.strain === 'notrump') return undefined;
  return position.bidding.ruleSet === 'D+' && right.strain !== 'clubs' ? 'PK4' : 'K4';
}

/** The responder's second call after an undisturbed opening of one in a suit. */
function respondersRebid(position: Position, course: Course): TableId | undefined {
  const { entries, opening, oneOfSuit } = course;
  const quiet = entries.every((entry, index) => index % 2 === 0 || isPass(entry.call));
  const response = entries[2];
  const rebid = entries[4];
  if (entries.length !== 6 || !oneOfSuit || !quiet || rebid?.call.type !== 'bid') return undefined;
  const belowGame = !isGame(rebid.call);
  if (response?.task === 'ANT-1UEBER1') {
    if (position.partnerMin < 16) return 'R1';
    return belowGame ? 'R1S' : undefined;
  }
  if (response?.task === 'ANT-2UEBER1' && belowGame) return 'R2';
  const cheapSuit =
    rebid.call.level === 2 && rank(rebid.call.strain) < rank(opening.strain) && rebid.jump === 0;
  return isBid(response?.call, 1, 'notrump') && cheapSuit ? 'R1N' : undefined;
}

function openersRebid(course: Course): TableId | undefined {
  const { entries, opening, right, oneOfSuit } = course;
  if (entries.length !== 4 || !isPass(right)) return undefined;
  const left = entries[1]?.call;
  const answer = entries[2]?.call;
  if (isBid(opening, 2, 'diamonds') && isPass(left) && isBid(answer, 2, 'notrump')) return 'W2Dn';
  if (!oneOfSuit) return undefined;
  if (left?.type === 'bid') {
    const suitOvercall = left.strain !== 'notrump' && left.level <= 2;
    return suitOvercall && isPass(answer) ? 'WB' : undefined;
  }
  if (!isPass(left) || answer?.type !== 'bid') return undefined;
  const { level, strain } = answer;
  if (strain === 'notrump') return level === 1 ? 'W1b' : level === 2 ? 'W1c' : undefined;
  if (strain === opening.strain) {
    if (isMajor(strain)) return level === 2 ? 'W1d' : undefined;
    return level <= 3 ? 'W1f' : undefined;
  }
  if (level === 1) return 'W1a';
  return level === 2 && rank(strain) < rank(opening.strain) ? 'W1e' : undefined;
}

function defence(position: Position, course: Course): TableId | undefined {
  const { entries, opening, right, oneOfSuit } = course;
  const plus = position.bidding.ruleSet === 'D+';
  const active = entries.filter((entry) => !isPass(entry.call));
  const ours = active.filter((entry) => sameSide(entry.seat, position.seat));
  const [first] = ours;
  if (!first) {
    const direct = entries.length === 1;
    const balancing = entries.length === 3 && active.length === 1;
    if (!direct && !balancing) return undefined;
    if (!oneOfSuit) return 'GH';
    return plus ? (direct ? 'PG' : 'PW') : 'G';
  }
  if (ours.length > 1 || first !== entries.at(-2)) return undefined;
  if (!['G', 'PG', 'PW', 'PS'].includes(first.table ?? '')) return undefined;
  const { call } = first;
  if (call.type === 'double') return isPass(right) || right?.type === 'redouble' ? 'GX' : 'GXB';
  if (call.type !== 'bid') return undefined;
  if (isBid(call, 1, 'notrump')) {
    if (isPass(right)) return 'A1N';
    return entries.length === 3 ? overNotrump(position, right) : undefined;
  }
  if (!isPass(right)) return undefined;
  if (call.strain === 'notrump' || first.jump > 0) return undefined;
  if (call.level === 1) return plus ? 'PGA1' : 'GA1';
  if (call.level === 2 && !isMajor(call.strain)) return 'GA2';
  return isBid(call, 2, 'hearts') && isBid(opening, 1, 'spades') ? 'GA3' : undefined;
}

/**
 * Finds the rule table for the player whose turn it is.
 *
 * @param position - The table from the player's seat.
 * @returns The table, or undefined if the rules do not cover the situation.
 */
export function situationOf(position: Position): TableId | undefined {
  const { calls } = position.bidding;
  const start = calls.findIndex((entry) => entry.call.type === 'bid');
  const opener = calls[start];
  if (opener?.call.type !== 'bid') return 'E';
  const entries = calls.slice(start);
  const opening = opener.call;
  const course: Course = {
    entries,
    opening,
    right: entries.at(-1)?.call,
    oneOfSuit: opening.level === 1 && opening.strain !== 'notrump',
  };
  if (position.bidding.ruleSet === 'D+') {
    const plus = plusSituation(position, course);
    if (plus) return plus;
  }
  const convention = conventions(position, course);
  if (convention) return convention;
  if (opener.seat === position.seat) return openersRebid(course);
  if (opener.seat !== position.partnerSeat) return defence(position, course);
  if (entries.length === 2) return firstResponse(position, course);
  return respondersRebid(position, course);
}
