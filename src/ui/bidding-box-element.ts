import {
  ALL_BIDS,
  isLegal,
  STRAINS,
  type Auction,
  type Call,
  type Level,
  type Strain,
} from '../core/auction';
import type { Answer } from '../core/round';
import { cloneTemplate } from './template';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5, 6, 7];
const isLevel = (value: number): value is Level => LEVELS.some((level) => level === value);
const isStrain = (value: string): value is Strain => STRAINS.some((strain) => strain === value);

/** Bidding box: level first, then suit. Sends "frd-call" with the call or "shown". */
export class BiddingBoxElement extends HTMLElement {
  #auction: Auction | undefined;
  #level: Level | undefined;

  /** Offers the calls that are allowed now. */
  show(auction: Auction): void {
    if (!this.hasChildNodes()) {
      this.append(cloneTemplate('bidding-box'));
      this.addEventListener('click', (event) => this.#onClick(event));
    }
    this.#auction = auction;
    this.#level = undefined;
    this.#update();
  }

  /** Chooses a level; choosing it again takes the choice back. */
  chooseLevel(value: number): void {
    if (!isLevel(value) || !this.#hasLegalBid(value)) return;
    this.#level = this.#level === value ? undefined : value;
    this.#update();
  }

  /** Bids the chosen level in a suit. */
  bid(strain: string): void {
    if (this.#level && isStrain(strain)) {
      this.#send({ type: 'bid', level: this.#level, strain });
    }
  }

  /** Makes a call without a level. */
  say(word: string): void {
    if (word === 'pass' || word === 'double' || word === 'redouble') this.#send({ type: word });
  }

  #onClick(event: Event): void {
    const button = (event.target as Element).closest<HTMLElement>('[data-action]');
    const value = button?.dataset['value'] ?? '';
    switch (button?.dataset['action']) {
      case 'bid-level':
        return this.chooseLevel(Number(value));
      case 'bid':
        return this.bid(value);
      case 'word':
        return this.say(value);
      case 'show':
        event.stopPropagation();
        return this.#dispatch('shown');
    }
  }

  #send(call: Call): void {
    if (this.#allows(call)) this.#dispatch(call);
  }

  #dispatch(detail: Answer<Call>): void {
    this.dispatchEvent(new CustomEvent('frd-call', { bubbles: true, detail }));
  }

  #allows(call: Call): boolean {
    return !!this.#auction && isLegal(this.#auction, call);
  }

  #hasLegalBid(level: Level): boolean {
    return ALL_BIDS.some((bid) => bid.level === level && this.#allows(bid));
  }

  #update(): void {
    for (const button of this.querySelectorAll<HTMLButtonElement>('[data-value]')) {
      const value = button.dataset['value'] ?? '';
      const level = Number(value);
      if (isLevel(level)) {
        button.disabled = !this.#hasLegalBid(level);
        button.setAttribute('aria-pressed', String(this.#level === level));
      } else if (isStrain(value)) {
        button.disabled =
          !this.#level || !this.#allows({ type: 'bid', level: this.#level, strain: value });
      } else {
        button.disabled = !this.#allows({ type: value as 'pass' | 'double' | 'redouble' });
      }
    }
  }
}
