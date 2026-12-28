import { SUITS, type Suit } from '../cards';
import { perSuit } from './strain';

/** Ways of counting strength: high cards, with length, with distribution. */
export type Measure = 'F' | 'FL' | 'FV';
/** Lowest and highest value. */
export type Range = readonly [number, number];

/** Highest strength that is ever compared; stands for "no upper limit". */
export const NO_LIMIT = 40;

/** Special meanings of a call. */
export type Tag =
  | 'artificial'
  | 'relay'
  | 'ask-majors'
  | 'ask-strength'
  | 'ask-key-cards'
  | 'transfer'
  | 'pick-major'
  | 'pass-or-correct'
  | 'quantitative'
  | 'takeout'
  | 'negative'
  | 'penalty'
  | 'cue-bid'
  | 'new-minor'
  | 'fourth-suit'
  /** Shows a stopper and asks for further ones on the way to 3NT. */
  | 'stopper'
  /** Shows a stopper only. */
  | 'shows-stopper'
  /** Shows two suits; the partner chooses. */
  | 'two-suiter'
  /** Both majors against 1NT. */
  | 'both-majors'
  /** Asks for the longer major. */
  | 'longer-major'
  /** One long major, still unnamed. */
  | 'major-suiter'
  /** One long minor, still unnamed. */
  | 'minor-suiter'
  /** Asks which major and how strong. */
  | 'ask-suiter'
  /** The partner passes or bids the other major. */
  | 'correct-major'
  /** The partner passes or bids the other minor. */
  | 'correct-minor'
  /** 2NT that asks for 3 clubs. */
  | 'lebensohl'
  /** Double with exactly three cards for the partner's major. */
  | 'support'
  /** Double that invites to game in the partner's suit. */
  | 'game-try'
  /** Double with the last suit and a doubleton for the partner. */
  | 'snapdragon'
  /** Double that shows points only. */
  | 'values'
  /** Double that asks for the lead of this suit. */
  | 'lead';

/** What a call tells everybody at the table about the hand of the caller. */
export interface Meaning {
  /** Strength in the measure named first; used to add up both hands. */
  readonly strength: Range;
  /** Strength limits by measure. */
  readonly points: Readonly<Partial<Record<Measure, Range>>>;
  /** Trump suit and partner's length that a promise in FV is based on. */
  readonly fit?: { readonly trump: Suit; readonly partnerLength: number };
  readonly minLength: Readonly<Record<Suit, number>>;
  readonly maxLength: Readonly<Record<Suit, number>>;
  readonly balanced: boolean;
  readonly tags: ReadonlySet<Tag>;
  /** Suits shown naturally, in the order they were named. */
  readonly shown: readonly Suit[];
  /** Suit the partner is asked to bid. */
  readonly transferTo?: Suit;
}

/** The meaning of a call that promises nothing. */
export const NO_MEANING: Meaning = {
  strength: [0, NO_LIMIT],
  points: {},
  minLength: perSuit(() => 0),
  maxLength: perSuit(() => 13),
  balanced: false,
  tags: new Set(),
  shown: [],
};

/** Limits in one measure, derived from another one where that is safe. */
export function limits(meaning: Meaning, measure: Measure): Range {
  const own = meaning.points[measure];
  if (own) return own;
  // Length only adds points: a lower limit in F also holds in FL, an upper one in FL also in F.
  if (measure === 'FL') return [meaning.points.F?.[0] ?? 0, NO_LIMIT];
  if (measure === 'F') return [0, meaning.points.FL?.[1] ?? NO_LIMIT];
  return [0, NO_LIMIT];
}

/**
 * Finds what is certain when a call may have several meanings.
 *
 * @param meanings - All possible meanings, at least one.
 * @returns The strongest statement that is true for each of them.
 */
export function commonMeaning(meanings: readonly Meaning[]): Meaning {
  const [first] = meanings;
  if (!first) return NO_MEANING;
  if (meanings.length === 1) return first;
  const join = (ranges: readonly Range[]): Range => [
    Math.min(...ranges.map((range) => range[0])),
    Math.max(...ranges.map((range) => range[1])),
  ];
  const points: Partial<Record<Measure, Range>> = {};
  for (const measure of ['F', 'FL', 'FV'] as const) {
    const joined = join(meanings.map((meaning) => limits(meaning, measure)));
    if (joined[0] > 0 || joined[1] < NO_LIMIT) points[measure] = joined;
  }
  const transferTo = meanings.findLast((meaning) => meaning.transferTo)?.transferTo;
  return {
    strength: join(meanings.map((meaning) => meaning.strength)),
    points,
    minLength: perSuit((suit) => Math.min(...meanings.map((m) => m.minLength[suit]))),
    maxLength: perSuit((suit) => Math.max(...meanings.map((m) => m.maxLength[suit]))),
    balanced: meanings.every((meaning) => meaning.balanced),
    tags: new Set([...first.tags].filter((tag) => meanings.every((m) => m.tags.has(tag)))),
    shown: SUITS.filter((suit) => meanings.every((meaning) => meaning.shown.includes(suit))),
    ...(transferTo && { transferTo }),
  };
}

/**
 * Adds the meaning of a further call to what is already known about a player.
 *
 * @param known - Sum of the earlier calls.
 * @param added - Meaning of the new call.
 * @returns The combined knowledge.
 */
export function addMeaning(known: Meaning, added: Meaning): Meaning {
  const narrow = (a: Range, b: Range): Range => {
    const min = Math.max(a[0], b[0]);
    return [min, Math.max(min, Math.min(a[1], b[1]))];
  };
  const points = { ...known.points };
  for (const [measure, range] of Object.entries(added.points) as [Measure, Range][]) {
    points[measure] = narrow(points[measure] ?? [0, NO_LIMIT], range);
  }
  const transferTo = added.transferTo ?? known.transferTo;
  return {
    strength: narrow(known.strength, added.strength),
    points,
    // A balanced hand has two to five cards in every suit.
    minLength: perSuit((suit) =>
      Math.max(known.minLength[suit], added.minLength[suit], added.balanced ? 2 : 0),
    ),
    maxLength: perSuit((suit) =>
      Math.min(known.maxLength[suit], added.maxLength[suit], added.balanced ? 5 : 13),
    ),
    balanced: known.balanced || added.balanced,
    tags: added.tags,
    shown: [...new Set([...known.shown, ...added.shown])],
    ...(transferTo && { transferTo }),
  };
}
