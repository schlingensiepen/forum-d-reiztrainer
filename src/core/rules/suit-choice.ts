import { SUITS, type Suit } from '../cards';
import { bidValue } from './bidding';
import { Quality } from './hand-facts';
import { isMajor, MAJORS, MINORS, rank } from './strain';
import type { View } from './view';

/** Picks a suit for a rule; without a candidate the rule does not apply. */
export type SuitChoice = (view: View) => Suit | undefined;

const { acceptable, good, veryGood, solid } = Quality;
type Test = (view: View, suit: Suit) => boolean;

/** The longest candidates. */
function longest(view: View, candidates: readonly Suit[]): readonly Suit[] {
  const length = Math.max(...candidates.map(view.len));
  return candidates.filter((suit) => view.len(suit) === length);
}

/** The candidate with the lowest possible bid. */
const cheapest = (view: View, candidates: readonly Suit[]): Suit | undefined =>
  [...candidates].sort((a, b) => bidValue(view.bidIn(a)) - bidValue(view.bidIn(b)))[0];

/** The longest suit that passes the test, the higher one of equals. */
const best =
  (suits: (view: View) => readonly Suit[], test: Test): SuitChoice =>
  (view) =>
    longest(
      view,
      suits(view).filter((suit) => test(view, suit)),
    ).at(-1);

/** Five-card suits are bid from the top, four-card suits from the bottom. */
function naturalOrder(view: View, candidates: readonly Suit[]): Suit | undefined {
  const equals = longest(view, candidates);
  return view.len(equals[0]) >= 5 ? equals.at(-1) : cheapest(view, equals);
}

const all = () => SUITS;
const majors = () => MAJORS;
const minors = () => MINORS;
const free = (view: View) => view.freeSuits;
const notPartner = (view: View) => SUITS.filter((suit) => suit !== view.partner);
const freeNotPartner = (view: View) => view.freeSuits.filter((suit) => suit !== view.partner);
const atLeast =
  (length: number, quality = 0): Test =>
  (view, suit) =>
    view.len(suit) >= length && view.quality(suit) >= quality;
const exactly =
  (length: number, quality = 0): Test =>
  (view, suit) =>
    view.len(suit) === length && view.quality(suit) >= quality;
const both =
  (...tests: Test[]): Test =>
  (view, suit) =>
    tests.every((test) => test(view, suit));
const onLevel =
  (level: number): Test =>
  (view, suit) =>
    view.cheapestLevel(suit) === level;
const upToLevel =
  (level: number): Test =>
  (view, suit) =>
    view.cheapestLevel(suit) <= level;

/** One long suit and nothing else worth mentioning. */
export const isOneSuiter = (view: View): boolean =>
  (view.hand.shape[0] ?? 0) >= 6 && (view.hand.shape[1] ?? 0) <= 3;

/** Opening suit at the one level. */
export const openingSuit: SuitChoice = (view) => {
  const long = longest(view, SUITS);
  if (view.len(long[0]) >= 5) return long.at(-1);
  if (view.len('diamonds') !== view.len('clubs')) {
    return view.len('diamonds') > view.len('clubs') ? 'diamonds' : 'clubs';
  }
  return view.len('diamonds') >= 4 ? 'diamonds' : 'clubs';
};

/** A major that is the only suit of the hand apart from a possible four-card minor. */
const loneMajor =
  (test: Test): SuitChoice =>
  (view) =>
    [...MAJORS]
      .reverse()
      .find(
        (suit) =>
          test(view, suit) &&
          MAJORS.every((other) => other === suit || view.len(other) < 4) &&
          SUITS.every((other) => other === suit || view.len(other) < 5),
      );

export const strongSixCardMajor = loneMajor(atLeast(6, good));
export const strongFiveCardMajor = loneMajor(exactly(5, veryGood));
export const strongMajor: SuitChoice = (view) =>
  strongSixCardMajor(view) ?? strongFiveCardMajor(view);

/** Solid minor without an ace or king outside, for the gambling 3NT opening. */
export const gamblingMinor: SuitChoice = (view) =>
  MINORS.find(
    (suit) =>
      atLeast(7, solid)(view, suit) &&
      MAJORS.every((major) => view.len(major) < 4) &&
      SUITS.every(
        (other) =>
          other === suit ||
          (!view.hand.ranks[other].includes(14) && !view.hand.ranks[other].includes(13)),
      ),
  );

export const gamePreemptMajor: SuitChoice = (view) =>
  [...MAJORS]
    .reverse()
    .find(
      (suit) =>
        atLeast(8, good)(view, suit) ||
        exactly(7, solid)(view, suit) ||
        (exactly(7, good)(view, suit) && MINORS.some((minor) => view.len(minor) === 4)),
    );

export const strongMinor = best(minors, atLeast(7, good));
export const gamePreemptMinor = best(minors, atLeast(8, veryGood));
export const eightCardMinor = best(
  minors,
  (view, suit) =>
    atLeast(8, good)(view, suit) ||
    (exactly(7, good)(view, suit) &&
      MINORS.every((minor) => minor === suit || view.len(minor) === 4)),
);
export const sevenCardMinor = best(minors, exactly(7, veryGood));
export const sevenCardMajor = best(majors, exactly(7, good));
export const weakTwoMajor = best(majors, exactly(6, good));
export const goodSixCardMinor = best(minors, atLeast(6, good));

export const strongJumpSuit = best(notPartner, both(atLeast(6, veryGood), isOneSuiter));
export const goodSevenCardSuit = best(notPartner, atLeast(7, good));
export const acceptableFiveCardSuit = best(notPartner, both(atLeast(5, acceptable), upToLevel(3)));
export const goodSixUpToTwo = best(freeNotPartner, both(atLeast(6, good), upToLevel(2)));
export const goodFiveUpToTwo = best(freeNotPartner, both(atLeast(5, good), upToLevel(2)));
export const acceptableSixCardSuit = best(freeNotPartner, atLeast(6, acceptable));
export const sixOrStrongFiveUpToTwo = best(
  freeNotPartner,
  both((view, suit) => atLeast(6)(view, suit) || exactly(5, veryGood)(view, suit), upToLevel(2)),
);
export const fiveWithPoints = best(
  all,
  (view, suit) => view.len(suit) >= 5 && view.hand.suitPoints[suit] >= 3,
);
export const anyFive = best(all, atLeast(5));
export const goodFreeSix = best(free, atLeast(6, good));
export const freeSix = best(free, atLeast(6));

/** Cheapest side suit with a stopper that can be shown below 3NT. */
export const cheapestStopper: SuitChoice = (view) =>
  cheapest(
    view,
    SUITS.filter(
      (suit) =>
        suit !== view.own &&
        suit !== view.partner &&
        view.stops(suit) &&
        bidValue(view.bidIn(suit)) < bidValue({ type: 'bid', level: 3, strain: 'notrump' }),
    ),
  );

/** Four hearts next to the partner's spades. */
export const fourHearts: SuitChoice = (view) =>
  view.partner === 'spades' && view.len('hearts') >= 4 ? 'hearts' : undefined;

/** Major fit after the answer to Stayman. */
export const staymanFit: SuitChoice = (view) => {
  const strain = view.partnerBid?.strain;
  if (strain === 'notrump') {
    const major = view.len('hearts') >= view.len('spades') ? 'hearts' : 'spades';
    return view.len(major) >= 4 ? major : undefined;
  }
  return (strain === 'hearts' || strain === 'spades') && view.len(strain) >= 4 ? strain : undefined;
};

/** Major in which the partner has completed the transfer. */
export const transferredSuit: SuitChoice = (view) => {
  const strain = view.partnerBid?.strain;
  return strain === 'hearts' || strain === 'spades' ? strain : undefined;
};

/** Longer minor of at least four cards. */
export const longerMinor: SuitChoice = (view) => {
  const minor = view.len('diamonds') > view.len('clubs') ? 'diamonds' : 'clubs';
  return view.len(minor) >= 4 ? minor : undefined;
};

/** Third suit of the own side; the three level takes opening strength. */
export const thirdSuit: SuitChoice = (view) =>
  cheapest(
    view,
    longest(
      view,
      SUITS.filter(
        (suit) =>
          !view.ourSuits.has(suit) &&
          view.len(suit) >= 4 &&
          view.cheapestLevel(suit) <= (view.fl >= 13 ? 3 : 2),
      ),
    ),
  );

/** Own long suit after a response of 1NT. */
export const longSuitAfterNotrump = best(
  (view) => SUITS.filter((suit) => !view.ourSuits.has(suit)),
  both(
    onLevel(2),
    (view, suit) =>
      atLeast(6)(view, suit) ||
      (exactly(5)(view, suit) && [...view.ourSuits].every((bid) => view.len(bid) <= 2)),
  ),
);
export const ownGoodSix = best(notPartner, both(atLeast(6, good), upToLevel(3)));
export const goodSixWithJump = best(free, both(atLeast(6, good), onLevel(2)));

/** Suit the partner has asked for by a transfer. */
export const transferSuit: SuitChoice = (view) => view.partnerKnown.transferTo;

/** New suit in response to one of a major. */
export const newSuitOverMajor: SuitChoice = (view) => {
  const candidates = notPartner(view).filter(
    (suit) => view.len(suit) >= (view.partner === 'spades' && suit === 'hearts' ? 5 : 4),
  );
  if (view.fl >= 11 && candidates.length > 0) return naturalOrder(view, candidates);
  return view.fl >= 6 && view.partner === 'hearts' && view.len('spades') >= 4
    ? 'spades'
    : undefined;
};

/** New suit in response to one of a minor; below opening strength a major goes first. */
export const newSuitOverMinor: SuitChoice = (view) => {
  if (view.fl >= 13 || view.f >= 12) {
    return naturalOrder(
      view,
      notPartner(view).filter((suit) => view.len(suit) >= 4),
    );
  }
  const long = longest(
    view,
    MAJORS.filter((suit) => view.len(suit) >= 4),
  );
  if (long.length > 0) return view.len(long[0]) >= 5 ? long.at(-1) : long[0];
  if (view.partner === 'clubs') return view.len('diamonds') >= 4 ? 'diamonds' : undefined;
  return view.len('clubs') >= 4 && view.fl >= 11 ? 'clubs' : undefined;
};

/** Opener's four-card major that can still be shown at the one level. */
export const majorAtOneLevel: SuitChoice = (view) =>
  MAJORS.find(
    (suit) =>
      suit !== view.partner &&
      suit !== view.own &&
      view.len(suit) >= 4 &&
      view.cheapestLevel(suit) === 1,
  );

/** Opener's second suit; one below the opening suit is preferred because it is cheap. */
export const secondSuit: SuitChoice = (view) => {
  const candidates = freeNotPartner(view).filter(
    (suit) => suit !== view.own && view.len(suit) >= 4,
  );
  const lower = candidates.filter((suit) => view.own && rank(suit) < rank(view.own));
  return longest(view, lower.length > 0 ? lower : candidates).at(-1);
};

export const weakJumpSeven = best(free, atLeast(7, good));
export const weakJumpSix = best(free, exactly(6, good));
export const overcallOne = best(free, both(atLeast(5), onLevel(1)));
export const overcallTwo = best(free, both(atLeast(5), onLevel(2)));
export const balancingSuit = best(
  free,
  both(
    (view, suit) => atLeast(5)(view, suit) || both(exactly(4, good), onLevel(1))(view, suit),
    upToLevel(2),
  ),
);
export const newAtOne = best(freeNotPartner, both(atLeast(4), onLevel(1)));
export const cheapestNewAtOne: SuitChoice = (view) =>
  cheapest(
    view,
    freeNotPartner(view).filter((suit) => both(atLeast(4), onLevel(1))(view, suit)),
  );
export const newAtTwo = best(freeNotPartner, both(atLeast(5), onLevel(2)));
export const freeAtTwo = best(free, both(atLeast(5), onLevel(2)));
export const freeAtThree = best(free, both(atLeast(5), onLevel(3)));
export const goodNewAtThree = best(freeNotPartner, both(atLeast(5, good), onLevel(3)));
export const freeFiveCardMajor = best(
  (view) => view.freeSuits.filter((suit) => isMajor(suit)),
  atLeast(5),
);

/** Answer to a take-out double. */
export const answerToDouble: SuitChoice = (view) => {
  const major = best((seen) => seen.freeSuits.filter((suit) => isMajor(suit)), atLeast(4))(view);
  return major ?? cheapest(view, longest(view, view.freeSuits));
};

/** New suit after an overcall; the higher the level, the more it takes. */
export const newSuitAfterOvercall: SuitChoice = (view) => {
  const bothMajors =
    view.unbidMajors.length === 2 && view.len('hearts') >= 4 && view.len('spades') >= 4;
  const candidates = freeNotPartner(view).filter((suit) => {
    const level = view.cheapestLevel(suit);
    const needed = [0, 7, 11, 13][level];
    if (needed === undefined || view.fl < needed) return false;
    // With both majors four cards long a negative double says more.
    if (level === 1 && bothMajors && view.len(suit) === 4) return false;
    const fourIsEnough = level === 1 && !(suit === 'spades' && view.theirs === 'hearts');
    return view.len(suit) >= (fourIsEnough ? 4 : 5);
  });
  return naturalOrder(view, candidates);
};

/** Negative double: enough points and the majors nobody has bid. */
export const isNegativeDouble = (view: View): boolean => {
  const last = view.lastBid?.bid;
  if (!last || last.strain === 'notrump') return false;
  const upTo = (level: number) =>
    last.level < level || (last.level === level && rank(last.strain) <= rank('hearts'));
  const needed = last.level === 1 ? 7 : upTo(2) ? 8 : upTo(3) ? 10 : upTo(4) ? 12 : Infinity;
  if (view.fl < needed) return false;
  if (view.unbidMajors.length === 2) return view.len('hearts') >= 4 && view.len('spades') >= 4;
  const [major] = view.unbidMajors;
  if (major === 'spades') return view.len('spades') === 4;
  return (
    major === 'hearts' && (view.len('hearts') === 4 || (view.len('hearts') >= 5 && view.fl <= 10))
  );
};

// Rule set "D plus"

/** Suit of the partner's two-suiter: a major with a fit first, otherwise the longer one. */
export const suitOfTwo: SuitChoice = (view) => {
  const suits = view.partnerKnown.shown.filter((suit) => !view.theirSuits.has(suit));
  const fits = suits.filter((suit) => isMajor(suit) && view.common(suit) >= 8);
  return longest(view, fits.length > 0 ? fits : suits).at(-1);
};

/** Longest suit the partner has shown at length and the hand supports. */
export const partnersLongSuit = best(
  (view) => SUITS.filter((suit) => view.partnerKnown.minLength[suit] >= 4),
  atLeast(3),
);
export const freeSuit = best(
  (view) => view.freeSuits.filter((suit) => suit !== view.own),
  atLeast(4),
);
export const longestFree: SuitChoice = (view) => cheapest(view, longest(view, view.freeSuits));
export const freeMajor = best((view) => view.freeSuits.filter((suit) => isMajor(suit)), atLeast(4));
/** Major to run to after the double was redoubled. */
export const onlyFourCardMajor: SuitChoice = (view) => {
  const long = view.unbidMajors.filter((suit) => atLeast(4)(view, suit));
  return long.length === 1 && view.cheapestLevel(long[0]) === 1 ? long[0] : undefined;
};
export const sevenFreeAtThree = best(free, both(atLeast(7, good), upToLevel(3)));
export const freeMajorSeven = best(
  (view) => view.freeSuits.filter((suit) => isMajor(suit)),
  atLeast(7, good),
);
export const sixAcceptableMajor = best(majors, atLeast(6, acceptable));
export const sixAcceptableMinor = best(minors, atLeast(6, acceptable));
export const fiveCardMajor = best(majors, atLeast(5));
export const longerMajor: SuitChoice = (view) =>
  view.len('hearts') >= view.len('spades') ? 'hearts' : 'spades';
export const majorToPlay = best(
  majors,
  (view, suit) => atLeast(6)(view, suit) || atLeast(5, good)(view, suit),
);
export const jumpSixGood = best(free, both(atLeast(6, good), onLevel(2)));
export const overcallWeakTwo = best(
  free,
  (view, suit) => atLeast(6)(view, suit) || atLeast(5, good)(view, suit),
);
export const overcallPreempt = best(free, (view, suit) => {
  const level = view.cheapestLevel(suit);
  const long = atLeast(6, acceptable)(view, suit);
  if (level === 3) return long || (atLeast(5, good)(view, suit) && view.fl >= 15);
  return level === 4 && long && view.fl >= 15;
});
export const leadSuit = best(free, both(atLeast(6, good), upToLevel(3)));
export const fiveWithHonour = best(free, both(atLeast(5, acceptable), upToLevel(3)));
export const freeFiveAtThree = best(
  (view) => freeNotPartner(view).filter((suit) => isMajor(suit)),
  both(atLeast(5), upToLevel(3)),
);
/** Weak long suit that can only be shown by way of 2NT. */
export const lebensohlSuit = best(free, both(atLeast(6), onLevel(3)));
export const ownSix: SuitChoice = (view) =>
  view.own && view.len(view.own) >= 6 ? view.own : undefined;
export const unbidFour = best((view) => view.unbidMajors, atLeast(4));
