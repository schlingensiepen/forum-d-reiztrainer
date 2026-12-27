import { Quality } from '../hand-facts';
import { isBid, isMajor, MAJORS } from '../strain';
import { longSuitAfterNotrump, thirdSuit } from '../suit-choice';
import type { RuleTable } from '../table';
import { stopsForNotrump, stopsUnbid } from '../conditions';

/** Zweites Gebot des Antwortenden nach 1 über 1 (Eröffner ohne Zusatzstärke) */
const R1: RuleTable = [
  {
    id: 'R104',
    task: 'AW2-HEBUNG',
    situation: [(v) => isBid(v.partnerBid, 2, v.own)],
    hand: [(v) => v.fvIn(v.own) >= 11, (v) => v.fvIn(v.own) <= 12],
    call: { level: 3, in: 'own' },
    promise: { strength: [{ in: 'FV', min: 11, max: 12 }], length: [{ of: 'own', min: 4 }] },
    forcing: 'invitational',
  },
  {
    id: 'R117',
    task: 'AW2-HEBUNG',
    situation: [(v) => isBid(v.partnerBid, 2, v.own) && isMajor(v.own)],
    hand: [(v) => v.fvIn(v.own) >= 13, (v) => v.fvIn(v.own) <= 16],
    call: { level: 4, in: 'own' },
    promise: { strength: [{ in: 'FV', min: 13, max: 16 }], length: [{ of: 'own', min: 4 }] },
    forcing: 'none',
  },
  {
    id: 'R119',
    task: 'AW2-HEBUNG',
    situation: [
      (v) =>
        v.partner !== v.opening &&
        isMajor(v.partner) &&
        v.partnerBid?.strain === v.partner &&
        v.partner !== v.own,
    ],
    hand: [
      (v) => v.len(v.partner) >= 4,
      (v) => v.fvIn(v.partner) >= 13,
      (v) => v.fvIn(v.partner) <= 16,
    ],
    call: { level: 4, in: 'partner' },
    promise: { strength: [{ in: 'FV', min: 13, max: 16 }], length: [{ of: 'partner', min: 4 }] },
    forcing: 'none',
  },
  {
    id: 'R120',
    task: 'AW2-HEBUNG',
    situation: [
      (v) =>
        v.partner !== v.opening &&
        isMajor(v.partner) &&
        v.partnerBid?.strain === v.partner &&
        v.partner !== v.own,
    ],
    hand: [
      (v) => v.len(v.partner) >= 4,
      (v) => v.fvIn(v.partner) >= 11,
      (v) => v.fvIn(v.partner) <= 12,
    ],
    call: { level: 3, in: 'partner' },
    promise: { strength: [{ in: 'FV', min: 11, max: 12 }], length: [{ of: 'partner', min: 4 }] },
    forcing: 'invitational',
  },
  {
    id: 'R101',
    task: 'AW2-FARBE',
    situation: [(v) => v.partnerBid?.strain !== v.own],
    hand: [
      (v) => v.fl >= 11,
      (v) => v.fl <= 12,
      (v) => v.len(v.own) >= 6,
      (v) => v.quality(v.own) >= Quality.good,
    ],
    call: { jump: 'own' },
    promise: { strength: [{ in: 'FL', min: 11, max: 12 }], length: [{ of: 'own', min: 6 }] },
    forcing: 'invitational',
  },
  {
    id: 'R121',
    task: 'AW2-FARBE',
    situation: [(v) => isMajor(v.own) && v.partnerBid?.strain !== v.own],
    hand: [(v) => v.len(v.own) >= 6, (v) => v.fl >= 13, (v) => v.fl <= 16],
    call: { level: 4, in: 'own' },
    promise: { strength: [{ in: 'FL', min: 13, max: 16 }], length: [{ of: 'own', min: 6 }] },
    forcing: 'none',
  },
  {
    id: 'R105',
    task: 'AW2-NUF',
    situation: [
      (v) => isBid(v.partnerBid, 1, 'notrump') && isMajor(v.own) && v.unbidMinor !== undefined,
    ],
    hand: [(v) => v.fl >= 11, (v) => v.len(v.own) >= 5],
    call: { level: 2, in: 'unbidMinor' },
    promise: {
      strength: [{ in: 'FL', min: 11 }],
      length: [{ of: 'own', min: 5 }],
      tags: ['new-minor', 'ask-strength', 'artificial'],
    },
    forcing: 'one-round',
  },
  {
    id: 'R106',
    task: 'AW2-FARBE',
    situation: [
      (v) => isBid(v.partnerBid, 1, 'notrump') && v.own === 'spades' && !isMajor(v.opening),
    ],
    hand: [(v) => v.len('spades') >= 5, (v) => v.len('hearts') >= 4, (v) => v.fl <= 10],
    call: { level: 2, in: 'hearts' },
    promise: {
      strength: [{ in: 'FL', min: 6, max: 10 }],
      length: [
        { of: 'spades', min: 5 },
        { of: 'hearts', min: 4 },
      ],
    },
    forcing: 'none',
  },
  {
    id: 'R109',
    task: 'AW2-HEBUNG',
    situation: [
      (v) =>
        !isMajor(v.opening) && v.partnerBid?.strain !== v.opening && v.partnerBid?.strain !== v.own,
    ],
    hand: [
      (v) => v.fl >= 13,
      (v) => v.len(v.opening) >= 5,
      (v) => !v.balanced,
      (v) => v.cheapestLevel(v.opening) === 2,
    ],
    call: { level: 3, in: 'opening' },
    promise: { strength: [{ in: 'FL', min: 13 }], length: [{ of: 'opening', min: 5 }] },
    forcing: 'game',
  },
  {
    id: 'R116',
    task: 'AW2-FARBE',
    situation: [(v) => v.fourth === 'spades' && !isBid(v.partnerBid, 1, 'notrump')],
    hand: [(v) => v.cheapestLevel('spades') === 1, (v) => v.len('spades') >= 4],
    call: { level: 1, in: 'spades' },
    promise: { length: [{ of: 'spades', min: 4 }] },
    forcing: 'one-round',
  },
  {
    id: 'R112',
    task: 'AW2-FARBE',
    situation: [
      (v) => v.partnerBid?.strain === v.opening,
      (v, x) => x !== v.opening && x !== v.own,
    ],
    choose: thirdSuit,
    hand: [(v) => v.fl >= 11],
    call: { cheapest: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 11 }], length: [{ of: 'chosen', min: 4 }] },
    forcing: 'one-round',
  },
  {
    id: 'R107',
    task: 'AW2-SA',
    situation: [(v) => isBid(v.partnerBid, 1, 'notrump')],
    hand: [(v) => v.fl >= 13, (v) => v.fl <= 15, (v) => !isMajor(v.own) || v.len(v.own) <= 5],
    call: { level: 3, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 13, max: 15 }] },
    forcing: 'none',
  },
  {
    id: 'R108',
    task: 'AW2-SA',
    situation: [(v) => isBid(v.partnerBid, 1, 'notrump')],
    hand: [(v) => v.fl >= 11, (v) => v.fl <= 12, (v) => !isMajor(v.own) || v.len(v.own) <= 5],
    call: { level: 2, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 11, max: 12 }] },
    forcing: 'invitational',
  },
  {
    id: 'R110',
    task: 'AW2-SA',
    situation: [(v) => v.partnerBid?.strain !== 'notrump' && v.partnerBid?.strain !== v.own],
    hand: [
      (v) => v.fl >= 13,
      (v) => v.fl <= 15,
      (v) => stopsUnbid(v) || v.fourth === undefined,
      (v) => MAJORS.every((suit) => v.common(suit) < 8),
    ],
    call: { level: 3, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 13, max: 15 }] },
    forcing: 'none',
  },
  {
    id: 'R111',
    task: 'AW2-SA',
    situation: [(v) => v.partnerBid?.strain !== 'notrump' && v.partnerBid?.strain !== v.own],
    hand: [
      (v) => v.fl >= 11,
      (v) => v.fl <= 12,
      (v) => stopsUnbid(v) || v.fourth === undefined,
      (v) => MAJORS.every((suit) => v.common(suit) < 8),
      (v) => v.cheapestLevel('notrump') === 2,
    ],
    call: { level: 2, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 11, max: 12 }] },
    forcing: 'invitational',
  },
  {
    id: 'R113',
    task: 'AW2-VIERTEFARBE',
    situation: [(v) => v.fourth !== undefined && v.partnerBid?.strain !== 'notrump'],
    hand: [
      (v) => v.fl >= 11,
      (v) => MAJORS.every((suit) => v.common(suit) < 8),
      (v) => v.cheapestLevel(v.fourth) === 2 || (v.cheapestLevel(v.fourth) === 3 && v.fl >= 13),
    ],
    call: { cheapest: 'fourth' },
    promise: {
      strength: [{ in: 'FL', min: 11 }],
      tags: ['fourth-suit', 'ask-strength', 'artificial'],
    },
    forcing: 'one-round',
  },
  {
    id: 'R102',
    task: 'AW2-FARBE',
    situation: [(v) => v.partnerBid?.strain !== v.own],
    hand: [(v) => v.fl <= 10, (v) => v.len(v.own) >= 6, (v) => v.cheapestLevel(v.own) === 2],
    call: { level: 2, in: 'own' },
    promise: { strength: [{ in: 'FL', min: 6, max: 10 }], length: [{ of: 'own', min: 6 }] },
    forcing: 'none',
  },
  {
    id: 'R103',
    task: 'AW2-SA',
    hand: [
      (v) => v.fl <= 10,
      (v) => v.len(v.partner) <= 3,
      (v) => v.cheapestLevel('notrump') === 1,
    ],
    call: { level: 1, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 6, max: 10 }] },
    forcing: 'none',
  },
  {
    id: 'R115',
    task: 'AW2-AUSBESSERN',
    situation: [(v) => v.partner !== v.opening && v.partnerBid?.strain !== v.own],
    hand: [
      (v) => v.fl <= 10,
      (v) => v.len(v.opening) >= 2,
      (v) => v.len(v.opening) >= v.len(v.partner),
      (v) => v.cheapestLevel(v.opening) === 2,
    ],
    call: { level: 2, in: 'opening' },
    promise: { strength: [{ in: 'FL', min: 6, max: 10 }], length: [{ of: 'opening', min: 2 }] },
    forcing: 'none',
  },
  {
    id: 'R118',
    task: 'AW2-PASSE',
    hand: [(v) => v.fl <= 10],
    call: 'pass',
    promise: { strength: [{ in: 'FL', max: 10 }] },
    forcing: 'none',
  },
];

/** Zweites Gebot des Antwortenden nach 1 über 1 (Eröffner hat Zusatzstärke gezeigt) */
const R1S: RuleTable = [
  {
    id: 'R1S1',
    task: 'AW2-STARK',
    situation: [(v) => isMajor(v.own) && v.partnerBid?.strain !== v.own],
    hand: [
      (v) => v.len(v.own) >= 5,
      (v) => MAJORS.every((suit) => v.common(suit) < 8),
      (v) => v.cheapestLevel(v.own) <= 3,
      (v) => v.fl + v.partnerMin >= 24 || v.isForced,
    ],
    call: { cheapest: 'own' },
    promise: { length: [{ of: 'own', min: 5 }] },
    forcing: 'one-round',
  },
  {
    id: 'R1S2',
    task: 'AW2-STARK',
    situation: [
      (v) =>
        !isMajor(v.opening) && v.partnerBid?.strain !== v.opening && v.partnerBid?.strain !== v.own,
    ],
    hand: [
      (v) => v.len(v.opening) >= 4,
      (v) => !v.balanced,
      (v) => v.cheapestLevel(v.opening) === 3,
      (v) => v.fl + v.partnerMin >= 24 || v.isForced,
    ],
    call: { level: 3, in: 'opening' },
    promise: { length: [{ of: 'opening', min: 4 }] },
    forcing: 'one-round',
  },
  {
    id: 'R1S3',
    task: 'AW2-STARK',
    situation: [(v) => isBid(v.partnerBid, 3, v.own) && isMajor(v.own)],
    hand: [(v) => v.fvIn(v.own) + v.partnerMin >= 26, (v) => v.fl + v.partnerMin <= 32],
    call: { level: 4, in: 'own' },
    promise: {
      strength: [{ in: 'FV', min: (v) => 26 - v.partnerMin }],
      length: [{ of: 'own', min: 4 }],
    },
    forcing: 'none',
  },
  {
    id: 'R1S4',
    task: 'AW2-STARK',
    situation: [(v) => isBid(v.partnerBid, 2, 'notrump')],
    hand: [(v) => v.fl + v.partnerMin >= 25, (v) => v.fl + v.partnerMin <= 32],
    call: { level: 3, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: (v) => 25 - v.partnerMin }] },
    forcing: 'none',
  },
];

/** Zweites Gebot des Antwortenden nach eigener Antwort 1 SA und billiger zweiter Farbe des Eröffners */
const R1N: RuleTable = [
  {
    id: 'R1N1',
    task: 'AW2-NACH1SA',
    situation: [(v, x) => x !== v.opening && x !== v.partner],
    choose: longSuitAfterNotrump,
    call: { level: 2, in: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 6, max: 10 }], length: [{ of: 'chosen', min: 5 }] },
    forcing: 'none',
  },
  {
    id: 'R1N2',
    task: 'AW2-NACH1SA',
    hand: [
      (v) => v.len(v.opening) >= 2,
      (v) => v.len(v.opening) >= v.len(v.partner),
      (v) => v.cheapestLevel(v.opening) === 2,
    ],
    call: { level: 2, in: 'opening' },
    promise: { length: [{ of: 'opening', min: 2 }] },
    forcing: 'none',
  },
  {
    id: 'R1N3',
    task: 'AW2-NACH1SA',
    call: 'pass',
    promise: {},
    forcing: 'none',
  },
];

/** Zweites Gebot des Antwortenden nach 2 über 1 */
const R2: RuleTable = [
  {
    id: 'R201',
    task: 'AW2-2UEBER1',
    situation: [(v) => isMajor(v.opening)],
    hand: [
      (v) => v.len(v.opening) >= 3,
      (v) => v.fvIn(v.opening) >= 16,
      (v) => v.cheapestLevel(v.opening) === 2,
    ],
    call: { level: 3, in: 'opening' },
    promise: { strength: [{ in: 'FV', min: 16 }], length: [{ of: 'opening', min: 3 }] },
    forcing: 'game',
  },
  {
    id: 'R202',
    task: 'AW2-2UEBER1',
    situation: [(v) => isMajor(v.opening)],
    hand: [
      (v) => v.len(v.opening) >= 3,
      (v) =>
        v.fvIn(v.opening) <= 15 || (v.cheapestLevel(v.opening) === 3 && v.fl + v.partnerMin <= 32),
    ],
    call: { level: 4, in: 'opening' },
    promise: { strength: [{ in: 'FV', min: 13 }], length: [{ of: 'opening', min: 3 }] },
    forcing: 'none',
  },
  {
    id: 'R203',
    task: 'AW2-SA',
    hand: [
      (v) => v.fl >= 13,
      (v) => v.fl <= 15,
      (v) => stopsUnbid(v) || v.fourth === undefined,
      (v) => MAJORS.every((suit) => v.common(suit) < 8),
    ],
    call: { level: 3, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 13, max: 15 }] },
    forcing: 'none',
  },
  {
    id: 'R208',
    task: 'AW2-SA',
    situation: [(v) => isBid(v.partnerBid, 2, 'notrump')],
    hand: [
      (v) => MAJORS.every((suit) => v.common(suit) < 8),
      (v) => v.fl + v.partnerMin >= 25,
      (v) => v.fl + v.partnerMin <= 32,
    ],
    call: { level: 3, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: (v) => 25 - v.partnerMin }] },
    forcing: 'none',
  },
  {
    id: 'R204',
    task: 'AW2-SA',
    hand: [
      (v) => v.fl <= 12,
      (v) => stopsUnbid(v) || v.fourth === undefined,
      (v) => MAJORS.every((suit) => v.common(suit) < 8),
      (v) => v.cheapestLevel('notrump') === 2,
    ],
    call: { level: 2, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 11, max: 12 }] },
    forcing: 'invitational',
  },
  {
    id: 'R205',
    task: 'AW2-FARBE',
    hand: [(v) => v.fl <= 12, (v) => v.len(v.own) >= 6, (v) => v.cheapestLevel(v.own) === 3],
    call: { level: 3, in: 'own' },
    promise: { strength: [{ in: 'FL', min: 11, max: 12 }], length: [{ of: 'own', min: 6 }] },
    forcing: 'none',
  },
  {
    id: 'R206',
    task: 'AW2-AUSBESSERN',
    hand: [
      (v) => v.fl <= 12,
      (v) => v.len(v.opening) === 2,
      (v) => v.cheapestLevel(v.opening) === 2,
    ],
    call: { level: 2, in: 'opening' },
    promise: { strength: [{ in: 'FL', min: 11, max: 12 }], length: [{ of: 'opening', min: 2 }] },
    forcing: 'none',
  },
  {
    id: 'R207',
    task: 'AW2-VIERTEFARBE',
    situation: [(v) => v.fourth !== undefined && v.partnerBid?.strain !== 'notrump'],
    hand: [
      (v) => MAJORS.every((suit) => v.common(suit) < 8),
      (v) => v.cheapestLevel(v.fourth) === 2 || (v.cheapestLevel(v.fourth) === 3 && v.fl >= 13),
    ],
    call: { cheapest: 'fourth' },
    promise: {
      strength: [{ in: 'FL', min: 11 }],
      tags: ['fourth-suit', 'ask-strength', 'artificial'],
    },
    forcing: 'one-round',
  },
];

/** Antwortender nach Stoppergebot des Eröffners */
const R1f: RuleTable = [
  {
    id: 'R1f1',
    task: 'AW2-STOPPER',
    hand: [(v) => stopsForNotrump(v), (v) => v.fl + v.partnerMin >= 24],
    call: { level: 3, in: 'notrump' },
    promise: {},
    forcing: 'none',
  },
  {
    id: 'R1f2',
    task: 'AW2-STOPPER',
    call: { cheapest: 'partner' },
    promise: {},
    forcing: 'none',
  },
];

export const responder = { R1, R1S, R1N, R2, R1f };
