import type { Scores } from '../core/learning';
import { parseRoundId, type RoundId } from '../core/round';
import { taskGroup, taskGroups, texts } from '../i18n/de';
import { installWay } from './install';
import type { Settings } from './store';
import { cloneTemplate, part } from './template';

/** What the menu shows. */
export interface MenuView {
  readonly settings: Settings;
  readonly scores: Scores;
  readonly roundId: string;
}

/** What the menu can trigger. */
export interface MenuActions {
  readonly change: (settings: Partial<Settings>) => void;
  readonly start: (id: RoundId) => void;
  readonly resetScores: () => void;
}

/** Settings, learning progress and choice of a round. */
export class MenuElement extends HTMLElement {
  #actions: MenuActions | undefined;

  /** Connects the menu once. */
  connect(actions: MenuActions): void {
    this.#actions = actions;
    this.append(cloneTemplate('menu'));
    this.addEventListener('change', (event) => {
      const select = event.target as HTMLSelectElement;
      const name = select.dataset['setting'];
      if (name) actions.change({ [name]: select.value });
    });
    this.addEventListener('click', (event) => this.#onClick(event));
    part(this, 'start').addEventListener('submit', (event) => {
      event.preventDefault();
      const id = parseRoundId(part<HTMLInputElement>(this, 'given-id').value);
      part(this, 'id-error').textContent = id ? '' : texts.invalidId;
      if (!id) return;
      this.#dialog.close();
      actions.start(id);
    });
  }

  /** Opens the menu. */
  open({ settings, scores, roundId }: MenuView): void {
    for (const select of this.querySelectorAll<HTMLSelectElement>('[data-setting]')) {
      select.value = String(settings[select.dataset['setting'] as keyof Settings]);
    }
    const way = installWay();
    part(this, 'install').hidden = way !== 'button';
    part(this, 'install-ios').hidden = way !== 'by-hand';
    part(this, 'id').textContent = roundId;
    part<HTMLInputElement>(this, 'given-id').value = '';
    part(this, 'id-error').textContent = '';
    this.#showScores(scores);
    this.#dialog.showModal();
  }

  /** Closes the menu. */
  close(): void {
    this.#dialog.close();
  }

  /** Whether the menu covers the trainer. */
  get isOpen(): boolean {
    return this.#dialog.open;
  }

  get #dialog(): HTMLDialogElement {
    return this.querySelector('dialog') as HTMLDialogElement;
  }

  #onClick(event: Event): void {
    const button = (event.target as Element).closest<HTMLElement>('[data-action]');
    switch (button?.dataset['action']) {
      case 'close':
        return this.#dialog.close();
      case 'reset':
        return this.#askReset(true);
      case 'reset-cancelled':
        return this.#askReset(false);
      case 'reset-confirmed':
        this.#actions?.resetScores();
        return this.#showScores({});
    }
  }

  #askReset(ask: boolean): void {
    part(this, 'confirm').hidden = !ask;
    part(this, 'reset').hidden = ask;
  }

  #showScores(scores: Scores): void {
    this.#askReset(false);
    const groups = Object.keys(taskGroups).flatMap((group) => {
      const own = Object.entries(scores).filter(([task]) => taskGroup(task) === group);
      if (own.length === 0) return [];
      const row = cloneTemplate('score-row');
      const total = (key: 'asked' | 'right') => own.reduce((sum, [, score]) => sum + score[key], 0);
      part(row, 'name').textContent = taskGroups[group] ?? group;
      part(row, 'asked').textContent = String(total('asked'));
      part(row, 'right').textContent = String(total('right'));
      return [row];
    });
    part(this, 'rows').replaceChildren(...groups);
    part(this, 'scores').hidden = groups.length === 0;
    part(this, 'no-scores').hidden = groups.length > 0;
    part(this, 'reset').hidden = groups.length === 0;
  }
}
