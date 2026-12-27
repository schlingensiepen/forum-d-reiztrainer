import type { Card } from '../core/cards';
import { cardView, sorted } from './cards';
import { cloneTemplate, part, setText } from './template';

/** South's own cards with their value. */
export class HandElement extends HTMLElement {
  /** Shows a hand; the value stays empty until the player has evaluated the hand. */
  show(cards: readonly Card[], value: string): void {
    if (!this.hasChildNodes()) this.append(cloneTemplate('hand'));
    part(this, 'cards').replaceChildren(...sorted(cards).map(cardView));
    setText(part(this, 'value'), value);
  }
}
