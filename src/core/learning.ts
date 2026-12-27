import { MAX_DEAL_NUMBER } from './deal';
import { createRound, type Round, type RoundId } from './round';

/** Result of the exercises of one kind. */
export interface Score {
  readonly asked: number;
  readonly right: number;
  /** Smoothed share of right answers; recent ones count more. */
  readonly rate: number;
}

/** Scores by kind of exercise. */
export type Scores = Readonly<Record<string, Score>>;

const NEW_SCORE: Score = { asked: 0, right: 0, rate: 0.5 };
/** Weight of the latest answer in the smoothed rate. */
const LATEST = 0.3;
/** Number of deals to choose from. */
const CANDIDATES = 24;
/** Plain passes teach little and occur often anyway. */
const PASS_TASKS = ['ALLG-PASSE', 'ERO-PASSE'];

/** Adds an answer to the scores. */
export function addAnswer(scores: Scores, task: string, right: boolean): Scores {
  const { asked, right: before, rate } = scores[task] ?? NEW_SCORE;
  return {
    ...scores,
    [task]: {
      asked: asked + 1,
      right: before + Number(right),
      rate: (1 - LATEST) * rate + LATEST * Number(right),
    },
  };
}

/** How much a kind of exercise is worth practising: failed and rare kinds count more. */
export function weight(scores: Scores, task: string): number {
  const { asked, rate } = scores[task] ?? NEW_SCORE;
  const value = (0.2 + 1.8 * (1 - rate)) * (1 + 3 / (1 + asked));
  return PASS_TASKS.includes(task) ? value / 10 : value;
}

/** Kinds of exercise South meets in a round. */
export const tasksOf = (round: Round): readonly string[] =>
  round.bidding.calls.filter(({ seat }) => seat === 'south').map(({ task }) => task);

/**
 * Chooses the next round. No deal is ruled out; it only becomes more or less likely.
 *
 * @param fixed - Dealer and rule set of the round.
 * @param scores - Results so far; undefined for a purely random deal.
 * @param random - Source of numbers from 0 to 2^32 - 1.
 */
export function chooseRound(
  fixed: Omit<RoundId, 'dealNumber'>,
  scores: Scores | undefined,
  random: () => number,
): Round {
  const draw = () => createRound({ ...fixed, dealNumber: random() % (MAX_DEAL_NUMBER + 1) });
  const first = draw();
  if (!scores) return first;
  const rounds = [first, ...Array.from({ length: CANDIDATES - 1 }, draw)];
  const weights = rounds.map((round) =>
    Math.max(0.01, ...tasksOf(round).map((task) => weight(scores, task))),
  );
  let rest = (random() / 2 ** 32) * weights.reduce((sum, value) => sum + value, 0);
  return rounds.find((_, index) => (rest -= weights[index] ?? 0) < 0) ?? first;
}
