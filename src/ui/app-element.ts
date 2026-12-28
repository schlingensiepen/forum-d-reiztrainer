import { nextDealer, type Call } from '../core/auction';
import { addAnswer, chooseRound } from '../core/learning';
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
  type Answer,
  type Assessment,
  type Progress,
  type Round,
} from '../core/round';
import { SEATS } from '../core/seats';
import { sameCall } from '../core/rules/strain';
import { callName, handText, seatNames } from '../i18n/bridge.de';
import { texts } from '../i18n/de';
import { assessmentPanel } from './assessment-panel';
import type { BiddingBoxElement } from './bidding-box-element';
import type { HandElement } from './hand-element';
import { install, installWay, watchInstall } from './install';
import type { MenuElement } from './menu-element';
import {
  assessedPanel,
  endPanel,
  feedbackPanel,
  isQuizSolved,
  playerPanel,
  quizPanel,
  quizResultPanel,
} from './panels';
import { load, save, type Settings, type Stored } from './store';
import type { TableElement } from './table-element';
import { cloneTemplate, part } from './template';

/** Pause between two calls of the other players. */
const CALL_PAUSE = 600;
/** How long the latest call stays visible at level 2. */
const CALL_VISIBLE = 2500;
/** Rounds between two hints that the trainer can be installed. */
const HINT_INTERVAL = 10;

/** Loads the waiting new version. */
export type Update = () => void;

const writeCalls = (round: Round): string =>
  round.bidding.calls.map(({ call }) => callName(call)).join(', ');

const randomNumber = (): number => crypto.getRandomValues(new Uint32Array(1))[0] as number;

/** Root widget: runs the rounds and keeps everything on the screen up to date. */
export class AppElement extends HTMLElement {
  #stored: Stored = load();
  #round!: Round;
  #progress: Progress = START;
  /** Call that is still visible at level 2. */
  #latest: number | 'none' = 'none';
  #callTimer = 0;
  #fadeTimer = 0;
  #panelKey = '';
  #showInstallHint = false;
  #update: Update | undefined;

  /** Builds the page and continues the stored round, if there is one. */
  connectedCallback(): void {
    if (this.hasChildNodes()) return;
    this.append(cloneTemplate('app'));
    this.#menu.connect({
      change: (settings) => this.#change(settings),
      start: (id) => this.#start(createRound(id)),
      resetScores: () => this.#store('scores', {}),
    });
    this.addEventListener('click', (event) => this.#onClick(event));
    this.addEventListener('frd-call', (event) => {
      this.#answerCall((event as CustomEvent<Answer<Call>>).detail);
    });
    document.addEventListener('keydown', (event) => this.#onKey(event));
    watchInstall(() => this.#render());
    if (!this.#resume()) this.#nextRound();
    // Also closed with the Escape key: that counts as an answer too.
    this.#intro.addEventListener('close', () => this.#store('told', { introduction: true }));
    if (!this.#stored.told.introduction) this.#intro.showModal();
  }

  /** Offers a new version at the end of the round. */
  offerUpdate(update: Update): void {
    this.#update = update;
    this.#render();
  }

  get #menu(): MenuElement {
    return this.querySelector('frd-menu') as MenuElement;
  }

  get #intro(): HTMLDialogElement {
    return part(this, 'intro');
  }

  get #box(): BiddingBoxElement {
    return this.querySelector('frd-bidding-box') as BiddingBoxElement;
  }

  #store<K extends keyof Stored>(key: K, value: Stored[K]): void {
    this.#stored = { ...this.#stored, [key]: value };
    if (!save(key, value)) this.#notStored = true;
  }
  #notStored = false;

  #change(settings: Partial<Settings>): void {
    this.#store('settings', { ...this.#stored.settings, ...settings });
    if (settings.level) this.#showLatest();
    this.#render();
  }

  // Course of a round

  #resume(): boolean {
    const saved = this.#stored.round;
    const id = saved && parseRoundId(saved.id);
    if (!saved || !id) return false;
    const round = createRound(id);
    if (writeCalls(round) !== saved.calls) return false;
    this.#round = round;
    const { phase } = saved.progress;
    // Evaluations stored by older versions lack the kind of distribution: ask again.
    const outdated =
      phase.name === 'assess' && typeof phase.answer === 'object' && !('type' in phase.answer);
    this.#enter(outdated ? START : saved.progress);
    return true;
  }

  #nextRound(): void {
    const { settings, counters, scores } = this.#stored;
    this.#start(
      chooseRound(
        { ruleSet: settings.ruleSet, dealer: counters.dealer },
        settings.selection === 'targeted' ? scores : undefined,
        randomNumber,
      ),
    );
  }

  #start(round: Round): void {
    this.#round = round;
    this.#showInstallHint = false;
    const { counters } = this.#stored;
    this.#store('counters', {
      ...counters,
      started: counters.started + 1,
      dealer: nextDealer(round.id.dealer),
    });
    this.#enter(START);
  }

  /** Moves on to a new state of the round, stores and shows it. */
  #enter(progress: Progress): void {
    const before = this.#progress;
    this.#progress = progress;
    this.#store('round', {
      id: formatRoundId(this.#round.id),
      calls: writeCalls(this.#round),
      progress,
    });
    if (progress.visible > 0 && progress.visible !== before.visible) {
      this.#announceCall(progress.visible - 1);
    }
    if (progress.visible !== before.visible) this.#showLatest();
    window.clearTimeout(this.#callTimer);
    if (progress.phase.name === 'calling') {
      const wait = this.#stored.settings.level === 2 && progress.visible > 0;
      this.#callTimer = window.setTimeout(() => this.#reveal(), wait ? CALL_VISIBLE : CALL_PAUSE);
    }
    this.#render();
  }

  #reveal(): void {
    const { quiz } = this.#stored.settings;
    this.#enter(this.#finishIfDone(revealCall(this.#round, this.#progress, quiz)));
  }

  #finishIfDone(progress: Progress): Progress {
    if (progress.phase.name !== 'end') return progress;
    const { counters, settings } = this.#stored;
    const finished = counters.finished + 1;
    this.#store('counters', { ...counters, finished });
    this.#showInstallHint =
      settings.installHint === 'on' && (finished === 1 || finished % HINT_INTERVAL === 0);
    return progress;
  }

  #announceCall(index: number): void {
    const entry = this.#round.bidding.calls[index];
    if (!entry) return;
    part(this, 'live').textContent = texts.announcement(
      seatNames[entry.seat],
      callName(entry.call),
    );
  }

  /** At level 2 the latest call is visible for a moment only. */
  #showLatest(): void {
    window.clearTimeout(this.#fadeTimer);
    this.#latest = this.#progress.visible > 0 ? this.#progress.visible - 1 : 'none';
    this.#fadeTimer = window.setTimeout(() => {
      this.#latest = 'none';
      this.#showTable();
    }, CALL_VISIBLE);
  }

  #score(task: string, right: boolean): void {
    this.#store('scores', addAnswer(this.#stored.scores, task, right));
  }

  #answerAssessment(answer: Answer<Assessment>): void {
    const right = answer !== 'shown' && isRightAssessment(answer, this.#round.facts.south);
    this.#score('BEWERTUNG', right);
    this.#enter({ ...this.#progress, phase: { name: 'assess', answer } });
  }

  #answerCall(answer: Answer<Call>): void {
    const { phase, visible } = this.#progress;
    const entry = this.#round.bidding.calls[visible];
    if (phase.name !== 'south' || phase.answer || !entry) return;
    this.#score(entry.task, answer !== 'shown' && sameCall(answer, entry.call));
    this.#enter(answerCall(this.#round, this.#progress, answer));
  }

  #answerQuiz(answer: Answer<readonly number[]>): void {
    const { phase } = this.#progress;
    if (phase.name !== 'quiz' || phase.answer) return;
    const items = quizOf(this.#round, phase.index, 'all');
    const task = this.#round.bidding.calls[phase.index]?.task ?? '';
    this.#score(`QUIZ:${task}`, isQuizSolved(items, answer));
    this.#enter({ ...this.#progress, phase: { ...phase, answer } });
  }

  #continue(): void {
    const { quiz } = this.#stored.settings;
    this.#enter(this.#finishIfDone(continueRound(this.#round, this.#progress, quiz)));
  }

  // Input

  #onClick(event: Event): void {
    const button = (event.target as Element).closest<HTMLElement>('[data-action]');
    if (!button) return;
    const value = button.dataset['value'];
    const { phase } = this.#progress;
    switch (button.dataset['action']) {
      case 'menu':
        return this.#menu.open({
          settings: this.#stored.settings,
          scores: this.#stored.scores,
          roundId: formatRoundId(this.#round.id),
        });
      case 'introduction':
        this.#menu.close();
        return this.#intro.showModal();
      case 'intro-close':
        return this.#intro.close();
      case 'level':
        return this.#change({ level: value === '2' ? 2 : 1 });
      case 'rules':
        return this.#change({ ruleSet: value === 'D+' ? 'D+' : 'D' });
      case 'show':
        if (phase.name === 'assess') return this.#answerAssessment('shown');
        return this.#answerQuiz('shown');
      case 'check':
        return phase.name === 'quiz' ? this.#answerQuiz(this.#checked()) : undefined;
      case 'continue':
        return this.#continue();
      case 'next-round':
        return this.#nextRound();
      case 'seat': {
        const seat = SEATS.find((name) => name === value);
        return seat && this.#enter({ ...this.#progress, phase: { name: 'end', seat } });
      }
      case 'result':
        return this.#enter({ ...this.#progress, phase: { name: 'end' } });
      case 'install':
        void install();
        return this.#hideInstallHint();
      case 'install-later':
        return this.#hideInstallHint();
      case 'install-never':
        this.#showInstallHint = false;
        return this.#change({ installHint: 'off' });
      case 'update':
        return this.#update?.();
    }
  }

  #hideInstallHint(): void {
    this.#showInstallHint = false;
    this.#render();
  }

  #checked(): number[] {
    const boxes = this.querySelectorAll<HTMLInputElement>('.statement input');
    return [...boxes].flatMap((box, index) => (box.checked ? [index] : []));
  }

  #onKey(event: KeyboardEvent): void {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    if (this.#menu.isOpen || this.#intro.open) return;
    const target = event.target as Element;
    const key = event.key.toLowerCase();
    const click = (selector: string) => {
      const button = this.querySelector<HTMLElement>(selector);
      if (button) event.preventDefault();
      button?.click();
    };
    if (key === 'enter') {
      if (!target.closest('button, summary')) click('.panel .primary');
      return;
    }
    if (key === 'm') return click('[data-action="menu"]');
    const { phase } = this.#progress;
    const answered = 'answer' in phase && !!phase.answer;
    if (phase.name === 'south' && !answered) return this.#onBiddingKey(key);
    if (key === 'l' && !answered) return click('.panel [data-action="show"]');
    if (phase.name === 'quiz' && /^[1-5]$/.test(key)) {
      this.querySelectorAll<HTMLElement>('.statement input')[Number(key) - 1]?.click();
    }
    if (phase.name === 'end') {
      const seat = { n: 'north', o: 'east', s: 'south', w: 'west' }[key];
      if (seat) click(`[data-action="seat"][data-value="${seat}"]`);
      if (key === 'escape') click('[data-action="result"]');
    }
  }

  #onBiddingKey(key: string): void {
    const strain = { t: 'clubs', k: 'diamonds', c: 'hearts', p: 'spades', s: 'notrump' }[key];
    const word = { '0': 'pass', x: 'double', r: 'redouble' }[key];
    if (/^[1-7]$/.test(key)) this.#box.chooseLevel(Number(key));
    else if (strain) this.#box.bid(strain);
    else if (word) this.#box.say(word);
    else if (key === 'a') this.#answerCall('shown');
  }

  // Output

  #render(): void {
    const { settings, counters } = this.#stored;
    const { phase } = this.#progress;
    const waiting = phase.name === 'south' && !phase.answer;
    this.dataset['phase'] = waiting ? 'south' : phase.name === 'end' ? 'end' : 'panel';
    document.documentElement.dataset['colors'] = settings.colors;
    part(this, 'round').textContent = texts.round(counters.started);
    for (const button of this.querySelectorAll<HTMLElement>('.switch button')) {
      const { action, value } = button.dataset;
      const current = action === 'level' ? String(settings.level) : settings.ruleSet;
      button.setAttribute('aria-pressed', String(value === current));
    }
    const later = settings.ruleSet !== this.#round.id.ruleSet;
    const notice = later
      ? texts.ruleSetLater(texts.ruleSets[settings.ruleSet])
      : this.#notStored
        ? texts.notStored
        : '';
    part(this, 'notice').textContent = notice;
    part(this, 'notice').hidden = !notice;

    this.#showTable();
    const hand = this.querySelector('frd-hand') as HandElement;
    hand.hidden = phase.name === 'end';
    const evaluated = phase.name !== 'assess';
    hand.show(this.#round.deal.south, evaluated ? handText(this.#round.facts.south) : '');
    this.#box.hidden = !waiting;
    this.#showPanel(waiting);
  }

  #showTable(): void {
    const { phase } = this.#progress;
    const all = this.#stored.settings.level === 1 || phase.name === 'end';
    (this.querySelector('frd-table') as TableElement).show({
      round: this.#round,
      progress: this.#progress,
      only: all ? undefined : this.#latest,
    });
  }

  /** Replaces the panel when the exercise changes; a half-filled answer stays untouched. */
  #showPanel(waiting: boolean): void {
    const { phase, visible } = this.#progress;
    const extras = [this.#showInstallHint && installWay(), !!this.#update];
    const key = JSON.stringify([
      this.#round.id,
      visible,
      phase,
      ...(phase.name === 'end' ? extras : []),
    ]);
    if (key === this.#panelKey) return;
    this.#panelKey = key;
    const panel = part(this, 'panel');
    panel.replaceChildren(this.#panelContent());
    panel.scrollTop = 0;
    if (waiting) {
      this.#box.show(this.#round.steps[visible]?.auction ?? this.#round.bidding.auction);
      part(this, 'live').append(` ${texts.yourTurn}`);
    }
    panel.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
    // On a phone the explanation stands below the four hands.
    const explaining = phase.name === 'end' && phase.seat;
    window.scrollTo(0, explaining ? panel.offsetTop - window.innerHeight * 0.4 : 0);
  }

  #panelContent(): DocumentFragment {
    const { phase, visible, wrongCalls } = this.#progress;
    const round = this.#round;
    switch (phase.name) {
      case 'assess':
        return phase.answer
          ? assessedPanel(round, phase.answer)
          : assessmentPanel((assessment) => this.#answerAssessment(assessment));
      case 'calling':
        return cloneTemplate('panel-idle');
      case 'south':
        return phase.answer
          ? feedbackPanel(round, visible, phase.answer)
          : cloneTemplate('panel-hint');
      case 'quiz': {
        const entry = round.bidding.calls[phase.index];
        if (!entry) throw new RangeError(`No call at position ${phase.index}`);
        const items = quizOf(round, phase.index, 'all');
        return phase.answer ? quizResultPanel(entry, items, phase.answer) : quizPanel(entry, items);
      }
      case 'end': {
        if (phase.seat) return playerPanel(round, phase.seat, wrongCalls);
        const view = endPanel(round);
        part(view, 'extra').append(...this.#extras());
        return view;
      }
    }
  }

  #extras(): DocumentFragment[] {
    const extras: DocumentFragment[] = [];
    if (this.#update) extras.push(cloneTemplate('update'));
    const way = installWay();
    if (this.#showInstallHint && way !== 'none') {
      const hint = cloneTemplate('install');
      part(hint, 'install').hidden = way !== 'button';
      part(hint, 'how-ios').hidden = way !== 'by-hand';
      // Safari does not tell whether the trainer is on the home screen already.
      part(hint, 'have').hidden = way !== 'by-hand';
      extras.push(hint);
    }
    return extras;
  }
}
