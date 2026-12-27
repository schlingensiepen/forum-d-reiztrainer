import type { Call } from './auction';
import { SUITS, type Suit } from './cards';
import { createRandom } from './random';
import type { Bidding, ExplainedCall } from './rules/bidding';
import { limits, NO_LIMIT, type Meaning, type Measure } from './rules/meaning';
import { sameSide } from './seats';

/** Something a call may or may not say about the hand of the caller. */
export type Statement =
  | { readonly type: 'min-points'; readonly measure: Measure; readonly value: number }
  | { readonly type: 'max-points'; readonly measure: Measure; readonly value: number }
  | { readonly type: 'min-length'; readonly suit: Suit; readonly value: number }
  | { readonly type: 'max-length'; readonly suit: Suit; readonly value: number }
  | { readonly type: 'balanced' }
  | { readonly type: 'forcing' }
  | { readonly type: 'nothing-about'; readonly suit: Suit }
  | { readonly type: 'stopper'; readonly suit: Suit };

/** A statement with its answer. */
export interface QuizItem {
  readonly statement: Statement;
  /** Whether the statement follows from the call. Otherwise it is merely possible. */
  readonly certain: boolean;
}

/** Which calls are asked about. */
export type QuizMode = 'all' | 'partner' | 'off';

/** Number of statements per question. */
export const QUIZ_SIZE = 5;

type Shown = Pick<ExplainedCall, 'call' | 'meaning' | 'forcing'>;

const isForcing = ({ forcing }: Shown): boolean => forcing !== 'none' && forcing !== 'invitational';

const showsStopper = ({ call, meaning }: Shown, suit: Suit): boolean =>
  call.type === 'bid' &&
  call.strain === suit &&
  (meaning.tags.has('stopper') || meaning.tags.has('shows-stopper'));

const sum = (values: readonly number[]): number => values.reduce((a, b) => a + b, 0);

/** Lowest and highest length of a suit, counting that a hand has thirteen cards. */
function lengthRange(meaning: Meaning, suit: Suit): readonly [number, number] {
  const least = (of: Suit) => Math.max(meaning.minLength[of], meaning.balanced ? 2 : 0);
  const most = (of: Suit) => Math.min(meaning.maxLength[of], meaning.balanced ? 5 : 13);
  const others = SUITS.filter((other) => other !== suit);
  return [
    Math.max(least(suit), 13 - sum(others.map(most))),
    Math.min(most(suit), 13 - sum(others.map(least))),
  ];
}

/** Whether a statement follows from the call alone. */
export function follows(statement: Statement, shown: Shown): boolean {
  const { meaning } = shown;
  switch (statement.type) {
    case 'min-points':
      return limits(meaning, statement.measure)[0] >= statement.value;
    case 'max-points':
      return limits(meaning, statement.measure)[1] <= statement.value;
    case 'min-length':
      return lengthRange(meaning, statement.suit)[0] >= statement.value;
    case 'max-length':
      return lengthRange(meaning, statement.suit)[1] <= statement.value;
    case 'balanced':
      return meaning.balanced;
    case 'forcing':
      return isForcing(shown);
    case 'nothing-about': {
      const [least, most] = lengthRange(meaning, statement.suit);
      return (
        !showsStopper(shown, statement.suit) &&
        (meaning.tags.has('artificial') || meaning.tags.has('transfer')) &&
        least === 0 &&
        most > 7
      );
    }
    case 'stopper':
      return showsStopper(shown, statement.suit);
  }
}

/** All statements worth asking about a call, true ones and tempting ones alike. */
function candidates(shown: Shown): Statement[] {
  const { call, meaning } = shown;
  const result: Statement[] = [];
  for (const measure of ['F', 'FL', 'FV'] as const) {
    const range = meaning.points[measure];
    if (!range) continue;
    const [least, most] = range;
    if (least > 0) {
      result.push(
        { type: 'min-points', measure, value: least },
        { type: 'min-points', measure, value: Math.min(least + 3, most) },
      );
    }
    const temptingMost = most < NO_LIMIT ? Math.max(most - 3, least) : least + 4;
    if (most < NO_LIMIT) result.push({ type: 'max-points', measure, value: most });
    if (temptingMost > 0) result.push({ type: 'max-points', measure, value: temptingMost });
  }
  for (const suit of [...SUITS].reverse()) {
    const least = meaning.minLength[suit];
    const most = meaning.maxLength[suit];
    if (least >= 3) {
      result.push(
        { type: 'min-length', suit, value: least },
        { type: 'min-length', suit, value: least + 1 },
      );
    } else if (most >= 4) {
      result.push({ type: 'min-length', suit, value: 4 });
    }
    if (most <= 4) result.push({ type: 'max-length', suit, value: most });
  }
  // A long suit rules out a balanced hand; asking would give the answer away.
  if (meaning.balanced || SUITS.every((suit) => meaning.minLength[suit] < 6)) {
    result.push({ type: 'balanced' });
  }
  if (call.type !== 'pass') result.push({ type: 'forcing' });
  if (call.type === 'bid' && call.strain !== 'notrump') {
    const about: Statement = { type: 'nothing-about', suit: call.strain };
    if (showsStopper(shown, call.strain)) {
      result.push({ type: 'stopper', suit: call.strain }, about);
    } else if (follows(about, shown) || meaning.minLength[call.strain] >= 3) {
      result.push(about);
    }
  }
  return result;
}

const key = (statement: Statement): string => JSON.stringify(statement);

/**
 * Builds the question for a call. The same round always asks the same.
 *
 * @param shown - The call with its public meaning.
 * @param seed - Number derived from the deal and the position of the call.
 * @returns Five statements in random order; none if the call says nothing certain.
 */
export function createQuiz(shown: Shown, seed: number): readonly QuizItem[] {
  const unique = new Map(candidates(shown).map((statement) => [key(statement), statement]));
  const items = [...unique.values()].map((statement) => ({
    statement,
    certain: follows(statement, shown),
  }));
  const certain = items.filter((item) => item.certain);
  const open = items.filter((item) => !item.certain);
  if (certain.length === 0) return [];
  const random = createRandom(seed);
  const draw = (pool: QuizItem[]): QuizItem[] =>
    pool.splice(Math.floor((random() * pool.length) / 2 ** 32), 1);
  const wanted = 2 + (random() % 2);
  const picked: QuizItem[] = [];
  while (picked.length < wanted && certain.length > 0) picked.push(...draw(certain));
  while (picked.length < QUIZ_SIZE && open.length > 0) picked.push(...draw(open));
  while (picked.length < QUIZ_SIZE && certain.length > 0) picked.push(...draw(certain));
  const mixed: QuizItem[] = [];
  while (picked.length > 0) mixed.push(...draw(picked));
  return mixed;
}

/**
 * Creates the question about one call of a finished bidding.
 *
 * @param bidding - The bidding including the call.
 * @param index - Position of the call.
 * @param dealNumber - Number of the deal, makes the question reproducible.
 * @param mode - Which players are asked about.
 * @returns The statements; none if there is no question about this call.
 */
export function quizAbout(
  bidding: Bidding,
  index: number,
  dealNumber: number,
  mode: QuizMode,
): readonly QuizItem[] {
  const entry = bidding.calls[index];
  if (!entry || entry.seat === 'south' || mode === 'off') return [];
  if (mode === 'partner' && !sameSide(entry.seat, 'south')) return [];
  if (entry.call.type === 'pass' && !isFirstPass(bidding, index)) return [];
  return createQuiz(entry, (dealNumber + 7919 * (index + 1)) >>> 0);
}

/** The first pass of a player after the opening. */
function isFirstPass(bidding: Bidding, index: number): boolean {
  const isBid = ({ call }: { readonly call: Call }) => call.type === 'bid';
  const opening = bidding.calls.findIndex(isBid);
  const entry = bidding.calls[index];
  if (!entry || opening < 0 || index < opening) return false;
  const earlier = bidding.calls.slice(opening, index);
  return !earlier.some(({ seat, call }) => seat === entry.seat && call.type === 'pass');
}

/** Whether exactly the certain statements were chosen. */
export const isSolved = (items: readonly QuizItem[], chosen: readonly number[]): boolean =>
  items.every((item, index) => item.certain === chosen.includes(index));
