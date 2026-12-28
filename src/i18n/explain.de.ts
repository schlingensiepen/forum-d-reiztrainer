import {
  evidenceFor,
  fallbackFacts,
  isFallback,
  nearestAlternative,
  objectionTo,
} from '../core/explain';
import type { Call } from '../core/auction';
import type { Round } from '../core/round';
import type { Bidding } from '../core/rules/bidding';
import {
  alternativeText,
  evidenceText,
  fallbackReason,
  ownRuleNote,
  ruleReason,
  wrongCallText,
} from './bridge.de';

/** Explanation of one call. */
export interface CallExplanation {
  readonly call: Call;
  readonly reason: string;
  /** What the player holds of the things the rule asks for. */
  readonly evidence?: string;
  /** Says that Forum D does not cover the situation. */
  readonly note?: string;
  /** Why the nearest other call was not made. */
  readonly alternative?: string;
}

/** Explains a call of a round. */
export function explainCall(round: Round, index: number): CallExplanation {
  const before = round.steps[index] as Bidding;
  const decision = round.bidding.calls[index];
  if (!decision) throw new RangeError(`No call at position ${index}`);
  const { seat, call, ruleId } = decision;
  const hand = round.facts[seat];
  const other = nearestAlternative(before, hand, decision);
  const byTrainer = isFallback(decision);
  const evidence = evidenceFor(before, hand, decision);
  return {
    call,
    reason: byTrainer
      ? fallbackReason(ruleId, call, seat, fallbackFacts(before, hand, call))
      : ruleReason(ruleId, decision.suit),
    ...(evidence && { evidence: evidenceText(evidence, hand, seat) }),
    ...(byTrainer && { note: ownRuleNote }),
    ...(other && { alternative: alternativeText(other.call, other.objection, call, seat, hand) }),
  };
}

/** Explains why South's own choice was wrong. */
export function explainWrongCall(round: Round, index: number, chosen: Call): string {
  const right = round.bidding.calls[index];
  if (!right) throw new RangeError(`No call at position ${index}`);
  const objection = objectionTo(round.steps[index] as Bidding, round.facts.south, chosen);
  return wrongCallText(chosen, objection, right.call, round.facts.south);
}
