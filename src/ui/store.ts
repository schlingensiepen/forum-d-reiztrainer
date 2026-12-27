import type { Scores } from '../core/learning';
import type { QuizMode } from '../core/quiz';
import type { Progress } from '../core/round';
import type { RuleSet } from '../core/rules/bidding';
import type { Seat } from '../core/seats';

/** Choices of the player. */
export interface Settings {
  /** 1: all calls stay visible; 2: only the latest call, for a short time. */
  readonly level: 1 | 2;
  readonly ruleSet: RuleSet;
  readonly quiz: QuizMode;
  readonly selection: 'targeted' | 'random';
  readonly colors: 'two' | 'four';
  readonly installHint: 'on' | 'off';
}

/** Numbers that outlive a round. */
export interface Counters {
  readonly started: number;
  readonly finished: number;
  readonly dealer: Seat;
}

/** What the player has already been told. */
export interface Told {
  readonly introduction: boolean;
}

/** The running round. */
export interface SavedRound {
  readonly id: string;
  /** The bidding in words; differs after an update of the rules. */
  readonly calls: string;
  readonly progress: Progress;
}

/** Everything the trainer remembers on this device. */
export interface Stored {
  readonly settings: Settings;
  readonly scores: Scores;
  readonly counters: Counters;
  readonly told: Told;
  readonly round: SavedRound | null;
}

/** State before the first visit. */
export const DEFAULTS: Stored = {
  settings: {
    level: 1,
    ruleSet: 'D',
    quiz: 'all',
    selection: 'targeted',
    colors: 'two',
    installHint: 'on',
  },
  scores: {},
  counters: { started: 0, finished: 0, dealer: 'north' },
  told: { introduction: false },
  round: null,
};

const PREFIX = 'frd.v1.';

/** Reads the stored state; anything missing or unreadable falls back to its default. */
export function load(): Stored {
  const read = <K extends keyof Stored>(key: K): Stored[K] => {
    try {
      const value = JSON.parse(localStorage.getItem(PREFIX + key) ?? 'null') as Stored[K] | null;
      if (value === null || typeof value !== 'object') return DEFAULTS[key];
      return key === 'round' ? value : { ...DEFAULTS[key], ...value };
    } catch {
      return DEFAULTS[key];
    }
  };
  return {
    settings: read('settings'),
    scores: read('scores'),
    counters: read('counters'),
    told: read('told'),
    round: read('round'),
  };
}

/**
 * Stores one part of the state.
 *
 * @returns False if the browser does not allow it; the trainer then runs without memory.
 */
export function save<K extends keyof Stored>(key: K, value: Stored[K]): boolean {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
