import { isFinished, seatToCall, type Call } from '../auction';
import type { Deal } from '../deal';
import type { Seat } from '../seats';
import {
  applyCall,
  positionOf,
  startBidding,
  type Bidding,
  type ExplainedCall,
  type Position,
  type RuleSet,
} from './bidding';
import { fallback, fallbackMeaning } from './fallback';
import { handFacts, type HandFacts } from './hand-facts';
import { commonMeaning, type Meaning } from './meaning';
import { situationOf } from './situation';
import { firstMatch, meaningOf, rulesBehind, type RuleTable } from './table';
import { TABLES } from './tables';
import { viewOf } from './view';

const NO_TABLE: RuleTable = [];

/** Kinds of exercise for decisions made by the fallback, by rule id. */
const FALLBACK_TASKS: Readonly<Record<string, string>> = {
  'ALLG-RK5': 'SCHLEMM-ABSCHLUSS',
  'ALLG-RK6': 'SCHLEMM-ABSCHLUSS',
  'ALLG-RKF': 'SCHLEMM-FRAGE',
  'ALLG-SCHLEMM': 'SCHLEMM-SA',
  'ALLG-KORR': 'ALLG-VOLLSPIEL',
  'ALLG-VS': 'ALLG-VOLLSPIEL',
  'ALLG-EINL': 'ALLG-EINLADUNG',
  'ALLG-ZWANG': 'ALLG-ZWANG',
  'ALLG-AUSB': 'ALLG-AUSBESSERN',
};

/** The rules in force for the player whose turn it is; empty if none cover the situation. */
export function tableInForce(position: Position): RuleTable {
  const id = situationOf(position);
  return id ? TABLES[id] : NO_TABLE;
}

/** What a call says to everybody at the table, whoever made it for whatever reason. */
function publicMeaning(
  position: Position,
  table: RuleTable,
  call: Call,
  byRule: boolean,
): Pick<ExplainedCall, 'meaning' | 'forcing'> {
  const possible = rulesBehind(table, position, call);
  const [first] = possible;
  const outside = fallbackMeaning(position, call);
  if (!first) return outside;
  const meanings = possible.map(({ rule, chosen }) => meaningOf(rule, position, chosen));
  if (byRule) return { meaning: commonMeaning(meanings), forcing: first.rule.forcing };
  const invites = first.rule.forcing === 'invitational';
  return {
    meaning: commonMeaning([...meanings, outside.meaning]),
    forcing: outside.forcing === 'none' && invites ? 'invitational' : outside.forcing,
  };
}

/**
 * Finds what a table call would tell the others, whether or not a hand fits it.
 *
 * @returns The meaning, or undefined if no table line leads to this call.
 */
export function tableMeaning(position: Position, call: Call): Meaning | undefined {
  const table = tableInForce(position);
  return rulesBehind(table, position, call).length > 0
    ? publicMeaning(position, table, call, true).meaning
    : undefined;
}

/**
 * Finds the one correct call for a hand.
 *
 * @param bidding - Bidding so far.
 * @param hand - Cards of the player whose turn it is.
 * @returns The call with its rule and its meaning.
 */
export function decide(bidding: Bidding, hand: HandFacts): ExplainedCall {
  const position = positionOf(bidding);
  const view = viewOf(position, hand);
  const tableId = situationOf(position);
  const table = tableId ? TABLES[tableId] : NO_TABLE;
  const match = firstMatch(table, view);
  // A table may say "pass" although the partner has forced; then the fallback finds a bid.
  const mustBid = match?.call.type === 'pass' && bidding.forced.has(position.seat);
  const valid = match && !mustBid ? match : undefined;
  const decision = valid
    ? { call: valid.call, ruleId: valid.rule.id }
    : fallback(view, rulesBehind(table, position, FOUR_NOTRUMP).length > 0);
  const { call } = decision;
  const jump =
    call.type === 'bid' ? call.level - (position.bidIn(call.strain)?.level ?? call.level) : 0;
  return {
    ...decision,
    ...publicMeaning(position, table, call, !!valid),
    task: valid ? valid.rule.task : (FALLBACK_TASKS[decision.ruleId] ?? 'ALLG-PASSE'),
    table: tableId,
    jump,
    ...(valid?.chosen && { suit: valid.chosen }),
  };
}

const FOUR_NOTRUMP: Call = { type: 'bid', level: 4, strain: 'notrump' };

/**
 * Plays the bidding of a round with all four players following the rules.
 *
 * @param deal - The four hands.
 * @param dealer - Player who calls first.
 * @param ruleSet - Rule set for all players.
 * @returns The bidding before each call and, as the last entry, the finished one.
 */
export function bidOut(deal: Deal, dealer: Seat, ruleSet: RuleSet): readonly Bidding[] {
  const hands: Record<Seat, HandFacts> = {
    north: handFacts(deal.north),
    east: handFacts(deal.east),
    south: handFacts(deal.south),
    west: handFacts(deal.west),
  };
  let bidding = startBidding(dealer, ruleSet);
  const steps = [bidding];
  while (!isFinished(bidding.auction)) {
    bidding = applyCall(bidding, decide(bidding, hands[seatToCall(bidding.auction)]));
    steps.push(bidding);
  }
  return steps;
}
