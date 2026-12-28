import { sameSide, seatAfter } from '../seats';
import type { Position } from './bidding';
import type { Tag } from './meaning';
import type { Course } from './situation';
import { isBid, isMajor } from './strain';
import type { TableId } from './tables';

/** Conventional calls of the partner that are answered whether or not they are doubled. */
const ANSWERS: readonly (readonly [Tag, TableId])[] = [
  ['two-suiter', 'PZ'],
  ['both-majors', 'PLC'],
  ['longer-major', 'PLL'],
  ['major-suiter', 'PLD'],
  ['ask-suiter', 'PLQ'],
  ['correct-major', 'PLM'],
  ['minor-suiter', 'PLX'],
  ['correct-minor', 'PLU'],
  ['lebensohl', 'PLB'],
];
/** Tables whose double asks the partner for a suit. */
const DOUBLES = ['G', 'PG', 'PS'];

/** Conventions of the own side. */
function conventions(position: Position, course: Course): TableId | undefined {
  const { entries, right } = course;
  const { seat, partnerSeat } = position;
  const mine = entries.findLast((entry) => entry.seat === seat);
  const partners = entries.findLast((entry) => entry.seat === partnerSeat);
  const quiet = right?.type === 'pass';
  if (!partners || (!quiet && right?.type !== 'double' && right?.type !== 'redouble')) {
    return undefined;
  }
  const { tags } = partners.meaning;
  const answer = ANSWERS.find(([tag]) => tags.has(tag));
  if (answer) return answer[1];
  if (quiet && tags.has('penalty')) return 'PST';
  if (partners.table === 'PLB') return mine?.table === 'PTX' ? 'PTR' : 'PKR';
  const asks = tags.has('takeout') || tags.has('snapdragon');
  return quiet && asks && mine && mine.call.type !== 'pass' ? 'PDB' : undefined;
}

/** The own side has opened. */
function openingSide(position: Position, course: Course): TableId | undefined {
  const { entries, opening, right, oneOfSuit } = course;
  const isOpener = entries[0]?.seat === position.seat;
  const artificial = !!entries.at(-1)?.meaning.tags.has('artificial');
  const strong = isBid(opening, 2, 'clubs') || isBid(opening, 2, 'diamonds');
  if (entries.length === 2 && !isOpener && right?.type !== 'pass') {
    if (strong) return 'PK7';
    if (opening.level === 2 && isMajor(opening.strain)) return 'PK8';
    if (oneOfSuit && entries[1]?.meaning.tags.has('two-suiter')) return 'PK5';
    if (isBid(opening, 1, 'notrump') && right?.type === 'bid') {
      if (right.level === 2 && artificial) return 'PK6';
      if (right.level === 2 && isMajor(right.strain)) return 'PKL';
    }
    return undefined;
  }
  if (!isOpener || entries.length !== 4) return undefined;
  const left = entries[1];
  const partners = entries[2];
  if (!left || !partners) return undefined;
  // The artificial opening must not be passed out when it was doubled.
  if (strong && partners.call.type === 'pass' && right?.type === 'pass') {
    return opening.strain === 'clubs' ? 'W2C' : 'W2D';
  }
  if (!oneOfSuit) return undefined;
  const overcalled =
    left.call.type === 'bid' &&
    left.call.strain !== 'notrump' &&
    !left.meaning.tags.has('artificial');
  if (overcalled && partners.call.type === 'double' && partners.meaning.tags.has('negative')) {
    return 'PWN';
  }
  if (overcalled && partners.call.type === 'pass' && right?.type === 'pass') {
    return left.call.type === 'bid' && left.call.level <= 2 ? 'PWB' : undefined;
  }
  if (partners.call.type !== 'bid') return undefined;
  const answer = partners.call;
  if (answer.level === 1 && answer.strain !== 'notrump') {
    if (right?.type === 'pass') return overcalled ? 'PWA' : undefined;
    return artificial ? undefined : 'PWS';
  }
  const raised = isMajor(opening.strain) && isBid(answer, 2, opening.strain);
  return overcalled && raised && right?.type === 'pass' ? 'PWH' : undefined;
}

/** The opponents have opened and the own side has only passed. */
function firstAction(course: Course): TableId | undefined {
  const { entries, opening, oneOfSuit } = course;
  const direct = entries.length === 1;
  const passedOut = entries.length === 3 && entries[2]?.call.type === 'pass';
  if (direct || passedOut) {
    if (oneOfSuit) return undefined;
    if (isBid(opening, 1, 'notrump')) return 'PML';
    if (opening.level === 2 && isMajor(opening.strain)) return 'PWT';
    if (isBid(opening, 2, 'clubs') || isBid(opening, 2, 'diamonds')) return 'PSK';
    return opening.strain !== 'notrump' && opening.level <= 4 ? 'PSP' : undefined;
  }
  const answer = entries[2]?.call;
  if (entries.length !== 3 || !oneOfSuit || answer?.type !== 'bid') return undefined;
  return answer.level <= 2 && !entries[2]?.meaning.tags.has('artificial') ? 'PS' : undefined;
}

function defence(position: Position, course: Course): TableId | undefined {
  const { entries, right } = course;
  const { seat, partnerSeat } = position;
  const ours = entries.filter((entry) => sameSide(entry.seat, seat) && entry.call.type !== 'pass');
  const [first] = ours;
  if (!first) return firstAction(course);
  const quiet = right?.type === 'pass';
  if (ours.length === 1 && first.seat === partnerSeat && first === entries.at(-2)) {
    const { call, table = '' } = first;
    if (call.type === 'double') {
      if (table === 'PWT') return quiet ? 'PTX' : undefined;
      if (table === 'PSP') return quiet ? 'PSX' : undefined;
      if (table === 'PW' && quiet) return 'PWX';
      if (!DOUBLES.includes(table)) return undefined;
      if (right?.type === 'redouble') return entries.length === 3 ? 'PXR' : undefined;
      return right?.type === 'bid' ? 'PXB' : undefined;
    }
    if (call.type !== 'bid') return undefined;
    if (table === 'PML' && call.level === 2 && isMajor(call.strain))
      return quiet ? 'PLO' : undefined;
    const natural = call.level === 1 && call.strain !== 'notrump';
    return natural && entries.length === 3 && right?.type === 'bid' && right.level <= 3
      ? 'PGB'
      : undefined;
  }
  if (first.seat !== seat || first.call.type !== 'double' || !quiet) return undefined;
  if (!DOUBLES.includes(first.table ?? '')) return undefined;
  const partners = entries.findLast((entry) => entry.seat === partnerSeat);
  if (ours.length === 1) {
    const left = entries.findLast((entry) => entry.seat === seatAfter(seat));
    return partners?.table === 'PXR' && left?.call.type === 'redouble' ? 'PXP' : undefined;
  }
  const weak = partners?.table === 'GX' && partners.call.type === 'bid' && partners.jump === 0;
  return weak &&
    partners.call.type === 'bid' &&
    partners.call.strain !== 'notrump' &&
    !partners.meaning.tags.has('artificial') &&
    ours.length === 2
    ? 'PDR'
    : undefined;
}

/**
 * Finds the rule table for situations that only the rule set "D plus" covers or treats differently.
 *
 * @param position - The table from the player's seat.
 * @param course - The bidding from the opening bid on.
 * @returns The table, or undefined if the common rules decide.
 */
export function plusSituation(position: Position, course: Course): TableId | undefined {
  const convention = conventions(position, course);
  if (convention) return convention;
  const opener = course.entries[0]?.seat;
  return opener && sameSide(opener, position.seat)
    ? openingSide(position, course)
    : defence(position, course);
}
