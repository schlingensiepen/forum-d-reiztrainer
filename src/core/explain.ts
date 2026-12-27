import { isLegal, type Call } from './auction';
import { SUITS, type Suit } from './cards';
import { sameSide, type Seat } from './seats';
import { positionOf, type Bidding, type ExplainedCall } from './rules/bidding';
import { tableInForce, tableMeaning } from './rules/decide';
import { GAME_POINTS } from './rules/fallback';
import { fitPoints, type HandFacts } from './rules/hand-facts';
import type { Meaning, Measure, Range } from './rules/meaning';
import { GAME_LEVEL, sameCall } from './rules/strain';
import { applyRule, candidateCall, missedTests, rulesBehind } from './rules/table';
import { viewOf } from './rules/view';

/** Why a hand does not keep what a call promises. */
export type Mismatch =
  | { readonly type: 'too-strong' | 'too-weak'; readonly measure: Measure; readonly range: Range }
  | { readonly type: 'too-short' | 'too-long'; readonly suit: Suit; readonly length: number }
  | { readonly type: 'unbalanced' };

/** Why another call was not the right one. */
export type Objection =
  | Mismatch
  /** It would fit, but a rule with precedence applies. */
  | { readonly type: 'precedence' }
  /** Its rule asks for something else, e.g. a better suit. */
  | { readonly type: 'other-rule'; readonly ruleId: string; readonly suit: Suit | undefined }
  | { readonly type: 'no-rule' }
  | { readonly type: 'misses-game' }
  | { readonly type: 'uncertain-game' };

/** Another call with the reason against it. */
export interface Alternative {
  readonly call: Call;
  readonly objection: Objection;
}

/** Finds the first promise of a call that a hand breaks. */
export function mismatch(meaning: Meaning, hand: HandFacts): Mismatch | undefined {
  const { fit, points } = meaning;
  const own: Record<Measure, number | undefined> = {
    F: hand.highCardPoints,
    FL: hand.lengthPoints,
    FV: fit && fitPoints(hand, fit.trump, fit.partnerLength),
  };
  for (const measure of ['FV', 'FL', 'F'] as const) {
    const range = points[measure];
    const value = own[measure];
    if (!range || value === undefined) continue;
    if (value > range[1]) return { type: 'too-strong', measure, range };
    if (value < range[0]) return { type: 'too-weak', measure, range };
  }
  for (const suit of SUITS) {
    const length = hand.lengths[suit];
    if (length < meaning.minLength[suit]) {
      return { type: 'too-short', suit, length: meaning.minLength[suit] };
    }
  }
  if (meaning.balanced && !hand.balanced) return { type: 'unbalanced' };
  for (const suit of SUITS) {
    if (hand.lengths[suit] > meaning.maxLength[suit]) {
      return { type: 'too-long', suit, length: meaning.maxLength[suit] };
    }
  }
  return undefined;
}

/**
 * Tells why a call chosen by the player is not the right one.
 *
 * @param bidding - Bidding before the call.
 * @param hand - The player's cards.
 * @param call - The wrong call.
 */
export function objectionTo(bidding: Bidding, hand: HandFacts, call: Call): Objection {
  const position = positionOf(bidding);
  const meaning = tableMeaning(position, call);
  if (!meaning) return { type: 'no-rule' };
  const broken = mismatch(meaning, hand);
  if (broken) return broken;
  const view = viewOf(position, hand);
  const behind = rulesBehind(tableInForce(position), position, call);
  const fits = behind.some(({ rule }) => {
    const match = applyRule(rule, view);
    return match && sameCall(match.call, call);
  });
  const [first] = behind;
  return fits || !first
    ? { type: 'precedence' }
    : { type: 'other-rule', ruleId: first.rule.id, suit: first.chosen };
}

/**
 * Finds the call a player might have expected instead, with the reason against it.
 *
 * @param bidding - Bidding before the call.
 * @param hand - Cards of the player.
 * @param decision - The right call.
 * @returns The nearest alternative, undefined if there is none worth mentioning.
 */
export function nearestAlternative(
  bidding: Bidding,
  hand: HandFacts,
  decision: ExplainedCall,
): Alternative | undefined {
  if (isFallback(decision)) return fallbackAlternative(bidding, decision);
  const position = positionOf(bidding);
  const view = viewOf(position, hand);
  const table = tableInForce(position);
  const own = table.findIndex((rule) => rule.id === decision.ruleId);
  const ranked = table
    .flatMap((rule, index) => {
      const candidate = candidateCall(rule, view);
      if (!candidate || sameCall(candidate.call, decision.call)) return [];
      const missed = missedTests(rule, view, candidate.chosen);
      return [{ ...candidate, missed, distance: Math.abs(index - own), index }];
    })
    .sort((a, b) => a.missed - b.missed || a.distance - b.distance || a.index - b.index);
  for (const { call, missed } of ranked) {
    const meaning = tableMeaning(position, call);
    const objection = meaning && mismatch(meaning, hand);
    if (objection) return { call, objection };
    // Passing is what remains when nothing else fits, not an alternative of its own.
    if (missed === 0 && call.type !== 'pass') return { call, objection: { type: 'precedence' } };
  }
  return undefined;
}

/** Whether no table line covers the decision, so that the trainer's own rule was used. */
export const isFallback = ({ ruleId }: Pick<ExplainedCall, 'ruleId'>): boolean =>
  ruleId.startsWith('ALLG');

function fallbackAlternative(bidding: Bidding, decision: ExplainedCall): Alternative | undefined {
  const { call, ruleId } = decision;
  if (ruleId === 'ALLG-VS') return { call: { type: 'pass' }, objection: { type: 'misses-game' } };
  if (ruleId === 'ALLG-EINL' && call.type === 'bid') {
    const game: Call = { ...call, level: GAME_LEVEL[call.strain] };
    return isLegal(bidding.auction, game)
      ? { call: game, objection: { type: 'uncertain-game' } }
      : undefined;
  }
  return undefined;
}

/** What the fallback based its decision on. */
export interface FallbackFacts {
  readonly partnerSeat: Seat;
  /** Certain length of the partner in the suit that was bid. */
  readonly partnerLength: number;
  readonly ownLength: number;
  /** Game follows from the partner's minimum alone. */
  readonly certain: boolean;
  readonly invited: boolean;
  /** The last bid came from the own side. */
  readonly ourContract: boolean;
}

/** Collects the facts behind a fallback decision for the explanation. */
export function fallbackFacts(bidding: Bidding, hand: HandFacts, call: Call): FallbackFacts {
  const position = positionOf(bidding);
  const view = viewOf(position, hand);
  const strain = call.type === 'bid' ? call.strain : 'notrump';
  const own = strain === 'notrump' ? hand.lengthPoints : view.fvIn(strain);
  return {
    partnerSeat: position.partnerSeat,
    partnerLength: strain === 'notrump' ? 0 : position.partnerKnown.minLength[strain],
    ownLength: strain === 'notrump' ? 0 : hand.lengths[strain],
    certain: own + position.partnerMin >= GAME_POINTS[strain],
    invited: bidding.invited.has(position.seat),
    ourContract: !!position.lastBid && sameSide(position.lastBid.seat, position.seat),
  };
}
