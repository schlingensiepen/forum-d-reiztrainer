import { supportsUnbid } from '../conditions';
import { Quality } from '../hand-facts';
import type { Position } from '../bidding';
import { isMajor } from '../strain';
import {
  answerToDouble,
  fiveCardMajor,
  freeFiveCardMajor,
  freeMajor,
  freeMajorSeven,
  freeSix,
  freeSuit,
  jumpSixGood,
  leadSuit,
  longerMajor,
  longestFree,
  majorToPlay,
  onlyFourCardMajor,
  overcallPreempt,
  overcallTwo,
  overcallWeakTwo,
  ownSix,
  partnersLongSuit,
  sevenFreeAtThree,
  sixAcceptableMajor,
  sixAcceptableMinor,
  suitOfTwo,
  weakJumpSeven,
} from '../suit-choice';
import type { Rule, RuleTable } from '../table';
import type { View } from '../view';
import { defence } from './defence';

/** Rows shared with the tables for the simple situations. */
const rows = (table: RuleTable, ...ids: string[]): Rule[] =>
  table.filter((rule) => ids.includes(rule.id));

const stopsAll = (view: View): boolean => [...view.theirSuits].every((suit) => view.stops(suit));
/** Whether the opening was followed by two passes. */
const isBalancing = ({ bidding }: Position): boolean => {
  const start = bidding.calls.findIndex(({ call }) => call.type === 'bid');
  return bidding.calls.length - start === 3;
};
const isRaise = (view: Position): boolean => view.lastBid?.bid.strain === view.theirOpening;
const isNotrump = (view: Position): boolean => view.lastBid?.bid.strain === 'notrump';
const isNewSuit = (view: Position): boolean => !isRaise(view) && !isNotrump(view);
/** The last bid lies between two of the opening suit and three of the partner's major. */
const isGameTryZone = (view: Position): boolean =>
  isMajor(view.partner) &&
  !isNotrump(view) &&
  view.cheapestLevel(view.theirOpening) >= 3 &&
  view.cheapestLevel(view.partner) <= 3 &&
  !(isRaise(view) && view.level === 2);

/** Antwort auf einen Zweifärber des Partners */
const PZ: RuleTable = [
  {
    id: 'PZ01',
    task: 'GEGANT-ZWEIF',
    choose: suitOfTwo,
    situation: [(v, x) => isMajor(x) && v.partnerKnown.minLength[x] >= 4],
    hand: [(v, x) => v.common(x) >= 8, (v, x) => v.fvIn(x) >= 14],
    call: { level: 4, in: 'chosen' },
    promise: { strength: [{ in: 'FV', min: 14 }], length: [{ of: 'chosen', min: 3 }] },
    forcing: 'none',
  },
  {
    id: 'PZ02',
    task: 'GEGANT-ZWEIF',
    hand: [
      (v) => v.f >= 15,
      (v) =>
        v.freeSuits
          .concat([...v.theirSuits])
          .every((suit) => v.partnerKnown.minLength[suit] >= 4 || v.stops(suit)),
    ],
    call: { level: 3, in: 'notrump' },
    promise: { strength: [{ in: 'F', min: 15 }] },
    forcing: 'none',
  },
  {
    id: 'PZ03',
    task: 'GEGANT-ZWEIF',
    choose: suitOfTwo,
    situation: [
      (v, x) => isMajor(x) && v.partnerKnown.minLength[x] >= 4 && v.cheapestLevel(x) === 2,
    ],
    hand: [(v, x) => v.common(x) >= 8, (v, x) => v.fvIn(x) >= 11, (v, x) => v.fvIn(x) <= 13],
    call: { level: 3, in: 'chosen' },
    promise: { strength: [{ in: 'FV', min: 11, max: 13 }], length: [{ of: 'chosen', min: 3 }] },
    forcing: 'invitational',
  },
  {
    id: 'PZ04',
    task: 'GEGANT-ZWEIF',
    choose: suitOfTwo,
    situation: [(v, x) => v.partnerKnown.minLength[x] >= 4],
    call: { cheapest: 'chosen' },
    promise: {},
    forcing: 'none',
  },
];

/** Gegenreizung in vierter Hand, beide Gegner haben gereizt */
const PS: RuleTable = [
  ...rows(defence.PG, 'PG01'),
  {
    id: 'PS01',
    task: 'GEG-ZWEIF',
    situation: [isNewSuit],
    hand: [(v) => v.f >= 11, (v) => v.len(v.lowestFree) >= 5, (v) => v.len(v.nextFree) >= 5],
    call: { cheapest: 'theirOpening' },
    promise: {
      strength: [{ in: 'F', min: 11 }],
      length: [
        { of: 'lowestFree', min: 5 },
        { of: 'nextFree', min: 5 },
      ],
      tags: ['two-suiter', 'artificial'],
    },
    forcing: 'one-round',
  },
  {
    id: 'PS02',
    task: 'GEG-ZWEIF',
    situation: [isNewSuit],
    hand: [
      (v) => v.f >= 6,
      (v) => v.f <= 10,
      (v) => v.len(v.lowestFree) >= 5,
      (v) => v.len(v.nextFree) >= 5,
    ],
    call: { level: 2, in: 'notrump' },
    promise: {
      strength: [{ in: 'F', min: 6, max: 10 }],
      length: [
        { of: 'lowestFree', min: 5 },
        { of: 'nextFree', min: 5 },
      ],
      tags: ['two-suiter', 'artificial'],
    },
    forcing: 'one-round',
  },
  {
    id: 'PS03',
    task: 'GEG-ZWEIF',
    situation: [(v) => !isNewSuit(v) && !isMajor(v.theirOpening)],
    hand: [(v) => v.f >= 8, (v) => v.len('hearts') >= 5, (v) => v.len('spades') >= 5],
    call: { cheapest: 'theirOpening' },
    promise: {
      strength: [{ in: 'F', min: 8 }],
      length: [
        { of: 'hearts', min: 5 },
        { of: 'spades', min: 5 },
      ],
      tags: ['two-suiter', 'artificial'],
    },
    forcing: 'one-round',
  },
  {
    id: 'PS04',
    task: 'GEG-ZWEIF',
    // After a raise of spades 2NT would leave open which two suits are meant.
    situation: [(v) => !isNewSuit(v) && !(isRaise(v) && v.theirOpening === 'spades')],
    hand: [(v) => v.f >= 8, (v) => v.len(v.lowestFree) >= 5, (v) => v.len(v.nextFree) >= 5],
    call: { level: 2, in: 'notrump' },
    promise: {
      strength: [{ in: 'F', min: 8 }],
      length: [
        { of: 'lowestFree', min: 5 },
        { of: 'nextFree', min: 5 },
      ],
      tags: ['two-suiter', 'artificial'],
    },
    forcing: 'one-round',
  },
  {
    id: 'PS05',
    task: 'GEG-SA',
    situation: [(v) => v.cheapestLevel('notrump') === 1],
    hand: [(v) => v.fl >= 15, (v) => v.fl <= 18, (v) => v.balanced, stopsAll],
    call: { level: 1, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 15, max: 18 }], balanced: true },
    forcing: 'none',
  },
  ...rows(defence.PG, 'PG05'),
  {
    id: 'PS06',
    task: 'GEG-FARBE',
    choose: overcallTwo,
    hand: [
      (v) => v.fl >= 11,
      (v) => v.fl <= 18,
      (v, x) => v.len(x) >= 6 || v.quality(x) >= Quality.veryGood,
    ],
    call: { level: 2, in: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 11, max: 18 }], length: [{ of: 'chosen', min: 5 }] },
    forcing: 'none',
  },
  {
    id: 'PS07',
    task: 'GEG-SPERR',
    choose: weakJumpSeven,
    hand: [(v) => v.f >= 6, (v) => v.f <= 10, (v, x) => v.cheapestLevel(x) <= 2],
    call: { level: 3, in: 'chosen' },
    promise: { strength: [{ in: 'F', min: 6, max: 10 }], length: [{ of: 'chosen', min: 7 }] },
    forcing: 'none',
  },
  {
    id: 'PS08',
    task: 'GEG-KONTRA',
    hand: [
      (v) => v.f >= 12,
      (v) => v.fl <= 18,
      (v) => v.level <= 2,
      (v) => v.freeSuits.every((suit) => v.len(suit) >= (v.freeSuits.length === 2 ? 4 : 3)),
      (v) => v.len(v.theirOpening) <= 3,
    ],
    call: 'double',
    promise: { strength: [{ in: 'F', min: 12 }], tags: ['takeout'] },
    forcing: 'one-round',
  },
  ...rows(defence.PG, 'PG09'),
];

/** Antwort auf Partners Farbgegenreizung der Einerstufe, der zweite Gegner reizt */
const PGB: RuleTable = [
  {
    id: 'PGB01',
    task: 'GEGANT-KONTRA',
    situation: [isNotrump],
    hand: [(v) => v.f >= 11, (v) => v.len(v.partner) <= 3],
    call: 'double',
    promise: {
      strength: [{ in: 'F', min: 11 }],
      length: [{ of: 'partner', max: 3 }],
      tags: ['penalty'],
    },
    forcing: 'none',
  },
  {
    id: 'PGB02',
    task: 'GEGANT-UEBERRUF',
    situation: [(v) => isRaise(v) && v.level === 2],
    hand: [(v) => v.len(v.partner) >= 4, (v) => v.fv >= 13],
    call: { cheapest: 'theirOpening' },
    promise: {
      strength: [{ in: 'FV', min: 13 }],
      length: [{ of: 'partner', min: 4 }],
      tags: ['cue-bid', 'artificial'],
    },
    forcing: 'one-round',
  },
  {
    id: 'PGB03',
    task: 'GEGANT-FIT',
    situation: [isGameTryZone],
    hand: [(v) => v.len(v.partner) >= 3, (v) => v.fv >= 14],
    call: { level: 4, in: 'partner' },
    promise: { strength: [{ in: 'FV', min: 14 }], length: [{ of: 'partner', min: 3 }] },
    forcing: 'none',
  },
  {
    id: 'PGB04',
    task: 'GEGANT-KONTRA',
    situation: [isGameTryZone],
    hand: [(v) => v.len(v.partner) >= 3, (v) => v.fv >= 11, (v) => v.fv <= 13],
    call: 'double',
    promise: {
      strength: [{ in: 'FV', min: 11, max: 13 }],
      length: [{ of: 'partner', min: 3 }],
      tags: ['game-try'],
    },
    forcing: 'one-round',
  },
  {
    id: 'PGB05',
    task: 'GEGANT-UEBERRUF',
    situation: [(v) => isNewSuit(v) && v.cheapestLevel(v.theirOpening) === 2],
    hand: [(v) => v.len(v.partner) >= 3, (v) => v.fv >= 11],
    call: { cheapest: 'theirOpening' },
    promise: {
      strength: [{ in: 'FV', min: 11 }],
      length: [{ of: 'partner', min: 3 }],
      tags: ['cue-bid', 'artificial'],
    },
    forcing: 'one-round',
  },
  ...rows(defence.PGA1, 'PGA01', 'PGA02', 'PGA03'),
  {
    id: 'PGB06',
    task: 'GEGANT-KONTRA',
    situation: [(v) => isRaise(v) && v.level === 2],
    hand: [
      (v) =>
        (v.len(v.partner) === 3 && v.fv >= 11 && v.f >= 8) ||
        (v.f >= 10 && v.freeSuits.every((suit) => suit === v.partner || v.len(suit) >= 4)),
    ],
    call: 'double',
    promise: { strength: [{ in: 'F', min: 8 }], tags: ['takeout'] },
    forcing: 'one-round',
  },
  {
    id: 'PGB07',
    task: 'GEGANT-KONTRA',
    situation: [(v) => isNewSuit(v) && !isGameTryZone(v) && v.level <= 3 && !!v.unnamed],
    hand: [(v) => v.f >= 8, (v) => v.len(v.unnamed) >= 5, (v) => v.len(v.partner) === 2],
    call: 'double',
    promise: {
      strength: [{ in: 'F', min: 8 }],
      length: [
        { of: 'unnamed', min: 5 },
        { of: 'partner', min: 2, max: 2 },
      ],
      tags: ['snapdragon'],
    },
    forcing: 'one-round',
  },
  ...rows(defence.PGA1, 'PGA07', 'PGA08', 'PGA09', 'PGA11'),
];

/** Antwort auf Partners Kontra, das eine Farbe verlangt, nach dem eigenen ersten Gebot */
const PDB: RuleTable = [
  {
    id: 'PDB01',
    task: 'GEG-FOLGE',
    choose: partnersLongSuit,
    situation: [(v, x) => v.partnerKnown.minLength[x] >= 4 && v.cheapestLevel(x) <= 4],
    call: { cheapest: 'chosen' },
    promise: { length: [{ of: 'chosen', min: 3 }] },
    forcing: 'none',
  },
  {
    id: 'PDB02',
    task: 'GEG-FOLGE',
    choose: ownSix,
    situation: [(v, x) => v.own === x && v.cheapestLevel(x) <= 3],
    call: { cheapest: 'chosen' },
    promise: { length: [{ of: 'chosen', min: 6 }] },
    forcing: 'none',
  },
  {
    id: 'PDB03',
    task: 'GEG-FOLGE',
    choose: freeSuit,
    situation: [(v, x) => v.own !== x && !v.theirSuits.has(x) && v.cheapestLevel(x) <= 3],
    call: { cheapest: 'chosen' },
    promise: { length: [{ of: 'chosen', min: 4 }] },
    forcing: 'none',
  },
  {
    id: 'PDB04',
    task: 'GEG-FOLGE',
    call: { cheapest: 'own' },
    promise: { length: [{ of: 'own', min: 5 }] },
    forcing: 'none',
  },
];

/** Partners Strafkontra bleibt stehen */
const PST: RuleTable = [
  { id: 'PST01', task: 'GEG-FOLGE', call: 'pass', promise: {}, forcing: 'none' },
];

/** Antwort auf Partners Informationskontra, der rechte Gegner bietet */
const PXB: RuleTable = [
  {
    id: 'PXB01',
    task: 'KONTRA-ANTWORT',
    situation: [isNotrump],
    hand: [(v) => v.f >= 9],
    call: 'double',
    promise: { strength: [{ in: 'F', min: 9 }], tags: ['penalty'] },
    forcing: 'none',
  },
  {
    id: 'PXB02',
    task: 'KONTRA-ANTWORT',
    choose: freeFiveCardMajor,
    situation: [(v, x) => !v.theirSuits.has(x)],
    hand: [(v) => v.f >= 11],
    call: { level: 4, in: 'chosen' },
    promise: { strength: [{ in: 'F', min: 11 }], length: [{ of: 'chosen', min: 5 }] },
    forcing: 'none',
  },
  {
    id: 'PXB03',
    task: 'KONTRA-ANTWORT',
    situation: [isNewSuit],
    hand: [(v) => v.f >= 6, (v) => v.len(v.theirs) >= 4],
    call: 'double',
    promise: {
      strength: [{ in: 'F', min: 6 }],
      length: [{ of: 'theirs', min: 4 }],
      tags: ['penalty'],
    },
    forcing: 'none',
  },
  {
    id: 'PXB04',
    task: 'KONTRA-ANTWORT',
    hand: [(v) => v.f >= 13, stopsAll],
    call: { level: 3, in: 'notrump' },
    promise: { strength: [{ in: 'F', min: 13 }] },
    forcing: 'none',
  },
  {
    id: 'PXB05',
    task: 'KONTRA-ANTWORT',
    situation: [(v) => !isNotrump(v)],
    hand: [(v) => v.f >= (isRaise(v) ? 11 : 12)],
    call: { cheapest: 'theirs' },
    promise: { strength: [{ in: 'F', min: 11 }], tags: ['cue-bid', 'artificial'] },
    forcing: 'game',
  },
  {
    id: 'PXB06',
    task: 'KONTRA-ANTWORT',
    situation: [(v) => isRaise(v) && !isMajor(v.theirOpening) && v.level <= 4],
    hand: [(v) => v.f >= 7, (v) => v.len('hearts') === 4, (v) => v.len('spades') === 4],
    call: 'double',
    promise: {
      strength: [{ in: 'F', min: 7, max: 10 }],
      length: [
        { of: 'hearts', min: 4 },
        { of: 'spades', min: 4 },
      ],
      tags: ['takeout'],
    },
    forcing: 'one-round',
  },
  {
    id: 'PXB07',
    task: 'KONTRA-ANTWORT',
    situation: [(v) => isRaise(v) && isMajor(v.theirOpening) && v.level <= 3],
    hand: [
      (v) => v.f >= 7,
      (v) => v.len(v.otherMajor) <= 3,
      (v) => v.len('clubs') >= 4,
      (v) => v.len('diamonds') >= 4,
    ],
    call: 'double',
    promise: {
      strength: [{ in: 'F', min: 7, max: 10 }],
      length: [
        { of: 'clubs', min: 4 },
        { of: 'diamonds', min: 4 },
      ],
      tags: ['takeout'],
    },
    forcing: 'one-round',
  },
  {
    id: 'PXB08',
    task: 'KONTRA-ANTWORT',
    choose: answerToDouble,
    situation: [(v, x) => !v.theirSuits.has(x) && v.cheapestLevel(x) <= (isRaise(v) ? 3 : 2)],
    hand: [
      (v, x) => v.len(x) >= 4,
      (v, x) => v.f >= (v.cheapestLevel(x) === 3 ? 8 : 5),
      (v) => v.f <= 11,
    ],
    call: { cheapest: 'chosen' },
    promise: { strength: [{ in: 'F', min: 5, max: 11 }], length: [{ of: 'chosen', min: 4 }] },
    forcing: 'none',
  },
  {
    id: 'PXB09',
    task: 'KONTRA-ANTWORT',
    hand: [(v) => v.f <= 11],
    call: 'pass',
    promise: { strength: [{ in: 'F', max: 11 }] },
    forcing: 'none',
  },
];

/** Antwort auf Partners Informationskontra, der rechte Gegner rekontriert */
const PXR: RuleTable = [
  {
    id: 'PXR01',
    task: 'KONTRA-ANTWORT',
    choose: onlyFourCardMajor,
    situation: [(v, x) => isMajor(x) && !v.theirSuits.has(x)],
    call: { level: 1, in: 'chosen' },
    promise: { length: [{ of: 'chosen', min: 4 }] },
    forcing: 'none',
  },
  {
    id: 'PXR02',
    task: 'KONTRA-ANTWORT',
    situation: [(v) => v.theirs === 'clubs'],
    hand: [(v) => v.len('diamonds') >= 5, (v) => v.len('hearts') < 4 && v.len('spades') < 4],
    call: { level: 1, in: 'diamonds' },
    promise: {
      length: [
        { of: 'diamonds', min: 5 },
        { of: 'hearts', max: 3 },
        { of: 'spades', max: 3 },
      ],
    },
    forcing: 'none',
  },
  {
    id: 'PXR03',
    task: 'KONTRA-ANTWORT',
    choose: overcallTwo,
    situation: [(v, x) => isMajor(v.theirs) && !v.theirSuits.has(x)],
    call: { level: 2, in: 'chosen' },
    promise: { length: [{ of: 'chosen', min: 5 }] },
    forcing: 'none',
  },
  { id: 'PXR04', task: 'KONTRA-ANTWORT', call: 'pass', promise: {}, forcing: 'none' },
];

/** Der Kontrierende nach Rekontra und Partners Passe */
const PXP: RuleTable = [
  {
    id: 'PXP01',
    task: 'GEG-FOLGE',
    choose: longestFree,
    situation: [(v, x) => !v.theirSuits.has(x)],
    call: { cheapest: 'chosen' },
    promise: { length: [{ of: 'chosen', min: 4 }] },
    hand: [(v, x) => v.len(x) >= 4],
    forcing: 'none',
  },
];

/** Antwort auf Partners Informationskontra in der Wiederbelebung: Untergrenzen drei Punkte höher */
const PWX: RuleTable = [
  {
    id: 'PWX01',
    task: 'KONTRA-ANTWORT',
    choose: freeFiveCardMajor,
    situation: [(v, x) => !v.theirSuits.has(x)],
    hand: [(v) => v.f >= 14],
    call: { level: 4, in: 'chosen' },
    promise: { strength: [{ in: 'F', min: 14 }], length: [{ of: 'chosen', min: 5 }] },
    forcing: 'none',
  },
  {
    id: 'PWX02',
    task: 'KONTRA-ANTWORT',
    hand: [(v) => v.f >= 16, (v) => v.stops(v.theirs)],
    call: { level: 3, in: 'notrump' },
    promise: { strength: [{ in: 'F', min: 16 }] },
    forcing: 'none',
  },
  {
    id: 'PWX03',
    task: 'KONTRA-ANTWORT',
    hand: [(v) => v.f >= 14, (v) => v.f <= 15, (v) => v.stops(v.theirs)],
    call: { level: 2, in: 'notrump' },
    promise: { strength: [{ in: 'F', min: 14, max: 15 }] },
    forcing: 'invitational',
  },
  {
    id: 'PWX04',
    task: 'KONTRA-ANTWORT',
    hand: [
      (v) =>
        v.f >= 14 ||
        (v.f >= 11 && !isMajor(v.theirs) && v.len('hearts') >= 4 && v.len('spades') >= 4),
    ],
    call: { cheapest: 'theirs' },
    promise: { strength: [{ in: 'F', min: 11 }], tags: ['cue-bid', 'artificial'] },
    forcing: 'one-round',
  },
  {
    id: 'PWX05',
    task: 'KONTRA-ANTWORT',
    hand: [
      (v) => v.f >= 11,
      (v) => v.stops(v.theirs),
      (v) => !v.unbidMajors.some((suit) => v.len(suit) >= 4),
    ],
    call: { level: 1, in: 'notrump' },
    promise: { strength: [{ in: 'F', min: 11, max: 13 }] },
    forcing: 'none',
  },
  {
    id: 'PWX06',
    task: 'KONTRA-ANTWORT',
    choose: answerToDouble,
    situation: [(v, x) => !v.theirSuits.has(x)],
    hand: [(v) => v.f >= 11, (v, x) => v.len(x) >= 5],
    call: { level: 3, in: 'chosen' },
    promise: { strength: [{ in: 'F', min: 11, max: 13 }], length: [{ of: 'chosen', min: 5 }] },
    forcing: 'none',
  },
  {
    id: 'PWX07',
    task: 'KONTRA-ANTWORT',
    choose: answerToDouble,
    situation: [(v, x) => !v.theirSuits.has(x) && v.cheapestLevel(x) === 1],
    hand: [(v) => v.f >= 11, (v, x) => v.len(x) === 4],
    call: { level: 2, in: 'chosen' },
    promise: { strength: [{ in: 'F', min: 11, max: 13 }], length: [{ of: 'chosen', min: 4 }] },
    forcing: 'none',
  },
  {
    id: 'PWX08',
    task: 'KONTRA-ANTWORT',
    choose: answerToDouble,
    situation: [(v, x) => !v.theirSuits.has(x)],
    call: { cheapest: 'chosen' },
    promise: { strength: [{ in: 'F', max: 13 }], length: [{ of: 'chosen', min: 3 }] },
    forcing: 'none',
  },
];

/** Zweites Gebot des Kontrierenden, Partner hat die Mindestantwort gegeben */
const PDR: RuleTable = [
  {
    id: 'PDR01',
    task: 'GEG-FOLGE',
    situation: [(v) => isMajor(v.partner)],
    hand: [(v) => v.len(v.partner) >= 4, (v) => v.fv >= 23],
    call: { level: 4, in: 'partner' },
    promise: { strength: [{ in: 'FV', min: 23 }], length: [{ of: 'partner', min: 4 }] },
    forcing: 'none',
  },
  {
    id: 'PDR02',
    task: 'GEG-FOLGE',
    hand: [(v) => v.len(v.partner) >= 4, (v) => v.fv >= 20, (v) => v.fv <= 22],
    call: { level: 3, in: 'partner' },
    promise: { strength: [{ in: 'FV', min: 20, max: 22 }], length: [{ of: 'partner', min: 4 }] },
    forcing: 'invitational',
  },
  {
    id: 'PDR03',
    task: 'GEG-FOLGE',
    hand: [(v) => v.len(v.partner) >= 4, (v) => v.fv >= 17, (v) => v.fv <= 19],
    call: { level: 2, in: 'partner' },
    promise: { strength: [{ in: 'FV', min: 17, max: 19 }], length: [{ of: 'partner', min: 4 }] },
    forcing: 'none',
  },
  {
    id: 'PDR04',
    task: 'GEG-FOLGE',
    choose: freeSix,
    situation: [(v, x) => !v.theirSuits.has(x)],
    hand: [(v) => v.fl >= 20, (v) => v.fl <= 23],
    call: { jump: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 20, max: 23 }], length: [{ of: 'chosen', min: 6 }] },
    forcing: 'none',
  },
  {
    id: 'PDR05',
    task: 'GEG-FOLGE',
    situation: [(v) => v.cheapestLevel('notrump') === 1],
    hand: [(v) => v.fl >= 21, (v) => v.fl <= 22, (v) => v.balanced, stopsAll],
    call: { level: 2, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 21, max: 22 }], balanced: true },
    forcing: 'invitational',
  },
  {
    id: 'PDR06',
    task: 'GEG-FOLGE',
    situation: [(v) => v.cheapestLevel('notrump') <= 2],
    hand: [(v) => v.fl >= 19, (v) => v.fl <= 20, (v) => v.balanced, stopsAll],
    call: { cheapest: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 19, max: 20 }], balanced: true },
    forcing: 'none',
  },
  {
    id: 'PDR07',
    task: 'GEG-FOLGE',
    hand: [(v) => v.f >= 20],
    call: { cheapest: 'theirs' },
    promise: { strength: [{ in: 'F', min: 20 }], tags: ['cue-bid', 'artificial'] },
    forcing: 'one-round',
  },
  {
    id: 'PDR08',
    task: 'GEG-FOLGE',
    choose: overcallWeakTwo,
    situation: [(v, x) => !v.theirSuits.has(x) && v.partner !== x],
    hand: [(v) => v.fl >= 19, (v, x) => v.cheapestLevel(x) <= 3],
    call: { cheapest: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 19 }], length: [{ of: 'chosen', min: 5 }] },
    forcing: 'none',
  },
  { id: 'PDR09', task: 'GEG-FOLGE', call: 'pass', promise: {}, forcing: 'none' },
];

/** Gegenreizung gegen 1 SA (Multi-Landy) */
const PML: RuleTable = [
  {
    id: 'PML01',
    task: 'GEG-GEGENSA',
    choose: sevenFreeAtThree,
    hand: [(v) => v.f >= 5, (v) => v.f <= 9],
    call: { level: 3, in: 'chosen' },
    promise: { strength: [{ in: 'F', min: 5, max: 9 }], length: [{ of: 'chosen', min: 7 }] },
    forcing: 'none',
  },
  {
    id: 'PML02',
    task: 'GEG-GEGENSA',
    hand: [
      (v) => v.f >= 10,
      (v) => v.len('hearts') >= 4,
      (v) => v.len('spades') >= 4,
      (v) => v.len('hearts') + v.len('spades') >= 9,
    ],
    call: { level: 2, in: 'clubs' },
    promise: {
      strength: [{ in: 'F', min: 10 }],
      length: [
        { of: 'hearts', min: 4 },
        { of: 'spades', min: 4 },
      ],
      tags: ['both-majors', 'artificial'],
    },
    forcing: 'one-round',
  },
  {
    id: 'PML03',
    task: 'GEG-GEGENSA',
    choose: sixAcceptableMajor,
    hand: [(v) => v.f >= 10],
    call: { level: 2, in: 'diamonds' },
    promise: { strength: [{ in: 'F', min: 10 }], tags: ['major-suiter', 'artificial'] },
    forcing: 'one-round',
  },
  {
    id: 'PML04',
    task: 'GEG-GEGENSA',
    choose: fiveCardMajor,
    situation: [(_, x) => isMajor(x)],
    hand: [(v) => v.f >= 10, (v) => v.len('clubs') >= 4 || v.len('diamonds') >= 4],
    call: { level: 2, in: 'chosen' },
    promise: { strength: [{ in: 'F', min: 10 }], length: [{ of: 'chosen', min: 5 }] },
    forcing: 'none',
  },
  {
    id: 'PML05',
    task: 'GEG-GEGENSA',
    hand: [(v) => v.f >= 10, (v) => v.len('clubs') >= 5, (v) => v.len('diamonds') >= 5],
    call: { level: 2, in: 'notrump' },
    promise: {
      strength: [{ in: 'F', min: 10 }],
      length: [
        { of: 'clubs', min: 5 },
        { of: 'diamonds', min: 5 },
      ],
      tags: ['two-suiter', 'artificial'],
    },
    forcing: 'one-round',
  },
  {
    id: 'PML06',
    task: 'GEG-GEGENSA',
    choose: sixAcceptableMinor,
    hand: [(v) => v.f >= 10],
    call: 'double',
    promise: { strength: [{ in: 'F', min: 10 }], tags: ['minor-suiter', 'artificial'] },
    forcing: 'one-round',
  },
  { id: 'PML07', task: 'GEG-PASSE', call: 'pass', promise: {}, forcing: 'none' },
];

/** Antwort auf Multi-Landy 2♣ (beide Oberfarben) */
const PLC: RuleTable = [
  {
    id: 'PLC01',
    task: 'GEGANT-GEGENSA',
    choose: freeMajor,
    situation: [(_, x) => isMajor(x)],
    hand: [(v, x) => v.fvIn(x) >= 15],
    call: { level: 4, in: 'chosen' },
    promise: { strength: [{ in: 'FV', min: 15 }], length: [{ of: 'chosen', min: 4 }] },
    forcing: 'none',
  },
  {
    id: 'PLC02',
    task: 'GEGANT-GEGENSA',
    choose: freeMajor,
    situation: [(_, x) => isMajor(x)],
    hand: [(v, x) => v.fvIn(x) >= 7, (v, x) => v.fvIn(x) <= 11],
    call: { level: 3, in: 'chosen' },
    promise: { strength: [{ in: 'FV', min: 7, max: 11 }], length: [{ of: 'chosen', min: 4 }] },
    forcing: 'none',
  },
  {
    id: 'PLC03',
    task: 'GEGANT-GEGENSA',
    hand: [(v) => v.len('hearts') === v.len('spades') || v.f >= 11],
    call: { level: 2, in: 'diamonds' },
    promise: { tags: ['longer-major', 'artificial'] },
    forcing: 'one-round',
  },
  {
    id: 'PLC04',
    task: 'GEGANT-GEGENSA',
    choose: longerMajor,
    situation: [(_, x) => isMajor(x)],
    call: { level: 2, in: 'chosen' },
    promise: { strength: [{ in: 'F', max: 10 }] },
    forcing: 'none',
  },
];

/** Nach 2♣ – 2♦: die längere Oberfarbe */
const PLL: RuleTable = [
  {
    id: 'PLL01',
    task: 'GEG-FOLGE',
    choose: longerMajor,
    situation: [(_, x) => isMajor(x)],
    call: { cheapest: 'chosen' },
    promise: { length: [{ of: 'chosen', min: 5 }] },
    forcing: 'none',
  },
];

/** Antwort auf Multi-Landy 2♦ (eine lange Oberfarbe) */
const PLD: RuleTable = [
  {
    id: 'PLD01',
    task: 'GEGANT-GEGENSA',
    hand: [(v) => v.f >= 13],
    call: { level: 2, in: 'notrump' },
    promise: { strength: [{ in: 'F', min: 13 }], tags: ['ask-suiter', 'artificial'] },
    forcing: 'one-round',
  },
  {
    id: 'PLD02',
    task: 'GEGANT-GEGENSA',
    hand: [(v) => v.f >= 9, (v) => v.len('hearts') >= 3, (v) => v.len('spades') <= 2],
    call: { level: 2, in: 'spades' },
    promise: {
      strength: [{ in: 'F', min: 9, max: 12 }],
      length: [
        { of: 'hearts', min: 3 },
        { of: 'spades', max: 2 },
      ],
      tags: ['correct-major', 'artificial'],
    },
    forcing: 'none',
  },
  {
    id: 'PLD03',
    task: 'GEGANT-GEGENSA',
    call: { level: 2, in: 'hearts' },
    promise: { strength: [{ in: 'F', max: 12 }], tags: ['correct-major', 'artificial'] },
    forcing: 'none',
  },
];

/** Nach 2♦ – 2♥/2♠: passen oder die eigene Oberfarbe nennen */
const PLM: RuleTable = [
  {
    id: 'PLM01',
    task: 'GEG-FOLGE',
    situation: [(v) => v.partnerBid?.strain === 'spades'],
    hand: [(v) => v.len('hearts') >= 6, (v) => v.f >= 13],
    call: { level: 4, in: 'hearts' },
    promise: { strength: [{ in: 'F', min: 13 }], length: [{ of: 'hearts', min: 6 }] },
    forcing: 'none',
  },
  {
    id: 'PLM02',
    task: 'GEG-FOLGE',
    situation: [(v) => v.partnerBid?.strain === 'spades'],
    hand: [(v) => v.len('hearts') >= 6],
    call: { level: 3, in: 'hearts' },
    promise: { strength: [{ in: 'F', min: 10, max: 12 }], length: [{ of: 'hearts', min: 6 }] },
    forcing: 'none',
  },
  {
    id: 'PLM03',
    task: 'GEG-FOLGE',
    situation: [(v) => v.partnerBid?.strain === 'hearts'],
    hand: [(v) => v.len('spades') >= 6],
    call: { level: 2, in: 'spades' },
    promise: { length: [{ of: 'spades', min: 6 }] },
    forcing: 'none',
  },
  { id: 'PLM04', task: 'GEG-FOLGE', call: 'pass', promise: {}, forcing: 'none' },
];

/** Nach 2♦ – 2 SA: Farbe und Stärke */
const PLQ: RuleTable = [
  {
    id: 'PLQ01',
    task: 'GEG-FOLGE',
    hand: [(v) => v.len('hearts') >= 6, (v) => v.f <= 12],
    call: { level: 3, in: 'clubs' },
    promise: {
      strength: [{ in: 'F', min: 10, max: 12 }],
      length: [{ of: 'hearts', min: 6 }],
      tags: ['artificial'],
    },
    forcing: 'one-round',
  },
  {
    id: 'PLQ02',
    task: 'GEG-FOLGE',
    hand: [(v) => v.f <= 12],
    call: { level: 3, in: 'diamonds' },
    promise: {
      strength: [{ in: 'F', min: 10, max: 12 }],
      length: [{ of: 'spades', min: 6 }],
      tags: ['artificial'],
    },
    forcing: 'one-round',
  },
  {
    id: 'PLQ03',
    task: 'GEG-FOLGE',
    hand: [(v) => v.len('spades') >= 6],
    call: { level: 3, in: 'hearts' },
    promise: {
      strength: [{ in: 'F', min: 13 }],
      length: [{ of: 'spades', min: 6 }],
      tags: ['artificial'],
    },
    forcing: 'game',
  },
  {
    id: 'PLQ04',
    task: 'GEG-FOLGE',
    call: { level: 3, in: 'spades' },
    promise: {
      strength: [{ in: 'F', min: 13 }],
      length: [{ of: 'hearts', min: 6 }],
      tags: ['artificial'],
    },
    forcing: 'game',
  },
];

/** Antwort auf 2♥/2♠ gegen 1 SA (Oberfarbe und Unterfarbe) */
const PLO: RuleTable = [
  {
    id: 'PLO01',
    task: 'GEGANT-GEGENSA',
    hand: [(v) => v.len(v.partner) >= 3, (v) => v.fv >= 15],
    call: { level: 4, in: 'partner' },
    promise: { strength: [{ in: 'FV', min: 15 }], length: [{ of: 'partner', min: 3 }] },
    forcing: 'none',
  },
  {
    id: 'PLO02',
    task: 'GEGANT-GEGENSA',
    hand: [(v) => v.len(v.partner) >= 3, (v) => v.fv >= 12],
    call: { level: 3, in: 'partner' },
    promise: { strength: [{ in: 'FV', min: 12, max: 14 }], length: [{ of: 'partner', min: 3 }] },
    forcing: 'invitational',
  },
  {
    id: 'PLO03',
    task: 'GEGANT-GEGENSA',
    hand: [(v) => v.f >= 12, (v) => v.f <= 14, (v) => v.len(v.partner) <= 2],
    call: { level: 2, in: 'notrump' },
    promise: { strength: [{ in: 'F', min: 12, max: 14 }], length: [{ of: 'partner', max: 2 }] },
    forcing: 'invitational',
  },
  {
    id: 'PLO04',
    task: 'GEGANT-GEGENSA',
    hand: [
      (v) => v.f <= 11,
      (v) => v.len(v.partner) <= 1,
      (v) => v.len('clubs') >= 3,
      (v) => v.len('diamonds') >= 3,
    ],
    call: { level: 3, in: 'clubs' },
    promise: {
      strength: [{ in: 'F', max: 11 }],
      length: [
        { of: 'partner', max: 1 },
        { of: 'diamonds', min: 3 },
      ],
      tags: ['correct-minor', 'artificial'],
    },
    forcing: 'none',
  },
  {
    id: 'PLO05',
    task: 'GEGANT-PASSE',
    hand: [(v) => v.f <= 14],
    call: 'pass',
    promise: { strength: [{ in: 'F', max: 14 }] },
    forcing: 'none',
  },
];

/** Antwort auf das Kontra gegen 1 SA (eine lange Unterfarbe) */
const PLX: RuleTable = [
  {
    id: 'PLX01',
    task: 'GEGANT-GEGENSA',
    choose: majorToPlay,
    situation: [(_, x) => isMajor(x)],
    call: { level: 2, in: 'chosen' },
    promise: { length: [{ of: 'chosen', min: 5 }] },
    forcing: 'none',
  },
  {
    id: 'PLX02',
    task: 'GEGANT-GEGENSA',
    call: { level: 2, in: 'clubs' },
    promise: { tags: ['correct-minor', 'artificial'] },
    forcing: 'none',
  },
];

/** Passen oder die andere Unterfarbe nennen */
const PLU: RuleTable = [
  {
    id: 'PLU01',
    task: 'GEG-FOLGE',
    hand: [(v) => v.len('diamonds') > v.len('clubs')],
    call: { cheapest: 'diamonds' },
    promise: { length: [{ of: 'diamonds', min: 4 }] },
    forcing: 'none',
  },
  {
    id: 'PLU02',
    task: 'GEG-FOLGE',
    call: 'pass',
    promise: { length: [{ of: 'clubs', min: 4 }] },
    forcing: 'none',
  },
];

const less = (view: Position): number => (isBalancing(view) ? 1 : 0);

/** Gegenreizung gegen Weak Two, in vierter Hand etwas schwächer */
const PWT: RuleTable = [
  {
    id: 'PWT01',
    task: 'GEG-HOCH',
    hand: [
      (v) => v.fl >= 19 - less(v),
      (v) => v.stops(v.theirs),
      (v) => v.balanced || v.len('clubs') >= 6 || v.len('diamonds') >= 6,
    ],
    call: { level: 3, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: (p) => 19 - less(p) }] },
    forcing: 'none',
  },
  {
    id: 'PWT02',
    task: 'GEG-HOCH',
    hand: [(v) => v.fl >= 19 - less(v)],
    call: 'double',
    promise: { strength: [{ in: 'F', min: (p) => (isBalancing(p) ? 8 : 12) }], tags: ['takeout'] },
    forcing: 'one-round',
  },
  {
    id: 'PWT03',
    task: 'GEG-HOCH',
    hand: [
      (v) => v.fl >= 16 - less(v),
      (v) => v.fl <= 18,
      (v) => v.balanced,
      (v) => v.stops(v.theirs),
    ],
    call: { level: 2, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: (p) => 16 - less(p), max: 18 }], balanced: true },
    forcing: 'none',
  },
  {
    id: 'PWT04',
    task: 'GEG-HOCH',
    hand: [(v) => v.fl >= 16, (v) => v.len(v.otherMajor) >= 5, (v) => v.len('clubs') >= 5],
    call: { level: 4, in: 'clubs' },
    promise: {
      strength: [{ in: 'FL', min: 16 }],
      length: [
        { of: 'otherMajor', min: 5 },
        { of: 'clubs', min: 5 },
      ],
      tags: ['two-suiter', 'artificial'],
    },
    forcing: 'one-round',
  },
  {
    id: 'PWT05',
    task: 'GEG-HOCH',
    hand: [(v) => v.fl >= 16, (v) => v.len(v.otherMajor) >= 5, (v) => v.len('diamonds') >= 5],
    call: { level: 4, in: 'diamonds' },
    promise: {
      strength: [{ in: 'FL', min: 16 }],
      length: [
        { of: 'otherMajor', min: 5 },
        { of: 'diamonds', min: 5 },
      ],
      tags: ['two-suiter', 'artificial'],
    },
    forcing: 'one-round',
  },
  {
    id: 'PWT06',
    task: 'GEG-HOCH',
    choose: freeMajorSeven,
    situation: [(v, x) => isMajor(x) && !v.theirSuits.has(x)],
    hand: [(v) => v.fl >= 13],
    call: { level: 4, in: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 13, max: 18 }], length: [{ of: 'chosen', min: 7 }] },
    forcing: 'none',
  },
  {
    id: 'PWT07',
    task: 'GEG-HOCH',
    choose: jumpSixGood,
    situation: [(v, x) => !v.theirSuits.has(x) && v.cheapestLevel(x) === 2],
    hand: [(v) => v.fl >= 17],
    call: { level: 3, in: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 17, max: 18 }], length: [{ of: 'chosen', min: 6 }] },
    forcing: 'none',
  },
  {
    id: 'PWT08',
    task: 'GEG-HOCH',
    choose: overcallWeakTwo,
    situation: [(v, x) => !v.theirSuits.has(x) && v.cheapestLevel(x) === 2],
    hand: [(v) => v.fl >= 11 - less(v)],
    call: { level: 2, in: 'chosen' },
    promise: {
      strength: [{ in: 'FL', min: (p) => 11 - less(p), max: 18 }],
      length: [{ of: 'chosen', min: 5 }],
    },
    forcing: 'none',
  },
  {
    id: 'PWT09',
    task: 'GEG-HOCH',
    choose: overcallWeakTwo,
    situation: [(v, x) => !v.theirSuits.has(x) && v.cheapestLevel(x) === 3],
    hand: [(v, x) => v.fl >= (v.len(x) >= 6 ? 13 : 15) - less(v)],
    call: { level: 3, in: 'chosen' },
    promise: {
      strength: [{ in: 'FL', min: (p) => 13 - less(p), max: 18 }],
      length: [{ of: 'chosen', min: 5 }],
    },
    forcing: 'none',
  },
  {
    id: 'PWT10',
    task: 'GEG-HOCH',
    hand: [(v) => v.f >= (isBalancing(v) ? 8 : 13), (v) => v.len(v.theirs) <= 2, supportsUnbid],
    call: 'double',
    promise: { strength: [{ in: 'F', min: (p) => (isBalancing(p) ? 8 : 13) }], tags: ['takeout'] },
    forcing: 'one-round',
  },
  { id: 'PWT11', task: 'GEG-PASSE', call: 'pass', promise: {}, forcing: 'none' },
];

/** Antwort auf Partners Informationskontra gegen Weak Two */
const PTX: RuleTable = [
  {
    id: 'PTX01',
    task: 'KONTRA-ANTWORT',
    choose: freeFiveCardMajor,
    situation: [(v, x) => !v.theirSuits.has(x)],
    hand: [(v) => v.f >= 11],
    call: { level: 4, in: 'chosen' },
    promise: { strength: [{ in: 'F', min: 11 }], length: [{ of: 'chosen', min: 5 }] },
    forcing: 'none',
  },
  {
    id: 'PTX02',
    task: 'KONTRA-ANTWORT',
    hand: [(v) => v.f >= 12, (v) => v.len(v.otherMajor) === 4],
    call: { level: 3, in: 'theirs' },
    promise: {
      strength: [{ in: 'F', min: 12 }],
      length: [{ of: 'otherMajor', min: 4, max: 4 }],
      tags: ['cue-bid', 'artificial'],
    },
    forcing: 'game',
  },
  {
    id: 'PTX03',
    task: 'KONTRA-ANTWORT',
    hand: [(v) => v.f >= 12, (v) => !v.stops(v.theirs)],
    call: { level: 3, in: 'notrump' },
    promise: { strength: [{ in: 'F', min: 12 }], length: [{ of: 'otherMajor', max: 3 }] },
    forcing: 'none',
  },
  {
    id: 'PTX04',
    task: 'KONTRA-LEBENSOHL',
    hand: [(v) => v.f >= 12],
    call: { level: 2, in: 'notrump' },
    promise: { tags: ['lebensohl', 'artificial'] },
    forcing: 'one-round',
  },
  {
    id: 'PTX05',
    task: 'KONTRA-ANTWORT',
    situation: [(v) => v.theirs === 'hearts'],
    hand: [(v) => v.f >= 8, (v) => v.len('spades') >= 4],
    call: { level: 3, in: 'spades' },
    promise: { strength: [{ in: 'F', min: 8, max: 11 }], length: [{ of: 'spades', min: 4 }] },
    forcing: 'none',
  },
  {
    id: 'PTX06',
    task: 'KONTRA-ANTWORT',
    situation: [(v) => v.theirs === 'hearts'],
    hand: [(v) => v.f <= 7, (v) => v.len('spades') >= 4],
    call: { level: 2, in: 'spades' },
    promise: { strength: [{ in: 'F', max: 7 }], length: [{ of: 'spades', min: 4 }] },
    forcing: 'none',
  },
  {
    id: 'PTX07',
    task: 'KONTRA-ANTWORT',
    choose: answerToDouble,
    situation: [(v, x) => !v.theirSuits.has(x) && v.cheapestLevel(x) === 3],
    hand: [(v) => v.f >= 8, (v, x) => v.len(x) >= 4],
    call: { level: 3, in: 'chosen' },
    promise: { strength: [{ in: 'F', min: 8, max: 11 }], length: [{ of: 'chosen', min: 4 }] },
    forcing: 'none',
  },
  {
    id: 'PTX08',
    task: 'KONTRA-LEBENSOHL',
    call: { level: 2, in: 'notrump' },
    promise: { tags: ['lebensohl', 'artificial'] },
    forcing: 'one-round',
  },
];

/** Partner hat mit 2 SA um 3♣ gebeten */
const PLB: RuleTable = [
  {
    id: 'PLB01',
    task: 'WETT-LEBENSOHL',
    call: { level: 3, in: 'clubs' },
    promise: { tags: ['artificial'] },
    forcing: 'none',
  },
];

/** Nach Kontra gegen Weak Two, 2 SA und 3♣ */
const PTR: RuleTable = [
  {
    id: 'PTR01',
    task: 'KONTRA-LEBENSOHL',
    hand: [(v) => v.f >= 12],
    call: { level: 3, in: 'notrump' },
    promise: { strength: [{ in: 'F', min: 12 }] },
    forcing: 'none',
  },
  {
    id: 'PTR02',
    task: 'KONTRA-LEBENSOHL',
    choose: answerToDouble,
    situation: [(v, x) => !v.theirSuits.has(x) && x !== 'clubs'],
    hand: [(v, x) => v.cheapestLevel(x) === 3, (v, x) => v.len(x) >= v.len('clubs')],
    call: { level: 3, in: 'chosen' },
    promise: { strength: [{ in: 'F', max: 11 }], length: [{ of: 'chosen', min: 3 }] },
    forcing: 'none',
  },
  {
    id: 'PTR03',
    task: 'KONTRA-LEBENSOHL',
    call: 'pass',
    promise: { strength: [{ in: 'F', max: 11 }], length: [{ of: 'clubs', min: 3 }] },
    forcing: 'none',
  },
];

const doubleLimit = (view: Position): number =>
  isBalancing(view)
    ? 8
    : (view.lastBid?.bid.level ?? 0) * 10 + (view.theirs === 'spades' ? 1 : 0) >= 31
      ? 14
      : 13;

/** Gegenreizung gegen Sperreröffnungen der Dreier- und Viererstufe */
const PSP: RuleTable = [
  {
    id: 'PSP01',
    task: 'GEG-HOCH',
    hand: [
      (v) => v.fl >= 17,
      (v) => v.stops(v.theirs),
      (v) => v.unbidMajors.every((suit) => v.len(suit) <= 4),
      (v) => v.balanced || v.len('clubs') >= 6 || v.len('diamonds') >= 6,
    ],
    call: { level: 3, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 17 }] },
    forcing: 'none',
  },
  {
    id: 'PSP02',
    task: 'GEG-HOCH',
    choose: overcallPreempt,
    situation: [(v, x) => !v.theirSuits.has(x)],
    hand: [(v) => v.fl >= 13],
    call: { cheapest: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 13 }], length: [{ of: 'chosen', min: 5 }] },
    forcing: 'none',
  },
  {
    id: 'PSP03',
    task: 'GEG-HOCH',
    hand: [(v) => v.f >= doubleLimit(v), (v) => v.len(v.theirs) <= 2, supportsUnbid],
    call: 'double',
    promise: { strength: [{ in: 'F', min: doubleLimit }], tags: ['takeout'] },
    forcing: 'one-round',
  },
  { id: 'PSP04', task: 'GEG-PASSE', call: 'pass', promise: {}, forcing: 'none' },
];

/** Antwort auf Partners Informationskontra gegen eine Sperreröffnung */
const PSX: RuleTable = [
  {
    id: 'PSX01',
    task: 'KONTRA-ANTWORT',
    choose: freeMajor,
    situation: [(v, x) => isMajor(x) && !v.theirSuits.has(x) && v.cheapestLevel(x) <= 4],
    hand: [(v, x) => v.f >= 9 || (v.f >= 7 && v.len(x) >= 5)],
    call: { level: 4, in: 'chosen' },
    promise: { strength: [{ in: 'F', min: 7 }], length: [{ of: 'chosen', min: 4 }] },
    forcing: 'none',
  },
  {
    id: 'PSX02',
    task: 'KONTRA-ANTWORT',
    hand: [(v) => v.f >= 10, (v) => v.stops(v.theirs)],
    call: { level: 3, in: 'notrump' },
    promise: { strength: [{ in: 'F', min: 10 }] },
    forcing: 'none',
  },
  {
    id: 'PSX03',
    task: 'KONTRA-ANTWORT',
    hand: [
      (v) =>
        v.len(v.theirs) >= 4 || (v.level === 4 && !v.freeSuits.some((suit) => v.len(suit) >= 6)),
    ],
    call: 'pass',
    promise: {},
    forcing: 'none',
  },
  {
    id: 'PSX04',
    task: 'KONTRA-ANTWORT',
    choose: answerToDouble,
    situation: [(v, x) => !v.theirSuits.has(x)],
    call: { cheapest: 'chosen' },
    promise: { length: [{ of: 'chosen', min: 3 }] },
    forcing: 'none',
  },
];

/** Gegenreizung gegen die starken Eröffnungen 2♣ und 2♦ */
const PSK: RuleTable = [
  {
    id: 'PSK01',
    task: 'GEG-HOCH',
    hand: [(v) => v.f >= 6, (v) => v.len('clubs') >= 5, (v) => v.len('diamonds') >= 5],
    call: { level: 2, in: 'notrump' },
    promise: {
      strength: [{ in: 'F', min: 6 }],
      length: [
        { of: 'clubs', min: 5 },
        { of: 'diamonds', min: 5 },
      ],
      tags: ['two-suiter', 'artificial'],
    },
    forcing: 'one-round',
  },
  {
    id: 'PSK02',
    task: 'GEG-HOCH',
    situation: [(v) => v.lastBid?.bid.strain === 'clubs'],
    hand: [(v) => v.len('clubs') >= 5, (v) => v.quality('clubs') >= Quality.veryGood],
    call: 'double',
    promise: { length: [{ of: 'clubs', min: 5 }], tags: ['lead'] },
    forcing: 'none',
  },
  {
    id: 'PSK03',
    task: 'GEG-HOCH',
    situation: [(v) => v.lastBid?.bid.strain === 'diamonds'],
    hand: [(v) => v.len('diamonds') >= 5, (v) => v.quality('diamonds') >= Quality.veryGood],
    call: 'double',
    promise: { length: [{ of: 'diamonds', min: 5 }], tags: ['lead'] },
    forcing: 'none',
  },
  {
    id: 'PSK04',
    task: 'GEG-HOCH',
    choose: leadSuit,
    hand: [(v) => v.f >= 6],
    call: { cheapest: 'chosen' },
    promise: { strength: [{ in: 'F', min: 6 }], length: [{ of: 'chosen', min: 6 }] },
    forcing: 'none',
  },
  { id: 'PSK05', task: 'GEG-PASSE', call: 'pass', promise: {}, forcing: 'none' },
];

export const defencePlus = {
  PZ,
  PS,
  PGB,
  PDB,
  PST,
  PXB,
  PXR,
  PXP,
  PWX,
  PDR,
  PML,
  PLC,
  PLL,
  PLD,
  PLM,
  PLQ,
  PLO,
  PLX,
  PLU,
  PWT,
  PTX,
  PLB,
  PTR,
  PSP,
  PSX,
  PSK,
};
