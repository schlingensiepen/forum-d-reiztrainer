import { SUITS } from '../core/cards';
import { suitSymbols } from '../i18n/bridge.de';

/**
 * Clones the widget template `tpl-<name>` from index.html.
 *
 * Markup is written only in index.html. Code never builds elements itself, so the
 * look of every widget can be read and changed in one place.
 *
 * @param name - Template name without the `tpl-` prefix.
 * @returns A fresh copy that is not yet part of the document.
 */
export function cloneTemplate(name: string): DocumentFragment {
  const template = document.getElementById(`tpl-${name}`);
  if (!(template instanceof HTMLTemplateElement)) {
    throw new Error(`Template "tpl-${name}" is missing in index.html`);
  }
  return document.importNode(template.content, true);
}

/**
 * Finds the slot of a widget that code may fill with text, attributes or clones.
 *
 * @param root - The cloned template or the widget it was inserted into.
 * @param name - Value of the `data-part` attribute.
 * @returns The element that carries this part name.
 */
export function part<T extends Element = HTMLElement>(root: ParentNode, name: string): T {
  const element = root.querySelector<T>(`[data-part="${name}"]`);
  if (!element) throw new Error(`Part "${name}" is missing in the template`);
  return element;
}

const SUIT_OF_SYMBOL = new Map(SUITS.map((suit) => [suitSymbols[suit], suit]));

/** Writes text into an element; suit symbols get their colour. */
export function setText(element: Element, text: string): void {
  const nodes = text.split(/([♠♥♦♣])/).map((piece) => {
    const suit = SUIT_OF_SYMBOL.get(piece);
    if (!suit) return piece;
    const symbol = cloneTemplate('suit');
    const slot = part(symbol, 'suit');
    slot.dataset['suit'] = suit;
    slot.textContent = piece;
    return symbol;
  });
  element.replaceChildren(...nodes);
}

/** Fills a slot, or hides it if there is nothing to say. */
export function setOptional(root: ParentNode, name: string, text: string | undefined): void {
  const element = part(root, name);
  element.hidden = !text;
  setText(element, text ?? '');
}

/** Shows one of the icons defined at the top of index.html. */
export const setIcon = (root: ParentNode, name: 'right' | 'wrong' | 'missed'): void =>
  part<SVGUseElement>(root, 'icon').setAttribute('href', `#icon-${name}`);
