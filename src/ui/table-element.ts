import type { Progress, Round } from '../core/round';
import { SEATS, type Seat } from '../core/seats';
import { callText, seatNames, suitSymbols } from '../i18n/bridge.de';
import { cardView, SUIT_ORDER } from './cards';
import { cloneTemplate, part, setText } from './template';

/** What the table shows. */
export interface TableView {
  readonly round: Round;
  readonly progress: Progress;
  /** Only call that is visible, "none" if it has faded; undefined shows all calls. */
  readonly only?: number | 'none' | undefined;
}

/** The four seats with their calls and, at the end of the round, their cards. */
export class TableElement extends HTMLElement {
  /** Draws the table anew. */
  show(view: TableView): void {
    if (!this.hasChildNodes()) this.append(cloneTemplate('table'));
    const { phase } = view.progress;
    for (const seat of SEATS) part(this, seat).replaceChildren(seatView(seat, view));
    part(this, 'turn').style.visibility = phase.name === 'south' ? 'visible' : 'hidden';
    part(this, 'turn').hidden = phase.name === 'end';
  }
}

function seatView(seat: Seat, { round, progress, only }: TableView): DocumentFragment {
  const view = cloneTemplate('seat');
  const element = view.firstElementChild as HTMLElement;
  const { phase } = progress;
  part(view, 'name').textContent = seatNames[seat];
  part(view, 'dealer').hidden = round.id.dealer !== seat;

  const own = round.bidding.calls
    .slice(0, progress.visible)
    .flatMap((entry, index) => (entry.seat === seat ? [{ call: entry.call, index }] : []));
  const visible = only === undefined ? own : own.filter(({ index }) => index === only);
  const texts = visible.map(({ call }) => callText(call));
  if (texts.length === 0 && phase.name !== 'assess' && seat !== 'south') {
    texts.push(own.length > 0 ? '…' : '–');
  }
  part(view, 'calls').replaceChildren(
    ...texts.map((text) => {
      const chip = cloneTemplate('call');
      setText(part(chip, 'call'), text);
      part(chip, 'call').classList.toggle('none', visible.length === 0);
      return chip;
    }),
  );

  if (phase.name !== 'end') return view;
  element.classList.add('open');
  element.classList.toggle('selected', phase.seat === seat);
  element.classList.toggle('dimmed', !!phase.seat && phase.seat !== seat);
  const hand = part(view, 'hand');
  hand.hidden = false;
  hand.replaceChildren(
    ...SUIT_ORDER.map((suit) => {
      const row = cloneTemplate('suit-row');
      const symbol = part(row, 'suit');
      symbol.textContent = suitSymbols[suit];
      symbol.dataset['suit'] = suit;
      const cards = round.deal[seat].filter((card) => card.suit === suit);
      part(row, 'cards').replaceChildren(...cards.map(cardView));
      return row;
    }),
  );
  const button = part(view, 'button');
  button.hidden = false;
  button.dataset['value'] = seat;
  button.textContent = `${seatNames[seat]}: Gebote erklären`;
  return view;
}
