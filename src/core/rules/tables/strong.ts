import { Quality } from '../hand-facts';
import {
  acceptableFiveCardSuit,
  anyFive,
  cheapestStopper,
  fiveWithPoints,
  strongFiveCardMajor,
  strongMajor,
  strongMinor,
} from '../suit-choice';
import type { RuleTable } from '../table';
import { holdsTrumpQueen, keyCards } from '../conditions';

/** Antwort auf 2♣ */
const A2C: RuleTable = [
  {
    id: 'A2C1',
    task: 'STARK-RELAIS',
    call: { level: 2, in: 'diamonds' },
    promise: { tags: ['relay', 'artificial'] },
    forcing: 'one-round',
  },
];

/** Wiedergebot des Eröffners nach 2♣ – 2♦ */
const W2C: RuleTable = [
  {
    id: 'W2C1',
    task: 'STARK-WIEDERGEBOT',
    hand: [
      (v) => v.len('hearts') >= 5,
      (v) => v.len('spades') >= 5,
      (v) => v.quality('hearts') >= Quality.veryGood,
      (v) => v.quality('spades') >= Quality.veryGood,
      (v) => v.f <= 21,
    ],
    call: { level: 3, in: 'notrump' },
    promise: {
      length: [
        { of: 'hearts', min: 5 },
        { of: 'spades', min: 5 },
      ],
      tags: ['pick-major'],
    },
    forcing: 'one-round',
  },
  {
    id: 'W2C2',
    task: 'STARK-WIEDERGEBOT',
    hand: [(v) => v.balanced, (v) => !strongFiveCardMajor(v)],
    call: { level: 2, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 22, max: 23 }], balanced: true },
    forcing: 'none',
  },
  {
    id: 'W2C3',
    task: 'STARK-WIEDERGEBOT',
    choose: strongMajor,
    call: { level: 2, in: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 20, max: 23 }], length: [{ of: 'chosen', min: 5 }] },
    forcing: 'none',
  },
  {
    id: 'W2C4',
    task: 'STARK-WIEDERGEBOT',
    choose: strongMinor,
    call: { level: 3, in: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 20, max: 23 }], length: [{ of: 'chosen', min: 7 }] },
    forcing: 'none',
  },
  {
    id: 'W2C5',
    task: 'STARK-WIEDERGEBOT',
    call: { level: 2, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 22, max: 23 }], balanced: true },
    forcing: 'none',
  },
];

/** Antwortender nach 2♣ – 2♦ – 2♥/2♠ */
const R2C: RuleTable = [
  {
    id: 'R2C1',
    task: 'STARK-FOLGE',
    hand: [(v) => v.len(v.partner) >= 3, (v) => v.fv >= 10],
    call: { level: 3, in: 'partner' },
    promise: { strength: [{ in: 'FV', min: 10 }], length: [{ of: 'partner', min: 3 }] },
    forcing: 'game',
  },
  {
    id: 'R2C2',
    task: 'STARK-FOLGE',
    hand: [(v) => v.len(v.partner) >= 3, (v) => v.fv >= 5, (v) => v.fv <= 9],
    call: { level: 4, in: 'partner' },
    promise: { strength: [{ in: 'FV', min: 5, max: 9 }], length: [{ of: 'partner', min: 3 }] },
    forcing: 'none',
  },
  {
    id: 'R2C3',
    task: 'STARK-FOLGE',
    situation: [(v) => v.partner === 'hearts'],
    hand: [(v) => v.fl >= 4, (v) => v.len('spades') >= 5],
    call: { level: 2, in: 'spades' },
    promise: { strength: [{ in: 'FL', min: 4 }], length: [{ of: 'spades', min: 5 }] },
    forcing: 'one-round',
  },
  {
    id: 'R2C4',
    task: 'STARK-FOLGE',
    hand: [(v) => v.fl >= 9, (v) => v.fl <= 10, (v) => v.balanced, (v) => v.len(v.partner) === 2],
    call: { level: 3, in: 'notrump' },
    promise: {
      strength: [{ in: 'FL', min: 9, max: 10 }],
      length: [{ of: 'partner', min: 2, max: 2 }],
      balanced: true,
    },
    forcing: 'none',
  },
  {
    id: 'R2C5',
    task: 'STARK-FOLGE',
    choose: acceptableFiveCardSuit,
    hand: [(v) => v.fl >= 9],
    call: { cheapest: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 9 }], length: [{ of: 'chosen', min: 5 }] },
    forcing: 'game',
  },
  {
    id: 'R2C6',
    task: 'STARK-FOLGE',
    hand: [(v) => v.fl >= 4],
    call: { level: 2, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 4 }] },
    forcing: 'one-round',
  },
  {
    id: 'R2C7',
    task: 'STARK-FOLGE',
    call: 'pass',
    promise: { strength: [{ in: 'FL', max: 3 }] },
    forcing: 'none',
  },
];

/** Antwortender nach 2♣ – 2♦ – 3♣/3♦ */
const R2Cm: RuleTable = [
  {
    id: 'R2Cm1',
    task: 'STARK-FOLGE',
    hand: [(v) => v.len(v.partner) >= 3, (v) => v.fl >= 8],
    call: { level: 4, in: 'partner' },
    promise: { strength: [{ in: 'FL', min: 8 }], length: [{ of: 'partner', min: 3 }] },
    forcing: 'one-round',
  },
  {
    id: 'R2Cm2',
    task: 'STARK-FOLGE',
    hand: [(v) => v.len(v.partner) >= 3, (v) => v.fl >= 4],
    call: { level: 5, in: 'partner' },
    promise: { strength: [{ in: 'FL', min: 4, max: 7 }], length: [{ of: 'partner', min: 3 }] },
    forcing: 'none',
  },
  {
    id: 'R2Cm3',
    task: 'STARK-FOLGE',
    situation: [(v, x) => x !== v.partner],
    choose: cheapestStopper,
    hand: [(v) => v.fl >= 4],
    call: { cheapest: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 4 }], tags: ['shows-stopper', 'artificial'] },
    forcing: 'one-round',
  },
  {
    id: 'R2Cm4',
    task: 'STARK-FOLGE',
    call: 'pass',
    promise: {},
    forcing: 'none',
  },
];

/** Antwort auf 2♦ */
const A2D: RuleTable = [
  {
    id: 'A2D1',
    task: 'STARK-ANTWORT',
    hand: [(v) => v.f >= 8, (v) => v.balanced],
    call: { level: 2, in: 'notrump' },
    promise: { strength: [{ in: 'F', min: 8 }], balanced: true },
    forcing: 'game',
  },
  {
    id: 'A2D2',
    task: 'STARK-ANTWORT',
    situation: [(_, x) => x === 'hearts'],
    choose: fiveWithPoints,
    hand: [(v) => v.f >= 8],
    call: { level: 3, in: 'hearts' },
    promise: { strength: [{ in: 'F', min: 8 }], length: [{ of: 'hearts', min: 5 }] },
    forcing: 'game',
  },
  {
    id: 'A2D3',
    task: 'STARK-ANTWORT',
    situation: [(_, x) => x !== 'hearts'],
    choose: fiveWithPoints,
    hand: [(v) => v.f >= 8],
    call: { cheapest: 'chosen' },
    promise: { strength: [{ in: 'F', min: 8 }], length: [{ of: 'chosen', min: 5 }] },
    forcing: 'game',
  },
  {
    id: 'A2D4',
    task: 'STARK-RELAIS',
    call: { level: 2, in: 'hearts' },
    promise: { tags: ['relay', 'artificial'] },
    forcing: 'game',
  },
];

/** Wiedergebot des Eröffners nach 2♦ – 2♥ */
const W2D: RuleTable = [
  {
    id: 'W2D1',
    task: 'STARK-WIEDERGEBOT',
    hand: [(v) => (v.hand.shape[0] ?? 0) <= 4 || v.balanced],
    call: { level: 2, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 24 }] },
    forcing: 'game',
  },
  {
    id: 'W2D2',
    task: 'STARK-WIEDERGEBOT',
    choose: anyFive,
    call: { cheapest: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 24 }], length: [{ of: 'chosen', min: 5 }] },
    forcing: 'game',
  },
];

/** Wiedergebot des Eröffners nach 2♦ – 2 SA */
const W2Dn: RuleTable = [
  {
    id: 'W2Dn1',
    task: 'STARK-WIEDERGEBOT',
    choose: anyFive,
    hand: [(v) => !v.balanced],
    call: { cheapest: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 24 }], length: [{ of: 'chosen', min: 5 }] },
    forcing: 'game',
  },
  {
    id: 'W2Dn2',
    task: 'STARK-WIEDERGEBOT',
    call: { level: 3, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 24 }] },
    forcing: 'game',
  },
];

/** Antwort auf die Assfrage 4 SA (Roman Key Card Blackwood) */
const RK: RuleTable = [
  {
    id: 'RK1',
    task: 'SCHLEMM-RKCB',
    hand: [(v) => [0, 3].includes(keyCards(v))],
    call: { level: 5, in: 'clubs' },
    promise: { tags: ['artificial'] },
    forcing: 'one-round',
  },
  {
    id: 'RK2',
    task: 'SCHLEMM-RKCB',
    hand: [(v) => [1, 4].includes(keyCards(v))],
    call: { level: 5, in: 'diamonds' },
    promise: { tags: ['artificial'] },
    forcing: 'one-round',
  },
  {
    id: 'RK3',
    task: 'SCHLEMM-RKCB',
    hand: [(v) => keyCards(v) === 2, (v) => !holdsTrumpQueen(v)],
    call: { level: 5, in: 'hearts' },
    promise: { tags: ['artificial'] },
    forcing: 'one-round',
  },
  {
    id: 'RK4',
    task: 'SCHLEMM-RKCB',
    call: { level: 5, in: 'spades' },
    promise: { tags: ['artificial'] },
    forcing: 'one-round',
  },
];

export const strong = { A2C, W2C, R2C, R2Cm, A2D, W2D, W2Dn, RK };
