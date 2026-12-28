import { expect, test } from 'vitest';
import { deal } from '../../src/core/deal';
import { addAnswer, chooseRound, tasksOf, weight, type Scores } from '../../src/core/learning';
import { createRandom } from '../../src/core/random';
import {
  answerCall,
  continueRound,
  createRound,
  formatRoundId,
  isRightAssessment,
  parseRoundId,
  quizOf,
  revealCall,
  START,
  type Progress,
  type Round,
} from '../../src/core/round';
import { sameCall } from '../../src/core/rules/strain';
import { SEATS, type Seat } from '../../src/core/seats';
import { taskGroup, taskGroups } from '../../src/i18n/de';
import { TABLES } from '../../src/core/rules/tables';

test('writes and reads round ids', () => {
  const id = { ruleSet: 'D+', dealer: 'east', dealNumber: 5012 } as const;
  expect(formatRoundId(id)).toBe('P-O-5012');
  expect(parseRoundId(' p-o-5012 ')).toEqual(id);
  expect(parseRoundId('D-N-4294967295')?.dealNumber).toBe(4294967295);
  for (const text of ['', 'D-N-', 'D-X-1', 'E-N-1', 'D-N-4294967296', 'D-N-1x']) {
    expect(parseRoundId(text), text).toBeUndefined();
  }
});

/** Plays a round to its end and notes what the player was asked. */
function play(round: Round, onStep?: (progress: Progress) => void) {
  const quizzes: { index: number; visible: number }[] = [];
  const own: number[] = [];
  let progress = continueRound(
    round,
    { ...START, phase: { name: 'assess', answer: 'shown' } },
    'all',
  );
  for (let step = 0; progress.phase.name !== 'end'; step++) {
    expect(step).toBeLessThan(200);
    onStep?.(progress);
    const { phase, visible } = progress;
    if (phase.name === 'calling') {
      progress = revealCall(round, progress, 'all');
      continue;
    }
    if (phase.name === 'quiz') quizzes.push({ index: phase.index, visible });
    if (phase.name === 'south') {
      own.push(visible);
      progress = answerCall(round, progress, { type: 'pass' });
    }
    progress = continueRound(round, progress, 'all');
  }
  return { quizzes, own, progress };
}

test('asks every quiz once and before South calls, and lets South make every own call', () => {
  for (let dealNumber = 0; dealNumber < 400; dealNumber++) {
    const dealer = SEATS[dealNumber % 4] as Seat;
    const round = createRound({ ruleSet: 'D', dealer, dealNumber });
    const { calls } = round.bidding;
    const { quizzes, own, progress } = play(round);
    expect(progress.visible).toBe(calls.length);
    const indices = calls.map((_, index) => index);
    expect(own).toEqual(indices.filter((index) => calls[index]?.seat === 'south'));
    expect(quizzes.map(({ index }) => index)).toEqual(
      indices.filter((index) => quizOf(round, index, 'all').length > 0),
    );
    for (const { index, visible } of quizzes) {
      const next = calls.findIndex((entry, at) => at > index && entry.seat === 'south');
      expect(visible).toBe(next < 0 ? calls.length : next);
    }
    for (const index of own) {
      const right = calls[index]?.call.type === 'pass';
      expect(progress.wrongCalls[index]).toEqual(right ? undefined : { type: 'pass' });
    }
  }
});

test('a stored round continues where it was', () => {
  const round = createRound({ ruleSet: 'D', dealer: 'north', dealNumber: 101 });
  play(round, (progress) => {
    expect(JSON.parse(JSON.stringify(progress))).toEqual(progress);
  });
});

test('checks every value of the evaluation', () => {
  const { facts } = createRound({ ruleSet: 'D', dealer: 'north', dealNumber: 101 });
  const { highCardPoints, lengthPoints, lengths } = facts.south;
  const right = { highCardPoints, lengthPoints, lengths, type: 'oneSuited' } as const;
  expect(isRightAssessment(right, facts.south)).toBe(true);
  expect(isRightAssessment({ ...right, highCardPoints: 1 }, facts.south)).toBe(false);
  expect(isRightAssessment({ ...right, lengthPoints: 1 }, facts.south)).toBe(false);
  expect(isRightAssessment({ ...right, type: 'balanced' }, facts.south)).toBe(false);
  const swapped = { ...lengths, spades: lengths.hearts, hearts: lengths.spades };
  expect(isRightAssessment({ ...right, lengths: swapped }, facts.south)).toBe(false);
});

test('failed and rare exercises weigh more, solved ones stay possible', () => {
  const repeat = (right: boolean, times: number) =>
    Array.from({ length: times }).reduce<Scores>((scores) => addAnswer(scores, 'X', right), {});
  expect(weight(repeat(false, 10), 'X')).toBeGreaterThan(5 * weight(repeat(true, 10), 'X'));
  const sameRate = (asked: number) => weight({ X: { asked, right: 0, rate: 0.5 } }, 'X');
  expect(sameRate(1)).toBeGreaterThan(sameRate(20));
  expect(weight(repeat(true, 1000), 'X')).toBeGreaterThanOrEqual(0.2);
  expect(repeat(true, 3)['X']).toMatchObject({ asked: 3, right: 3 });
  expect(repeat(false, 3)['X']).toMatchObject({ asked: 3, right: 0 });
});

test('rounds with failed exercises come up more often', () => {
  const task = 'SA-TRANSFER';
  const fixed = { ruleSet: 'D', dealer: 'north' } as const;
  const share = (scores: Scores | undefined) => {
    const random = createRandom(1);
    const rounds = Array.from({ length: 150 }, () => chooseRound(fixed, scores, random));
    return rounds.filter((round) => tasksOf(round).includes(task)).length;
  };
  const rest = Object.values(TABLES).flatMap((table) => table.map((rule) => rule.task));
  const known: Scores = Object.fromEntries(
    [
      ...rest,
      'ALLG-VOLLSPIEL',
      'ALLG-EINLADUNG',
      'ALLG-ZWANG',
      'ALLG-AUSBESSERN',
      'ALLG-PASSE',
    ].map((name) => [name, { asked: 50, right: 50, rate: 1 }]),
  );
  const failed: Scores = { ...known, [task]: { asked: 50, right: 0, rate: 0 } };
  expect(share(failed)).toBeGreaterThan(3 * Math.max(1, share(undefined)));
});

test('without scores the first deal is taken as it comes', () => {
  const first = createRandom(5)();
  const round = chooseRound({ ruleSet: 'D', dealer: 'west' }, undefined, createRandom(5));
  expect(round.id).toEqual({ ruleSet: 'D', dealer: 'west', dealNumber: first });
  expect(round.deal).toEqual(deal(first));
});

test('every kind of exercise belongs to a named group', () => {
  const tasks = Array.from({ length: 1000 }, (_, dealNumber) =>
    createRound({ ruleSet: 'D+', dealer: 'north', dealNumber }).bidding.calls.map((c) => c.task),
  ).flat();
  const rules = Object.values(TABLES).flatMap((table) => table.map((rule) => rule.task));
  for (const task of new Set([...tasks, ...rules, 'BEWERTUNG', 'QUIZ:ERO-OF'])) {
    expect(taskGroups[taskGroup(task)], task).toBeDefined();
  }
});

test('the bidding before each call is kept', () => {
  const round = createRound({ ruleSet: 'D', dealer: 'north', dealNumber: 101 });
  round.bidding.calls.forEach((entry, index) => {
    expect(round.steps[index]?.calls).toHaveLength(index);
    const next = round.steps[index + 1]?.calls.at(-1)?.call;
    expect(next && sameCall(next, entry.call)).toBe(true);
  });
});
