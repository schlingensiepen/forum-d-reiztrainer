import type { Call, Strain } from '../auction';
import { SUITS, type Suit } from '../cards';
import type { Forcing, Position } from './bidding';
import { NO_LIMIT, NO_MEANING, type Meaning, type Measure, type Range, type Tag } from './meaning';
import { perSuit, sameCall } from './strain';
import type { View } from './view';

/** A suit named by its role: chosen by the rule, or shown by a player. */
export type Target =
  | Strain
  | 'chosen'
  | 'partner'
  | 'own'
  | 'theirs'
  | 'opening'
  | 'second'
  | 'fourth'
  | 'unbidMinor'
  | 'theirOpening'
  | 'lowestFree'
  | 'nextFree'
  | 'otherMajor'
  | 'unnamed';
/** The call of a rule: fixed level, cheapest bid, single jump, or no bid at all. */
export type CallSpec =
  | 'pass'
  | 'double'
  | 'redouble'
  | { readonly level: 1 | 2 | 3 | 4 | 5 | 6 | 7; readonly in: Target }
  | { readonly cheapest: Target }
  | { readonly jump: Target };

/** A limit that may depend on what the partner has shown. */
export type Limit = number | ((position: Position) => number);

/** What a rule promises, written with roles instead of fixed suits. */
export interface PromiseSpec {
  /** Strength; the first entry is the one used to add up both hands. */
  readonly strength?: readonly {
    readonly in: Measure;
    readonly min?: Limit;
    readonly max?: Limit;
  }[];
  readonly length?: readonly {
    readonly of: Target;
    readonly min?: number;
    readonly max?: number;
  }[];
  readonly balanced?: boolean;
  readonly tags?: readonly Tag[];
  readonly transferTo?: Suit | 'chosen';
}

/** One line of a rule table. */
export interface Rule {
  readonly id: string;
  /** Kind of exercise. */
  readonly task: string;
  /** Conditions that everybody at the table can check. */
  readonly situation?: readonly ((position: Position, chosen: Suit) => boolean)[];
  /** Chooses the suit; without a result the rule does not apply. */
  readonly choose?: (view: View) => Suit | undefined;
  /** Conditions on the own hand. */
  readonly hand?: readonly ((view: View, chosen: Suit) => boolean)[];
  readonly call: CallSpec;
  readonly promise: PromiseSpec;
  readonly forcing: Forcing;
}

/** Rules in order of precedence: the first one that applies decides. */
export type RuleTable = readonly Rule[];

function strainOf(target: Target, position: Position, chosen?: Suit): Strain | undefined {
  switch (target) {
    case 'chosen':
      return chosen;
    case 'partner':
    case 'own':
    case 'theirs':
    case 'opening':
    case 'second':
    case 'fourth':
    case 'unbidMinor':
    case 'theirOpening':
    case 'lowestFree':
    case 'nextFree':
    case 'otherMajor':
    case 'unnamed':
      return position[target];
    default:
      return target;
  }
}

const targetOf = (spec: Exclude<CallSpec, string>): Target =>
  'in' in spec ? spec.in : 'cheapest' in spec ? spec.cheapest : spec.jump;

function callOf(spec: CallSpec, position: Position, chosen?: Suit): Call | undefined {
  if (typeof spec === 'string') return { type: spec };
  const target = targetOf(spec);
  const strain = strainOf(target, position, chosen);
  if (!strain) return undefined;
  if ('in' in spec) return { type: 'bid', level: spec.level, strain };
  return position.bidIn(strain, 'jump' in spec ? 1 : 0);
}

const usesChosen = (spec: CallSpec): boolean =>
  typeof spec === 'object' && Object.values(spec).includes('chosen');

/** Suits a call may name as trumps; any other bid counts fit points for the partner's suit. */
const OWN_TRUMPS: readonly Target[] = ['chosen', 'own', 'opening', 'second'];

/** Suit that a promise in fit points refers to. */
function fitSuit({ call }: Rule, position: Position, chosen?: Suit): Suit | undefined {
  const target = typeof call === 'string' ? undefined : targetOf(call);
  const named = target && OWN_TRUMPS.includes(target) && strainOf(target, position, chosen);
  return named && named !== 'notrump' ? named : position.partner;
}

/**
 * Turns the promise of a rule into a meaning for the given table.
 *
 * @param rule - Rule that produced the call.
 * @param position - The table when the call was made.
 * @param chosen - Suit chosen by the rule.
 * @returns What the call says about the hand.
 */
export function meaningOf(rule: Rule, position: Position, chosen?: Suit): Meaning {
  const { promise } = rule;
  const value = (limit: Limit) =>
    typeof limit === 'number' ? limit : Math.max(0, limit(position));
  const points: Partial<Record<Measure, Range>> = {};
  for (const { in: measure, min = 0, max = NO_LIMIT } of promise.strength ?? []) {
    points[measure] = [value(min), value(max)];
  }
  const primary = promise.strength?.[0];
  const minLength = perSuit(() => 0);
  const maxLength = perSuit(() => 13);
  const shown: Suit[] = [];
  for (const { of: target, min = 0, max = 13 } of promise.length ?? []) {
    const suit = strainOf(target, position, chosen);
    if (!suit || suit === 'notrump') continue;
    minLength[suit] = Math.max(minLength[suit], min);
    maxLength[suit] = Math.min(maxLength[suit], max);
    if (min >= 4 || (min === 3 && (target === 'chosen' || target === 'own'))) shown.push(suit);
  }
  const trump = fitSuit(rule, position, chosen);
  const transferTo = promise.transferTo === 'chosen' ? chosen : promise.transferTo;
  return {
    strength: (primary && points[primary.in]) ?? NO_MEANING.strength,
    points,
    ...(points.FV &&
      trump && {
        fit: { trump, partnerLength: position.partnerKnown.minLength[trump] },
      }),
    minLength,
    maxLength,
    balanced: promise.balanced ?? false,
    tags: new Set([...(promise.tags ?? []), ...(transferTo ? (['transfer'] as const) : [])]),
    shown,
    ...(transferTo && { transferTo }),
  };
}

/** A rule that applies, with the call it yields. */
export interface Match {
  readonly rule: Rule;
  readonly call: Call;
  readonly chosen: Suit | undefined;
}

/**
 * Checks one rule against a hand.
 *
 * @param rule - Rule to check.
 * @param view - The player's view.
 * @returns The call, or undefined if the rule does not apply or its call is not allowed.
 */
export function applyRule(rule: Rule, view: View): Match | undefined {
  const chosen = rule.choose?.(view);
  if (rule.choose && !chosen) return undefined;
  // Conditions on the chosen suit occur only in rules that choose one.
  const suit = chosen as Suit;
  if (!(rule.situation ?? []).every((test) => test(view, suit))) return undefined;
  if (!(rule.hand ?? []).every((test) => test(view, suit))) return undefined;
  const call = callOf(rule.call, view, chosen);
  return call && view.isLegal(call) ? { rule, call, chosen } : undefined;
}

/**
 * Finds the rule that decides.
 *
 * @param table - Rules in order of precedence.
 * @param view - The player's view.
 * @returns The first rule that applies.
 */
export function firstMatch(table: RuleTable, view: View): Match | undefined {
  for (const rule of table) {
    const match = applyRule(rule, view);
    if (match) return match;
  }
  return undefined;
}

/**
 * Finds all rules that could be behind a call, judged without the hand.
 *
 * @param table - Table in force.
 * @param position - The table before the call.
 * @param call - The call that was made.
 * @returns The rules with the suit they would have chosen.
 */
export function rulesBehind(
  table: RuleTable,
  position: Position,
  call: Call,
): { readonly rule: Rule; readonly chosen: Suit | undefined }[] {
  const behind = table.flatMap((rule) =>
    (usesChosen(rule.call) ? SUITS : [undefined]).flatMap((chosen) => {
      const own = callOf(rule.call, position, chosen);
      if (!own || !sameCall(own, call)) return [];
      // A rule with a fixed call may still test the suit it chose, e.g. "one spade".
      const suit =
        chosen ?? (call.type === 'bid' && call.strain !== 'notrump' ? call.strain : undefined);
      const possible = (rule.situation ?? []).every((test) => test(position, suit as Suit));
      return possible ? [{ rule, chosen }] : [];
    }),
  );
  // Nobody names a suit of the opponents naturally as long as the bid has a conventional meaning.
  const conventional = behind.filter(({ chosen }) => !chosen || !position.theirSuits.has(chosen));
  return conventional.length > 0 ? conventional : behind;
}

/**
 * Finds the call a rule would lead to, even if the hand does not meet its conditions.
 *
 * @returns The legal call, or undefined if the rule is out of the question here.
 */
export function candidateCall(rule: Rule, view: View): Omit<Match, 'rule'> | undefined {
  const chosen = rule.choose?.(view);
  if (rule.choose && !chosen) return undefined;
  if (!(rule.situation ?? []).every((test) => test(view, chosen as Suit))) return undefined;
  const call = callOf(rule.call, view, chosen);
  return call && view.isLegal(call) ? { call, chosen } : undefined;
}

/** Number of hand conditions of a rule that are not met. */
export const missedTests = (rule: Rule, view: View, chosen: Suit | undefined): number =>
  (rule.hand ?? []).filter((test) => !test(view, chosen as Suit)).length;
