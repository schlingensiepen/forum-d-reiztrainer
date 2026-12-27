import { isBid, isMajor, MAJORS } from '../strain';
import {
  goodSixCardMinor,
  longerMinor,
  staymanFit,
  transferSuit,
  transferredSuit,
} from '../suit-choice';
import type { RuleTable } from '../table';

/** Antwort auf 1 SA (Eröffnung oder Gegenreizung; rechter Gegner passt) */
const A1N: RuleTable = [
  {
    id: 'A1N01',
    task: 'SA-55',
    situation: [(v) => v.partnerMin < 20],
    hand: [(v) => v.len('hearts') >= 5, (v) => v.len('spades') >= 5, (v) => v.fvIn('spades') <= 8],
    call: { cheapest: 'hearts' },
    promise: { length: [{ of: 'spades', min: 5 }], tags: ['artificial'], transferTo: 'spades' },
    forcing: 'one-round',
  },
  {
    id: 'A1N02',
    task: 'SA-55',
    situation: [(v) => v.partnerMin < 20],
    hand: [
      (v) => v.len('hearts') >= 5,
      (v) => v.len('spades') >= 5,
      (v) => v.fvIn('spades') >= 9,
      (v) => v.fvIn('spades') <= 10,
    ],
    call: { cheapest: 'diamonds' },
    promise: { length: [{ of: 'hearts', min: 5 }], tags: ['artificial'], transferTo: 'hearts' },
    forcing: 'one-round',
  },
  {
    id: 'A1N03',
    task: 'SA-55',
    hand: [
      (v) => v.len('hearts') >= 5,
      (v) => v.len('spades') >= 5,
      (v) =>
        v.partnerMin < 20
          ? v.fvIn('spades') >= 11 && v.fvIn('spades') <= 13
          : v.fl <= 31 - v.partnerMin,
    ],
    call: { level: 4, in: 'diamonds' },
    promise: {
      length: [
        { of: 'hearts', min: 5 },
        { of: 'spades', min: 5 },
      ],
      tags: ['pick-major', 'artificial'],
    },
    forcing: 'one-round',
  },
  {
    id: 'A1N04',
    task: 'SA-55',
    situation: [(v) => v.partnerMin < 20],
    hand: [(v) => v.len('hearts') >= 5, (v) => v.len('spades') >= 5, (v) => v.fvIn('spades') >= 14],
    call: { cheapest: 'hearts' },
    promise: { length: [{ of: 'spades', min: 5 }], tags: ['artificial'], transferTo: 'spades' },
    forcing: 'one-round',
  },
  {
    id: 'A1N05',
    task: 'SA-STAYMAN',
    hand: [(v) => v.fl >= 26 - v.partnerMax, (v) => v.len('hearts') === 4 || v.len('spades') === 4],
    call: { cheapest: 'clubs' },
    promise: {
      strength: [{ in: 'FL', min: (v) => 26 - v.partnerMax }],
      tags: ['ask-majors', 'artificial'],
    },
    forcing: 'one-round',
  },
  {
    id: 'A1N06',
    task: 'SA-TRANSFER',
    hand: [(v) => v.len('hearts') >= 5, (v) => v.len('hearts') >= v.len('spades')],
    call: { cheapest: 'diamonds' },
    promise: { length: [{ of: 'hearts', min: 5 }], tags: ['artificial'], transferTo: 'hearts' },
    forcing: 'one-round',
  },
  {
    id: 'A1N07',
    task: 'SA-TRANSFER',
    hand: [(v) => v.len('spades') >= 5],
    call: { cheapest: 'hearts' },
    promise: { length: [{ of: 'spades', min: 5 }], tags: ['artificial'], transferTo: 'spades' },
    forcing: 'one-round',
  },
  {
    id: 'A1N08',
    task: 'SA-SCHLEMM',
    situation: [(v) => v.partnerMin < 20],
    choose: goodSixCardMinor,
    hand: [(v) => v.fl >= 15],
    call: { level: 3, in: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 15 }], length: [{ of: 'chosen', min: 6 }] },
    forcing: 'game',
  },
  {
    id: 'A1N09',
    task: 'SA-QUANT',
    hand: [(v) => v.fl >= 33 - v.partnerMax, (v) => v.fl <= 32 - v.partnerMin],
    call: { level: 4, in: 'notrump' },
    promise: {
      strength: [{ in: 'FL', min: (v) => 33 - v.partnerMax, max: (v) => 32 - v.partnerMin }],
      tags: ['quantitative'],
    },
    forcing: 'invitational',
  },
  {
    id: 'A1N10',
    task: 'SA-NATUR',
    hand: [(v) => v.fl >= 25 - v.partnerMin, (v) => v.fl <= 32 - v.partnerMax],
    call: { level: 3, in: 'notrump' },
    promise: {
      strength: [{ in: 'FL', min: (v) => 25 - v.partnerMin, max: (v) => 32 - v.partnerMax }],
    },
    forcing: 'none',
  },
  {
    id: 'A1N11',
    task: 'SA-NATUR',
    situation: [(v) => v.partnerMin < 20],
    hand: [(v) => v.fl >= 26 - v.partnerMax, (v) => v.fl <= 24 - v.partnerMin],
    call: { level: 2, in: 'notrump' },
    promise: {
      strength: [{ in: 'FL', min: (v) => 26 - v.partnerMax, max: (v) => 24 - v.partnerMin }],
    },
    forcing: 'invitational',
  },
  {
    id: 'A1N12',
    task: 'SA-PASSE',
    hand: [(v) => v.fl <= 25 - v.partnerMax],
    call: 'pass',
    promise: { strength: [{ in: 'FL', max: (v) => 25 - v.partnerMax }] },
    forcing: 'none',
  },
];

/** Antwort auf Stayman */
const STAY: RuleTable = [
  {
    id: 'STAY1',
    task: 'SA-STAYMAN-ANTW',
    hand: [(v) => v.len('hearts') >= 4, (v) => v.len('spades') >= 4],
    call: { cheapest: 'notrump' },
    promise: {
      length: [
        { of: 'hearts', min: 4 },
        { of: 'spades', min: 4 },
      ],
    },
    forcing: 'none',
  },
  {
    id: 'STAY2',
    task: 'SA-STAYMAN-ANTW',
    hand: [(v) => v.len('hearts') >= 4],
    call: { cheapest: 'hearts' },
    promise: {
      length: [
        { of: 'hearts', min: 4 },
        { of: 'spades', max: 3 },
      ],
    },
    forcing: 'none',
  },
  {
    id: 'STAY3',
    task: 'SA-STAYMAN-ANTW',
    hand: [(v) => v.len('spades') >= 4],
    call: { cheapest: 'spades' },
    promise: {
      length: [
        { of: 'spades', min: 4 },
        { of: 'hearts', max: 3 },
      ],
    },
    forcing: 'none',
  },
  {
    id: 'STAY4',
    task: 'SA-STAYMAN-ANTW',
    call: { cheapest: 'diamonds' },
    promise: {
      length: [
        { of: 'hearts', max: 3 },
        { of: 'spades', max: 3 },
      ],
      tags: ['artificial'],
    },
    forcing: 'none',
  },
];

/** Antwortender nach Stayman-Antwort */
const RS: RuleTable = [
  {
    id: 'RS1',
    task: 'SA-STAYMAN-FOLGE',
    situation: [(v) => isBid(v.partnerBid, 2, 'diamonds')],
    hand: [(v) => v.len('hearts') >= 5, (v) => v.fl >= 10],
    call: { level: 3, in: 'hearts' },
    promise: {
      length: [
        { of: 'hearts', min: 5 },
        { of: 'spades', min: 4 },
      ],
    },
    forcing: 'game',
  },
  {
    id: 'RS2',
    task: 'SA-STAYMAN-FOLGE',
    situation: [(v) => isBid(v.partnerBid, 2, 'diamonds')],
    hand: [(v) => v.len('spades') >= 5, (v) => v.fl >= 10],
    call: { level: 3, in: 'spades' },
    promise: {
      length: [
        { of: 'spades', min: 5 },
        { of: 'hearts', min: 4 },
      ],
    },
    forcing: 'game',
  },
  {
    id: 'RS3',
    task: 'SA-STAYMAN-FOLGE',
    situation: [(v) => isBid(v.partnerBid, 2, 'diamonds')],
    hand: [(v) => v.len('spades') >= 5, (v) => v.fl <= 9],
    call: { level: 2, in: 'spades' },
    promise: {
      length: [
        { of: 'spades', min: 5 },
        { of: 'hearts', min: 4 },
      ],
    },
    forcing: 'invitational',
  },
  {
    id: 'RS4',
    task: 'SA-STAYMAN-FOLGE',
    situation: [(v) => isBid(v.partnerBid, 2, 'diamonds')],
    hand: [(v) => v.len('hearts') >= 5, (v) => v.fl <= 9],
    call: { level: 2, in: 'hearts' },
    promise: {
      length: [
        { of: 'hearts', min: 5 },
        { of: 'spades', min: 4 },
      ],
    },
    forcing: 'invitational',
  },
  {
    id: 'RS5',
    task: 'SA-QUANT',
    situation: [(v) => v.partnerMin < 20],
    hand: [(v) => MAJORS.every((suit) => v.common(suit) < 8), (v) => v.fl >= 16, (v) => v.fl <= 17],
    call: { level: 4, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 16, max: 17 }], tags: ['quantitative'] },
    forcing: 'invitational',
  },
  {
    id: 'RS6',
    task: 'SA-STAYMAN-FOLGE',
    situation: [
      (v) => v.partnerMin < 20,
      (v, x) => x === v.partnerBid?.strain || v.partnerBid?.strain === 'notrump',
    ],
    choose: staymanFit,
    hand: [(v, x) => v.fvIn(x) <= 10],
    call: { level: 3, in: 'chosen' },
    promise: { strength: [{ in: 'FV', max: 10 }], length: [{ of: 'chosen', min: 4 }] },
    forcing: 'invitational',
  },
  {
    id: 'RS7',
    task: 'SA-STAYMAN-FOLGE',
    situation: [
      (v) => v.partnerMin < 20,
      (v, x) => x === v.partnerBid?.strain || v.partnerBid?.strain === 'notrump',
    ],
    choose: staymanFit,
    hand: [(v, x) => v.fvIn(x) <= 15],
    call: { level: 4, in: 'chosen' },
    promise: { strength: [{ in: 'FV', min: 11, max: 15 }], length: [{ of: 'chosen', min: 4 }] },
    forcing: 'none',
  },
  {
    id: 'RS8',
    task: 'SA-STAYMAN-FOLGE',
    situation: [(v) => v.partnerMin < 20 && v.partnerBid?.strain !== 'notrump'],
    hand: [
      (v) => MAJORS.every((suit) => v.common(suit) < 8),
      (v) => v.fl <= 9,
      (v) => v.cheapestLevel('notrump') === 2,
    ],
    call: { level: 2, in: 'notrump' },
    promise: { strength: [{ in: 'FL', max: 9 }] },
    forcing: 'invitational',
  },
  {
    id: 'RS9',
    task: 'SA-STAYMAN-FOLGE',
    situation: [(v) => v.partnerMin < 20 && v.partnerBid?.strain !== 'notrump'],
    hand: [(v) => MAJORS.every((suit) => v.common(suit) < 8), (v) => v.fl >= 10, (v) => v.fl <= 15],
    call: { level: 3, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 10, max: 15 }] },
    forcing: 'none',
  },
];

/** Ausführen des Transfers */
const TRF: RuleTable = [
  {
    id: 'TRF1',
    task: 'SA-TRANSFER-ANTW',
    choose: transferSuit,
    hand: [(v, x) => v.len(x) >= 4, (v) => v.fl >= v.ownMax],
    call: { jump: 'chosen' },
    promise: { length: [{ of: 'chosen', min: 4 }] },
    forcing: 'none',
  },
  {
    id: 'TRF2',
    task: 'SA-TRANSFER-ANTW',
    choose: transferSuit,
    call: { cheapest: 'chosen' },
    promise: {},
    forcing: 'none',
  },
];

/** Antwortender nach ausgeführtem Transfer */
const RT: RuleTable = [
  {
    id: 'RT1',
    task: 'SA-55',
    situation: [(v) => isBid(v.partnerBid, 2, 'spades')],
    hand: [(v) => v.len('hearts') >= 5, (v) => v.len('spades') >= 5, (v) => v.fvIn('spades') <= 8],
    call: 'pass',
    promise: {},
    forcing: 'none',
  },
  {
    id: 'RT2',
    task: 'SA-55',
    situation: [(v) => isBid(v.partnerBid, 2, 'hearts')],
    hand: [(v) => v.len('hearts') >= 5, (v) => v.len('spades') >= 5],
    call: { level: 2, in: 'spades' },
    promise: {
      length: [
        { of: 'hearts', min: 5 },
        { of: 'spades', min: 5 },
      ],
    },
    forcing: 'invitational',
  },
  {
    id: 'RT3',
    task: 'SA-55',
    situation: [(v) => isBid(v.partnerBid, 2, 'spades')],
    hand: [(v) => v.len('hearts') >= 5, (v) => v.len('spades') >= 5, (v) => v.fvIn('spades') <= 15],
    call: { level: 4, in: 'hearts' },
    promise: {
      length: [
        { of: 'hearts', min: 5 },
        { of: 'spades', min: 5 },
      ],
      tags: ['pick-major'],
    },
    forcing: 'none',
  },
  {
    id: 'RT4',
    task: 'SA-55',
    situation: [(v) => isBid(v.partnerBid, 2, 'spades')],
    hand: [(v) => v.len('hearts') >= 5, (v) => v.len('spades') >= 5],
    call: { level: 3, in: 'hearts' },
    promise: {
      length: [
        { of: 'hearts', min: 5 },
        { of: 'spades', min: 5 },
      ],
    },
    forcing: 'game',
  },
  {
    id: 'RT5',
    task: 'SA-QUANT',
    situation: [(v) => v.partnerMin < 20],
    hand: [(v) => v.balanced, (v) => v.fl >= 16, (v) => v.fl <= 17],
    call: { level: 4, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 16, max: 17 }], balanced: true, tags: ['quantitative'] },
    forcing: 'invitational',
  },
  {
    id: 'RT6',
    task: 'SA-TRANSFER-FOLGE',
    situation: [(v) => v.level === 2, (v, x) => x === v.partnerBid?.strain],
    choose: transferredSuit,
    hand: [(v, x) => v.len(x) >= 6, (v, x) => v.fvIn(x) >= 9, (v, x) => v.fvIn(x) <= 10],
    call: { level: 3, in: 'chosen' },
    promise: { strength: [{ in: 'FV', min: 9, max: 10 }], length: [{ of: 'chosen', min: 6 }] },
    forcing: 'invitational',
  },
  {
    id: 'RT10',
    task: 'SA-TRANSFER-FOLGE',
    situation: [(v) => v.level === 2, (v, x) => x === v.partnerBid?.strain],
    choose: transferredSuit,
    hand: [(v, x) => v.len(x) >= 6, (v, x) => v.fvIn(x) >= 11, (v, x) => v.fvIn(x) <= 15],
    call: { level: 4, in: 'chosen' },
    promise: { strength: [{ in: 'FV', min: 11, max: 15 }], length: [{ of: 'chosen', min: 6 }] },
    forcing: 'none',
  },
  {
    id: 'RT9',
    task: 'SA-TRANSFER-FOLGE',
    situation: [(v) => v.level === 2, (_, x) => !isMajor(x)],
    choose: longerMinor,
    hand: [(v) => v.fl >= 16, (v, x) => v.len(x) >= 5],
    call: { level: 4, in: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 16 }], length: [{ of: 'chosen', min: 5 }] },
    forcing: 'game',
  },
  {
    id: 'RT8',
    task: 'SA-TRANSFER-FOLGE',
    situation: [(v) => v.level === 2, (_, x) => !isMajor(x)],
    choose: longerMinor,
    hand: [(v) => v.fl >= 10],
    call: { level: 3, in: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 10 }], length: [{ of: 'chosen', min: 4 }] },
    forcing: 'game',
  },
  {
    id: 'RT7',
    task: 'SA-TRANSFER-FOLGE',
    situation: [(v) => v.level === 2 && v.partnerMin < 20],
    hand: [(v) => v.fl >= 9, (v) => v.fl <= 9],
    call: { level: 2, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 9, max: 9 }] },
    forcing: 'invitational',
  },
  {
    id: 'RT11',
    task: 'SA-TRANSFER-FOLGE',
    situation: [(v) => v.level === 2 && v.partnerMin < 20],
    hand: [(v) => v.fl >= 10, (v) => v.fl <= 15],
    call: { level: 3, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 10, max: 15 }] },
    forcing: 'none',
  },
  {
    id: 'RT12',
    task: 'SA-PASSE',
    situation: [(v) => v.level === 2 && v.partnerMin < 20],
    hand: [(v) => v.fl <= 8],
    call: 'pass',
    promise: { strength: [{ in: 'FL', max: 8 }] },
    forcing: 'none',
  },
];

/** Wahl zwischen den Oberfarben */
const WAHL: RuleTable = [
  {
    id: 'WAHL1',
    task: 'SA-WAHL',
    hand: [(v) => v.len('hearts') >= v.len('spades')],
    call: { cheapest: 'hearts' },
    promise: {},
    forcing: 'none',
  },
  {
    id: 'WAHL2',
    task: 'SA-WAHL',
    call: { cheapest: 'spades' },
    promise: {},
    forcing: 'none',
  },
];

export const notrump = { A1N, STAY, RS, TRF, RT, WAHL };
