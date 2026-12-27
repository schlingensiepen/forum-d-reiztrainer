import { isMajor, rank } from '../strain';
import {
  goodSevenCardSuit,
  newSuitOverMajor,
  newSuitOverMinor,
  ownGoodSix,
  strongJumpSuit,
} from '../suit-choice';
import type { RuleTable } from '../table';
import { hasMajor, stopsOthers } from '../conditions';

/** Antwort auf 1♥/1♠ (rechter Gegner passt) */
const A1M: RuleTable = [
  {
    id: 'A1M01',
    task: 'ANT-PASSE',
    hand: [(v) => v.len(v.partner) >= 3, (v) => v.fv < 6],
    call: 'pass',
    promise: { strength: [{ in: 'FL', max: 5 }] },
    forcing: 'none',
  },
  {
    id: 'A1M02',
    task: 'ANT-PASSE',
    hand: [(v) => v.len(v.partner) < 3, (v) => v.fl < 6],
    call: 'pass',
    promise: { strength: [{ in: 'FL', max: 5 }] },
    forcing: 'none',
  },
  {
    id: 'A1M03',
    task: 'ANT-HEBUNG',
    hand: [(v) => v.len(v.partner) >= 3, (v) => v.fv >= 13, (v) => v.fv <= 14],
    call: { level: 4, in: 'partner' },
    promise: { strength: [{ in: 'FV', min: 13, max: 14 }], length: [{ of: 'partner', min: 3 }] },
    forcing: 'none',
  },
  {
    id: 'A1M04',
    task: 'ANT-HEBUNG',
    hand: [(v) => v.len(v.partner) >= 3, (v) => v.fv >= 11, (v) => v.fv <= 12],
    call: { level: 3, in: 'partner' },
    promise: { strength: [{ in: 'FV', min: 11, max: 12 }], length: [{ of: 'partner', min: 3 }] },
    forcing: 'invitational',
  },
  {
    id: 'A1M05',
    task: 'ANT-HEBUNG',
    hand: [(v) => v.len(v.partner) >= 3, (v) => v.fv >= 6, (v) => v.fv <= 10],
    call: { level: 2, in: 'partner' },
    promise: { strength: [{ in: 'FV', min: 6, max: 10 }], length: [{ of: 'partner', min: 3 }] },
    forcing: 'none',
  },
  {
    id: 'A1M06',
    task: 'ANT-SPRUNG',
    situation: [(v, x) => x !== v.partner],
    choose: strongJumpSuit,
    hand: [(v) => v.len(v.partner) < 3, (v) => v.fl >= 18],
    call: { jump: 'chosen' },
    promise: {
      strength: [{ in: 'FL', min: 18 }],
      length: [
        { of: 'chosen', min: 6 },
        { of: 'partner', max: 2 },
      ],
    },
    forcing: 'game',
  },
  {
    id: 'A1M07',
    task: 'ANT-SA',
    hand: [
      (v) => v.len(v.partner) < 3,
      (v) => v.fl >= 13,
      (v) => v.fl <= 14,
      (v) => v.balanced,
      (v) => !hasMajor(v, 4),
      (v) => stopsOthers(v),
    ],
    call: { level: 3, in: 'notrump' },
    promise: {
      strength: [{ in: 'FL', min: 13, max: 14 }],
      length: [{ of: 'partner', max: 2 }],
      balanced: true,
    },
    forcing: 'none',
  },
  {
    id: 'A1M08',
    task: 'ANT-SA',
    hand: [
      (v) => v.len(v.partner) < 3,
      (v) => v.fl >= 11,
      (v) => v.fl <= 12,
      (v) => v.balanced,
      (v) => stopsOthers(v),
      (v) => v.partner === 'spades' || v.len('spades') < 4,
    ],
    call: { level: 2, in: 'notrump' },
    promise: {
      strength: [{ in: 'FL', min: 11, max: 12 }],
      length: [{ of: 'partner', max: 2 }],
      balanced: true,
    },
    forcing: 'invitational',
  },
  {
    id: 'A1M09',
    task: 'ANT-1UEBER1',
    situation: [(v) => v.partner === 'hearts', (_, x) => x === 'spades'],
    choose: newSuitOverMajor,
    hand: [(v) => v.fl >= 6],
    call: { level: 1, in: 'spades' },
    promise: { strength: [{ in: 'FL', min: 6 }], length: [{ of: 'spades', min: 4 }] },
    forcing: 'one-round',
  },
  {
    id: 'A1M10',
    task: 'ANT-2UEBER1',
    situation: [(v) => v.partner === 'spades', (_, x) => x === 'hearts'],
    choose: newSuitOverMajor,
    hand: [(v) => v.fl >= 11],
    call: { level: 2, in: 'hearts' },
    promise: { strength: [{ in: 'FL', min: 11 }], length: [{ of: 'hearts', min: 5 }] },
    forcing: 'self-forcing',
  },
  {
    id: 'A1M11',
    task: 'ANT-2UEBER1',
    situation: [(_, x) => !isMajor(x)],
    choose: newSuitOverMajor,
    hand: [(v) => v.fl >= 11],
    call: { level: 2, in: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 11 }], length: [{ of: 'chosen', min: 4 }] },
    forcing: 'self-forcing',
  },
  {
    id: 'A1M12',
    task: 'ANT-SA',
    hand: [(v) => v.len(v.partner) < 3, (v) => v.fl >= 6, (v) => v.fl <= 10],
    call: { level: 1, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 6, max: 10 }], length: [{ of: 'partner', max: 2 }] },
    forcing: 'none',
  },
  {
    id: 'A1M13',
    task: 'ANT-HEBUNG',
    hand: [(v) => v.len(v.partner) >= 3, (v) => v.fv >= 15, (v) => v.fv <= 19],
    call: { level: 4, in: 'partner' },
    promise: { strength: [{ in: 'FV', min: 13, max: 19 }], length: [{ of: 'partner', min: 3 }] },
    forcing: 'none',
  },
];

/** Antwort auf 1♣/1♦ (rechter Gegner passt) */
const A1m: RuleTable = [
  {
    id: 'A1m01',
    task: 'ANT-SPRUNG',
    situation: [(v, x) => x !== v.partner],
    choose: strongJumpSuit,
    hand: [(v) => v.fl >= 18],
    call: { jump: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 18 }], length: [{ of: 'chosen', min: 6 }] },
    forcing: 'game',
  },
  {
    id: 'A1m02',
    task: 'ANT-SPERR',
    situation: [(v, x) => rank(x) > rank(v.partner)],
    choose: goodSevenCardSuit,
    hand: [(v) => v.f >= 4, (v) => v.f <= 8],
    call: { level: 3, in: 'chosen' },
    promise: { strength: [{ in: 'F', min: 4, max: 8 }], length: [{ of: 'chosen', min: 7 }] },
    forcing: 'none',
  },
  {
    id: 'A1m03',
    task: 'ANT-SA',
    hand: [
      (v) => v.fl >= 13,
      (v) => v.fl <= 14,
      (v) => v.balanced,
      (v) => !hasMajor(v, 4),
      (v) => stopsOthers(v),
    ],
    call: { level: 3, in: 'notrump' },
    promise: {
      strength: [{ in: 'FL', min: 13, max: 14 }],
      length: [
        { of: 'hearts', max: 3 },
        { of: 'spades', max: 3 },
      ],
      balanced: true,
    },
    forcing: 'none',
  },
  {
    id: 'A1m04',
    task: 'ANT-SA',
    hand: [
      (v) => v.fl >= 11,
      (v) => v.fl <= 12,
      (v) => v.balanced,
      (v) => !hasMajor(v, 4),
      (v) => stopsOthers(v),
    ],
    call: { level: 2, in: 'notrump' },
    promise: {
      strength: [{ in: 'FL', min: 11, max: 12 }],
      length: [
        { of: 'hearts', max: 3 },
        { of: 'spades', max: 3 },
      ],
      balanced: true,
    },
    forcing: 'invitational',
  },
  {
    id: 'A1m05',
    task: 'ANT-1UEBER1',
    situation: [(_, x) => isMajor(x)],
    choose: newSuitOverMinor,
    hand: [(v) => v.fl >= 6],
    call: { level: 1, in: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 6 }], length: [{ of: 'chosen', min: 4 }] },
    forcing: 'one-round',
  },
  {
    id: 'A1m06',
    task: 'ANT-HEBUNG',
    hand: [
      (v) => v.fv >= 11,
      (v) => v.fv <= 12,
      (v) => v.len(v.partner) >= 5,
      (v) => !hasMajor(v, 4),
    ],
    call: { level: 3, in: 'partner' },
    promise: {
      strength: [{ in: 'FV', min: 11, max: 12 }],
      length: [
        { of: 'partner', min: 5 },
        { of: 'hearts', max: 3 },
        { of: 'spades', max: 3 },
      ],
    },
    forcing: 'invitational',
  },
  {
    id: 'A1m07',
    task: 'ANT-HEBUNG',
    hand: [
      (v) => v.fv >= 6,
      (v) => v.fv <= 10,
      (v) => !hasMajor(v, 4),
      (v) =>
        v.len(v.partner) >= 5 ||
        (v.partner === 'diamonds' && v.len('diamonds') === 4 && v.len('clubs') >= 5),
    ],
    call: { level: 2, in: 'partner' },
    promise: {
      strength: [{ in: 'FV', min: 6, max: 10 }],
      length: [
        { of: 'partner', min: 4 },
        { of: 'hearts', max: 3 },
        { of: 'spades', max: 3 },
      ],
    },
    forcing: 'none',
  },
  {
    id: 'A1m08',
    task: 'ANT-1UEBER1',
    situation: [(v) => v.partner === 'clubs', (_, x) => x === 'diamonds'],
    choose: newSuitOverMinor,
    hand: [(v) => v.fl >= 6],
    call: { level: 1, in: 'diamonds' },
    promise: { strength: [{ in: 'FL', min: 6 }], length: [{ of: 'diamonds', min: 4 }] },
    forcing: 'one-round',
  },
  {
    id: 'A1m09',
    task: 'ANT-2UEBER1',
    situation: [(v) => v.partner === 'diamonds', (_, x) => x === 'clubs'],
    choose: newSuitOverMinor,
    hand: [(v) => v.fl >= 11],
    call: { level: 2, in: 'clubs' },
    promise: { strength: [{ in: 'FL', min: 11 }], length: [{ of: 'clubs', min: 4 }] },
    forcing: 'self-forcing',
  },
  {
    id: 'A1m10',
    task: 'ANT-SA',
    hand: [(v) => v.fl >= 6, (v) => v.fl <= 10],
    call: { level: 1, in: 'notrump' },
    promise: {
      strength: [{ in: 'FL', min: 6, max: 10 }],
      length: [
        { of: 'hearts', max: 3 },
        { of: 'spades', max: 3 },
      ],
    },
    forcing: 'none',
  },
  {
    id: 'A1m11',
    task: 'ANT-PASSE',
    hand: [(v) => v.fl < 6],
    call: 'pass',
    promise: { strength: [{ in: 'FL', max: 5 }] },
    forcing: 'none',
  },
  {
    id: 'A1m12',
    task: 'ANT-SA',
    hand: [(v) => v.fl >= 13],
    call: { level: 3, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 13 }] },
    forcing: 'none',
  },
  {
    id: 'A1m13',
    task: 'ANT-SA',
    call: { level: 2, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 11, max: 12 }] },
    forcing: 'invitational',
  },
];

/** Antwort auf 2♥/2♠ (Weak Two) */
const AWT: RuleTable = [
  {
    id: 'AWT7',
    task: 'WEAK2-ANTWORT',
    hand: [
      (v) => v.len(v.partner) === 2,
      (v) => v.fl >= 17,
      (v) => v.balanced,
      (v) => stopsOthers(v),
    ],
    call: { level: 3, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 17 }] },
    forcing: 'none',
  },
  {
    id: 'AWT1',
    task: 'WEAK2-ANTWORT',
    hand: [(v) => v.len(v.partner) >= 2, (v) => v.fv >= 18],
    call: { level: 4, in: 'partner' },
    promise: { length: [{ of: 'partner', min: 2 }] },
    forcing: 'none',
  },
  {
    id: 'AWT2',
    task: 'WEAK2-ANTWORT',
    hand: [(v) => v.len(v.partner) >= 2, (v) => v.fv >= 15],
    call: { level: 2, in: 'notrump' },
    promise: {
      strength: [{ in: 'FV', min: 15 }],
      length: [{ of: 'partner', min: 2 }],
      tags: ['ask-strength', 'artificial'],
    },
    forcing: 'one-round',
  },
  {
    id: 'AWT3',
    task: 'WEAK2-ANTWORT',
    hand: [(v) => v.len(v.partner) >= 4, (v) => v.fv <= 14],
    call: { level: 4, in: 'partner' },
    promise: { length: [{ of: 'partner', min: 2 }] },
    forcing: 'none',
  },
  {
    id: 'AWT4',
    task: 'WEAK2-ANTWORT',
    hand: [(v) => v.len(v.partner) === 3, (v) => v.fv >= 6, (v) => v.fv <= 14],
    call: { level: 3, in: 'partner' },
    promise: { strength: [{ in: 'FV', min: 6, max: 14 }], length: [{ of: 'partner', min: 3 }] },
    forcing: 'none',
  },
  {
    id: 'AWT6',
    task: 'WEAK2-ANTWORT',
    situation: [(v, x) => x !== v.partner],
    choose: ownGoodSix,
    hand: [(v) => v.len(v.partner) <= 1, (v) => v.fl >= 16],
    call: { cheapest: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 16 }], length: [{ of: 'chosen', min: 6 }] },
    forcing: 'one-round',
  },
  {
    id: 'AWT5',
    task: 'WEAK2-ANTWORT',
    call: 'pass',
    promise: {},
    forcing: 'none',
  },
];

/** Eröffner nach 2♥/2♠ – 2 SA */
const WWT: RuleTable = [
  {
    id: 'WWT1',
    task: 'WEAK2-FOLGE',
    hand: [(v) => v.f >= 9],
    call: { level: 4, in: 'own' },
    promise: { strength: [{ in: 'F', min: 9, max: 10 }] },
    forcing: 'none',
  },
  {
    id: 'WWT2',
    task: 'WEAK2-FOLGE',
    call: { level: 3, in: 'own' },
    promise: { strength: [{ in: 'F', min: 6, max: 8 }] },
    forcing: 'none',
  },
];

/** Antwort auf 3 SA (Gambling) */
const A3N: RuleTable = [
  {
    id: 'A3N1',
    task: 'GAMBLING',
    hand: [
      (v) => v.stops('hearts'),
      (v) => v.stops('spades'),
      (v) => v.stops('clubs') || v.stops('diamonds'),
    ],
    call: 'pass',
    promise: {},
    forcing: 'none',
  },
  {
    id: 'A3N2',
    task: 'GAMBLING',
    call: { level: 4, in: 'clubs' },
    promise: { tags: ['pass-or-correct', 'artificial'] },
    forcing: 'none',
  },
];

/** Eröffner nach 3 SA – 4♣ */
const W3N: RuleTable = [
  {
    id: 'W3N1',
    task: 'GAMBLING',
    hand: [(v) => v.len('clubs') >= 7],
    call: 'pass',
    promise: { length: [{ of: 'clubs', min: 7 }] },
    forcing: 'none',
  },
  {
    id: 'W3N2',
    task: 'GAMBLING',
    call: { level: 4, in: 'diamonds' },
    promise: { length: [{ of: 'diamonds', min: 7 }] },
    forcing: 'none',
  },
];

export const responses = { A1M, A1m, AWT, WWT, A3N, W3N };
