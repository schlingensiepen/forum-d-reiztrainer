import { auctionResult, nextDealer, type Call } from '../core/auction';
import type { Suit } from '../core/cards';
import { isSolved, type QuizItem } from '../core/quiz';
import {
  formatRoundId,
  isRightAssessment,
  type Answer,
  type Assessment,
  type Round,
} from '../core/round';
import type { ExplainedCall } from '../core/rules/bidding';
import { handType } from '../core/rules/hand-facts';
import { sameCall } from '../core/rules/strain';
import type { Seat } from '../core/seats';
import {
  callText,
  declarerText,
  meaningText,
  handText,
  handTypeNames,
  rankSign,
  resultText,
  seatNames,
  statementReason,
  shapeName,
  shapeText,
  statementText,
  suitCount,
  suitSymbols,
} from '../i18n/bridge.de';
import { texts } from '../i18n/de';
import { termsIn } from '../i18n/glossary.de';
import { explainCall, explainWrongCall } from '../i18n/explain.de';
import { SUIT_ORDER } from './cards';
import { cloneTemplate, part, setIcon, setOptional, setText } from './template';

function setVerdict(view: ParentNode, answer: 'right' | 'wrong' | 'shown'): void {
  part(view, 'title').textContent = texts.verdicts[answer];
  setIcon(view, answer === 'wrong' ? 'wrong' : 'right');
  part(view, 'verdict').classList.add(answer === 'wrong' ? 'is-wrong' : 'is-right');
}

/** Explains the technical terms that the panel uses up to now, folded away. */
function addTerms(view: ParentNode): void {
  const used = [...view.querySelectorAll('h2, p, li, label')].map((element) => element.textContent);
  const terms = termsIn(used.join(' '));
  part(view, 'terms').hidden = terms.length === 0;
  part(view, 'terms-title').textContent = texts.termsTitle(
    terms.map(({ name }) => name).join(', '),
  );
  part(view, 'terms-list').replaceChildren(
    ...terms.map(({ name, text }) => {
      const row = cloneTemplate('term');
      part(row, 'name').textContent = name;
      part(row, 'text').textContent = text;
      return row;
    }),
  );
}

const assessmentText = (value: Assessment): string =>
  texts.assessment(
    value.highCardPoints,
    value.lengthPoints,
    SUIT_ORDER.map((suit) => `${suitSymbols[suit]}${value.lengths[suit]}`).join(' '),
    handTypeNames[value.type],
  );

/** Shows how the own hand is evaluated, suit by suit. */
export function assessedPanel(round: Round, answer: Answer<Assessment>): DocumentFragment {
  const view = cloneTemplate('panel-assessed');
  const hand = round.facts.south;
  const right = answer !== 'shown' && isRightAssessment(answer, hand);
  setVerdict(view, answer === 'shown' ? 'shown' : right ? 'right' : 'wrong');
  setOptional(view, 'given', answer === 'shown' || right ? undefined : assessmentText(answer));
  setText(part(view, 'right'), assessmentText({ ...hand, type: handType(hand) }));
  const row = (suit: Suit) => {
    const cards = round.deal.south.filter((card) => card.suit === suit).map(rankSign);
    const points = hand.suitPoints[suit];
    const length = hand.lengths[suit];
    const extra = points >= 3 ? Math.max(0, length - 4) : 0;
    const line = cloneTemplate('breakdown-row');
    setText(
      part(line, 'text'),
      `${suitSymbols[suit]} ${cards.join(' ') || '–'}: ${texts.suitValue(points, length, extra)}`,
    );
    return line;
  };
  part(view, 'breakdown').replaceChildren(...SUIT_ORDER.map(row));
  part(view, 'points').textContent = texts.pointsText(
    hand.highCardPoints,
    hand.lengthPoints - hand.highCardPoints,
  );
  part(view, 'shape-title').textContent = texts.shapeTitle(shapeText(hand), shapeName(hand));
  const longestFirst = [...SUIT_ORDER].sort((a, b) => hand.lengths[b] - hand.lengths[a]);
  part(view, 'shape').textContent = texts.shapeText(
    longestFirst.map((suit) => suitCount(hand.lengths[suit], suit)).join(', '),
    shapeText(hand),
    handType(hand),
  );
  return view;
}

/** Shows whether South's call was right, and why. */
export function feedbackPanel(round: Round, index: number, answer: Answer<Call>): DocumentFragment {
  const view = cloneTemplate('panel-feedback');
  const { call, reason, evidence, note } = explainCall(round, index);
  const wrong = answer !== 'shown' && !sameCall(answer, call) ? answer : undefined;
  setVerdict(view, answer === 'shown' ? 'shown' : wrong ? 'wrong' : 'right');
  setOptional(view, 'given', wrong && texts.yourCall(callText(wrong)));
  setText(part(view, 'right'), texts.rightCall(callText(call)));
  setText(part(view, 'reason'), reason);
  setOptional(view, 'evidence', evidence);
  setOptional(view, 'objection', wrong && explainWrongCall(round, index, wrong));
  setOptional(view, 'note', note);
  addTerms(view);
  setText(
    part(view, 'continue'),
    wrong || answer === 'shown' ? texts.continueWith(callText(call)) : texts.continue,
  );
  return view;
}

const questionText = ({ seat, call }: { readonly seat: Seat; readonly call: Call }): string =>
  texts.question(seatNames[seat], callText(call));

/** Asks what a call shows. */
export function quizPanel(
  entry: ExplainedCall & { readonly seat: Seat },
  items: readonly QuizItem[],
): DocumentFragment {
  const view = cloneTemplate('panel-quiz');
  setText(part(view, 'question'), questionText(entry));
  part(view, 'statements').replaceChildren(
    ...items.map(({ statement }) => {
      const row = cloneTemplate('statement');
      setText(part(row, 'text'), statementText(statement, entry.seat));
      return row;
    }),
  );
  addTerms(view);
  return view;
}

/** Shows which statements were certain, and why. */
export function quizResultPanel(
  entry: ExplainedCall & { readonly seat: Seat },
  items: readonly QuizItem[],
  answer: Answer<readonly number[]>,
): DocumentFragment {
  const view = cloneTemplate('panel-quiz-result');
  setText(part(view, 'question'), questionText(entry));
  const asksForcing = items.some(({ statement }) => statement.type === 'forcing');
  setOptional(view, 'meaning', meaningText(entry, !asksForcing));
  part(view, 'statements').replaceChildren(
    ...items.map((item, index) => {
      const row = cloneTemplate('statement-result');
      const chosen = answer === 'shown' ? item.certain : answer.includes(index);
      const right = chosen === item.certain;
      const mark = right ? 'right' : item.certain ? 'missed' : 'wrong';
      // The solution has no answer to judge: what is not certain gets no tick.
      const open = answer === 'shown' && !item.certain;
      setIcon(row, open ? 'wrong' : mark);
      part(row, 'outcome').classList.add(open ? 'is-open' : right ? 'is-right' : 'is-wrong');
      setText(part(row, 'text'), statementText(item.statement, entry.seat));
      const truth = item.certain ? texts.certain : texts.uncertain;
      part(row, 'mark').textContent =
        answer === 'shown' ? truth : `${texts.marks[mark]} · ${truth}`;
      setText(part(row, 'reason'), statementReason(item, entry));
      return row;
    }),
  );
  addTerms(view);
  return view;
}

/** Whether an answer to a quiz counts as solved. */
export const isQuizSolved = (
  items: readonly QuizItem[],
  answer: Answer<readonly number[]>,
): boolean => answer !== 'shown' && isSolved(items, answer);

/** Shows the contract of a finished round. */
export function endPanel(round: Round): DocumentFragment {
  const view = cloneTemplate('panel-end');
  const result = auctionResult(round.bidding.auction);
  if (!result) throw new Error('The bidding is not finished');
  setText(part(view, 'result'), resultText(result));
  setText(part(view, 'declarer'), declarerText(result));
  part(view, 'next').textContent = texts.nextDealer(seatNames[nextDealer(round.id.dealer)]);
  part(view, 'id').textContent = texts.roundId(formatRoundId(round.id));
  return view;
}

/** Explains all calls of one player. */
export function playerPanel(
  round: Round,
  seat: Seat,
  wrongCalls: Readonly<Record<number, Call>>,
): DocumentFragment {
  const view = cloneTemplate('panel-player');
  part(view, 'name').textContent = seat === 'south' ? texts.you : seatNames[seat];
  part(view, 'value').textContent = handText(round.facts[seat]);
  part(view, 'calls').replaceChildren(
    ...round.bidding.calls.flatMap((entry, index) => {
      if (entry.seat !== seat) return [];
      const row = cloneTemplate('explanation');
      const { call, reason, evidence, note, alternative } = explainCall(round, index);
      const given = wrongCalls[index];
      setText(part(row, 'call'), `${callText(call)}:`);
      setText(part(row, 'reason'), reason);
      setOptional(row, 'evidence', evidence);
      setOptional(row, 'given', given && texts.yourCallWas(callText(given)));
      setOptional(row, 'alternative', alternative);
      setOptional(row, 'note', note);
      return [row];
    }),
  );
  addTerms(view);
  return view;
}
