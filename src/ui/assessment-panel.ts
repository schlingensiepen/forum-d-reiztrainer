import type { Suit } from '../core/cards';
import type { Assessment } from '../core/round';
import { HAND_TYPES, type HandType } from '../core/rules/hand-facts';
import { texts } from '../i18n/de';
import { SUIT_ORDER } from './cards';
import { cloneTemplate, part } from './template';

type Field = 'F' | 'FL' | Suit;
const START_POINTS = 10;
const START_LENGTH = 3;
const MAX_POINTS = 40;
const HAND_SIZE = 13;
const HOLD_DELAY = 450;
const HOLD_INTERVAL = 110;

/** Fills the panel in which the player evaluates the own hand. */
export function assessmentPanel(onCheck: (assessment: Assessment) => void): DocumentFragment {
  const view = cloneTemplate('panel-assess');
  const values: Record<Field, number> = {
    F: START_POINTS,
    FL: START_POINTS,
    spades: START_LENGTH,
    hearts: START_LENGTH,
    clubs: START_LENGTH,
    diamonds: START_LENGTH,
  };
  const check = part<HTMLButtonElement>(view, 'check');
  const hint = part(view, 'hint');
  let type: HandType | undefined;
  const updateCheck = () => {
    const allCards = SUIT_ORDER.reduce((sum, suit) => sum + values[suit], 0) === HAND_SIZE;
    check.disabled = !allCards || !type;
    hint.textContent = allCards ? texts.needsType : texts.needsCards;
    hint.style.visibility = check.disabled ? 'visible' : 'hidden';
  };
  for (const field of Object.keys(values) as Field[]) {
    const slot = part(view, field);
    const max = field === 'F' || field === 'FL' ? MAX_POINTS : HAND_SIZE;
    slot.replaceChildren(cloneTemplate('counter'));
    connectCounter(slot, values[field], max, (value) => {
      values[field] = value;
      updateCheck();
    });
  }
  for (const option of HAND_TYPES) {
    part(view, option).addEventListener('change', () => {
      type = option;
      updateCheck();
    });
  }
  updateCheck();
  check.addEventListener('click', () => {
    if (!type) return;
    const { F, FL, ...lengths } = values;
    onCheck({ highCardPoints: F, lengthPoints: FL, lengths, type });
  });
  return view;
}

/** Makes plus, minus and the arrow keys change a value; a held button keeps counting. */
function connectCounter(
  slot: HTMLElement,
  start: number,
  max: number,
  onChange: (value: number) => void,
): void {
  let value = start;
  const output = part(slot, 'value');
  const add = (step: number) => {
    value = Math.min(max, Math.max(0, value + step));
    output.textContent = String(value);
    onChange(value);
  };
  output.textContent = String(value);
  for (const button of slot.querySelectorAll<HTMLElement>('[data-action]')) {
    const step = button.dataset['action'] === 'more' ? 1 : -1;
    let timer = 0;
    let held = false;
    const stop = () => window.clearTimeout(timer);
    const repeat = () => {
      if (!button.isConnected) return;
      held = true;
      add(step);
      timer = window.setTimeout(repeat, HOLD_INTERVAL);
    };
    button.addEventListener('pointerdown', () => {
      held = false;
      timer = window.setTimeout(repeat, HOLD_DELAY);
    });
    for (const end of ['pointerup', 'pointerleave', 'pointercancel']) {
      button.addEventListener(end, stop);
    }
    button.addEventListener('click', () => {
      if (!held) add(step);
      held = false;
    });
  }
  slot.addEventListener('keydown', (event) => {
    const step = { ArrowUp: 1, ArrowDown: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    add(step);
  });
}
