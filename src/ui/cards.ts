import type { Card, Suit } from '../core/cards';
import { cardName, rankSign, suitSymbols } from '../i18n/bridge.de';
import { cloneTemplate, part } from './template';

/** Order in which a hand is laid out, so that black and red alternate. */
export const SUIT_ORDER: readonly Suit[] = ['spades', 'hearts', 'clubs', 'diamonds'];

/** Cards of a hand, sorted for display. */
export const sorted = (cards: readonly Card[]): Card[] =>
  SUIT_ORDER.flatMap((suit) =>
    cards.filter((card) => card.suit === suit).sort((a, b) => b.rank - a.rank),
  );

/** Creates the picture of a card. */
export function cardView(card: Card, index: number): DocumentFragment {
  const view = cloneTemplate('card');
  const element = part(view, 'card');
  element.dataset['suit'] = card.suit;
  element.dataset['rank'] = rankSign(card);
  element.style.setProperty('--index', String(index));
  element.setAttribute('aria-label', cardName(card));
  part(view, 'rank').textContent = rankSign(card);
  const suit = part(view, 'suit');
  suit.textContent = suitSymbols[card.suit];
  suit.dataset['suit'] = card.suit;
  return view;
}
