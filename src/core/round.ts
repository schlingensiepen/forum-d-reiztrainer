import type { Call } from './auction';
import { deal, MAX_DEAL_NUMBER, type Deal } from './deal';
import { SUITS, type Suit } from './cards';
import { quizAbout, type QuizItem, type QuizMode } from './quiz';
import type { Bidding, RuleSet } from './rules/bidding';
import { bidOut } from './rules/decide';
import { handFacts, handType, type HandFacts, type HandType } from './rules/hand-facts';
import { sameCall } from './rules/strain';
import { SEATS, type Seat } from './seats';

/** Everything that determines a round. */
export interface RoundId {
  readonly ruleSet: RuleSet;
  readonly dealer: Seat;
  readonly dealNumber: number;
}

const SEAT_LETTERS: Readonly<Record<Seat, string>> = {
  north: 'N',
  east: 'O',
  south: 'S',
  west: 'W',
};

/** Writes a round id like "D-N-5012"; "P" stands for the rule set "D plus". */
export const formatRoundId = ({ ruleSet, dealer, dealNumber }: RoundId): string =>
  `${ruleSet === 'D' ? 'D' : 'P'}-${SEAT_LETTERS[dealer]}-${dealNumber}`;

/** Reads a round id; undefined if the text is none. */
export function parseRoundId(text: string): RoundId | undefined {
  const match = /^([DP])-([NOSW])-(\d{1,10})$/.exec(text.trim().toUpperCase());
  const dealer = SEATS.find((seat) => SEAT_LETTERS[seat] === match?.[2]);
  const dealNumber = Number(match?.[3]);
  if (!match || !dealer || dealNumber > MAX_DEAL_NUMBER) return undefined;
  return { ruleSet: match[1] === 'D' ? 'D' : 'D+', dealer, dealNumber };
}

/** A round with its complete bidding. The right call always counts, so it is known at once. */
export interface Round {
  readonly id: RoundId;
  readonly deal: Deal;
  readonly facts: Readonly<Record<Seat, HandFacts>>;
  readonly bidding: Bidding;
  /** The bidding before each call. */
  readonly steps: readonly Bidding[];
}

/** Deals the cards and lets all four players bid. */
export function createRound(id: RoundId): Round {
  const hands = deal(id.dealNumber);
  const steps = bidOut(hands, id.dealer, id.ruleSet);
  return {
    id,
    deal: hands,
    facts: {
      north: handFacts(hands.north),
      east: handFacts(hands.east),
      south: handFacts(hands.south),
      west: handFacts(hands.west),
    },
    bidding: steps.at(-1) as Bidding,
    steps,
  };
}

/** The player's evaluation of the own hand. */
export interface Assessment {
  readonly highCardPoints: number;
  readonly lengthPoints: number;
  readonly lengths: Readonly<Record<Suit, number>>;
  readonly type: HandType;
}

/** Whether all values of an evaluation are right. */
export const isRightAssessment = (given: Assessment, hand: HandFacts): boolean =>
  given.highCardPoints === hand.highCardPoints &&
  given.lengthPoints === hand.lengthPoints &&
  given.type === handType(hand) &&
  SUITS.every((suit) => given.lengths[suit] === hand.lengths[suit]);

/** An answer of the player; "shown" if the solution was asked for. */
export type Answer<T> = T | 'shown';

/** What the player is doing. An answer is present once the exercise is resolved. */
export type Phase =
  | { readonly name: 'assess'; readonly answer?: Answer<Assessment> }
  /** The next player to call is not South. */
  | { readonly name: 'calling' }
  | {
      readonly name: 'quiz';
      readonly index: number;
      readonly answer?: Answer<readonly number[]>;
    }
  | { readonly name: 'south'; readonly answer?: Answer<Call> }
  | { readonly name: 'end'; readonly seat?: Seat };

/** State of a running round. Contains plain data only, so it can be stored. */
export interface Progress {
  /** Number of calls on the table. */
  readonly visible: number;
  /** Calls the player has already been asked about. */
  readonly asked: readonly number[];
  /** Wrong calls of the player by position in the bidding. */
  readonly wrongCalls: Readonly<Record<number, Call>>;
  readonly phase: Phase;
}

/** State of a round that has just been dealt. */
export const START: Progress = {
  visible: 0,
  asked: [],
  wrongCalls: {},
  phase: { name: 'assess' },
};

/** The question about a call on the table. */
export const quizOf = (round: Round, index: number, mode: QuizMode): readonly QuizItem[] =>
  quizAbout(round.bidding, index, round.id.dealNumber, mode);

/** Finds out what comes next once an exercise is done or a call has been made. */
export function proceed(round: Round, progress: Progress, mode: QuizMode): Progress {
  const { calls } = round.bidding;
  const next = calls[progress.visible];
  if (next && next.seat !== 'south') return { ...progress, phase: { name: 'calling' } };
  const open = calls.findIndex(
    (_, index) =>
      index < progress.visible &&
      !progress.asked.includes(index) &&
      quizOf(round, index, mode).length > 0,
  );
  if (open >= 0) return { ...progress, phase: { name: 'quiz', index: open } };
  return { ...progress, phase: { name: next ? 'south' : 'end' } };
}

/** Puts the next call on the table. */
export const revealCall = (round: Round, progress: Progress, mode: QuizMode): Progress =>
  proceed(round, { ...progress, visible: progress.visible + 1 }, mode);

/** Leaves a resolved exercise. */
export function continueRound(round: Round, progress: Progress, mode: QuizMode): Progress {
  const { phase } = progress;
  if (phase.name === 'south') return revealCall(round, progress, mode);
  const asked = phase.name === 'quiz' ? [...progress.asked, phase.index] : progress.asked;
  return proceed(round, { ...progress, asked }, mode);
}

/** Takes South's call or the request to see the answer. */
export function answerCall(round: Round, progress: Progress, answer: Answer<Call>): Progress {
  const right = round.bidding.calls[progress.visible]?.call;
  const wrong = answer !== 'shown' && right && !sameCall(answer, right);
  return {
    ...progress,
    wrongCalls: wrong
      ? { ...progress.wrongCalls, [progress.visible]: answer }
      : progress.wrongCalls,
    phase: { name: 'south', answer },
  };
}
