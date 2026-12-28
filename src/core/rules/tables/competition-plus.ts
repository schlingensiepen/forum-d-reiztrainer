import type { Position } from '../bidding';
import { isMajor, rank } from '../strain';
import {
  isOneSuiter,
  fiveWithHonour,
  freeAtThree,
  freeAtTwo,
  freeFiveAtThree,
  lebensohlSuit,
  secondSuit,
  unbidFour,
} from '../suit-choice';
import type { Rule, RuleTable } from '../table';
import type { View } from '../view';
import { competition } from './competition';
import { rebids } from './rebids';
import { responses } from './responses';

/** Rows shared with the tables for the simple situations. */
const rows = (table: RuleTable, ...ids: string[]): Rule[] =>
  table.filter((rule) => ids.includes(rule.id));

const right = (view: Position) => view.bidding.calls.at(-1)?.call;
const stopsAll = (view: View): boolean => [...view.theirSuits].every((suit) => view.stops(suit));
const fits = (view: View): boolean => view.len(view.partner) >= (isMajor(view.partner) ? 3 : 5);
const strongOpening = (view: Position): number => (view.partnerBid?.strain === 'clubs' ? 7 : 5);

/** Eröffner nach gegnerischer Farbreizung und Partners 1 in Farbe, rechter Gegner passt */
const PWA: RuleTable = [
  {
    id: 'PWA01',
    task: 'WETT-FOLGE',
    situation: [(v) => isMajor(v.partner)],
    hand: [(v) => v.len(v.partner) >= 4, (v) => v.fv >= 22],
    call: { cheapest: 'theirs' },
    promise: {
      strength: [{ in: 'FV', min: 22 }],
      length: [{ of: 'partner', min: 4 }],
      tags: ['cue-bid', 'artificial'],
    },
    forcing: 'game',
  },
  {
    id: 'PWA02',
    task: 'WETT-FOLGE',
    situation: [(v) => isMajor(v.partner)],
    hand: [(v) => v.len(v.partner) >= 4, (v) => v.fv >= 19],
    call: { level: 4, in: 'partner' },
    promise: { strength: [{ in: 'FV', min: 19, max: 21 }], length: [{ of: 'partner', min: 4 }] },
    forcing: 'none',
  },
  {
    id: 'PWA03',
    task: 'WETT-FOLGE',
    situation: [(v) => isMajor(v.partner)],
    hand: [(v) => v.len(v.partner) >= 4, (v) => v.fv >= 16],
    call: { level: 3, in: 'partner' },
    promise: { strength: [{ in: 'FV', min: 16, max: 18 }], length: [{ of: 'partner', min: 4 }] },
    forcing: 'invitational',
  },
  {
    id: 'PWA04',
    task: 'WETT-FOLGE',
    situation: [(v) => isMajor(v.partner)],
    hand: [(v) => v.len(v.partner) >= 4],
    call: { level: 2, in: 'partner' },
    promise: { strength: [{ in: 'FV', max: 15 }], length: [{ of: 'partner', min: 4 }] },
    forcing: 'none',
  },
  ...rows(rebids.W1a, 'W1a04'),
  {
    id: 'PWA05',
    task: 'WETT-FOLGE',
    hand: [(v) => v.fl >= 18, (v) => v.fl <= 19, (v) => v.balanced, stopsAll],
    call: { level: 3, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 18, max: 19 }], balanced: true },
    forcing: 'none',
  },
  {
    id: 'PWA06',
    task: 'WETT-FOLGE',
    hand: [(v) => v.fl >= 16, (v) => v.fl <= 17, (v) => v.balanced, stopsAll],
    call: { level: 2, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 16, max: 17 }], balanced: true },
    forcing: 'invitational',
  },
  {
    id: 'PWA07',
    task: 'WETT-FOLGE',
    hand: [(v) => v.fl <= 15, (v) => v.balanced],
    call: { level: 1, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 12, max: 15 }], balanced: true },
    forcing: 'none',
  },
  {
    id: 'PWA08',
    task: 'WETT-FOLGE',
    hand: [(v) => v.fl >= 20 || (v.balanced && v.fl >= 18)],
    call: { cheapest: 'theirs' },
    promise: { strength: [{ in: 'FL', min: 18 }], tags: ['cue-bid', 'artificial'] },
    forcing: 'one-round',
  },
  ...rows(rebids.W1a, 'W1a09', 'W1a10'),
  {
    id: 'PWA09',
    task: 'WETT-FOLGE',
    choose: secondSuit,
    situation: [(v, x) => !v.theirSuits.has(x) && x !== v.own && rank(x) < rank(v.own)],
    call: { cheapest: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 12, max: 19 }], length: [{ of: 'chosen', min: 4 }] },
    forcing: 'none',
  },
  {
    id: 'PWA10',
    task: 'WETT-FOLGE',
    choose: secondSuit,
    situation: [(v, x) => !v.theirSuits.has(x) && x !== v.own && rank(x) > rank(v.own)],
    hand: [(v) => v.fl >= 16],
    call: { level: 2, in: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 16, max: 19 }], length: [{ of: 'chosen', min: 4 }] },
    forcing: 'one-round',
  },
  ...rows(rebids.W1a, 'W1a14', 'W1a15'),
];

/** Eröffner nach Partners 1 in Farbe, rechter Gegner greift ein */
const PWS: RuleTable = [
  {
    id: 'PWS01',
    task: 'WETT-FOLGE',
    situation: [(v) => isMajor(v.partner)],
    hand: [(v) => v.len(v.partner) >= 4, (v) => v.fv >= 20],
    call: { level: 4, in: 'partner' },
    promise: { strength: [{ in: 'FV', min: 20 }], length: [{ of: 'partner', min: 4 }] },
    forcing: 'none',
  },
  {
    id: 'PWS02',
    task: 'WETT-FOLGE',
    situation: [(v) => isMajor(v.partner) && v.cheapestLevel(v.partner) === 2],
    hand: [(v) => v.len(v.partner) >= 4, (v) => v.fv >= 17],
    call: { level: 3, in: 'partner' },
    promise: { strength: [{ in: 'FV', min: 17, max: 19 }], length: [{ of: 'partner', min: 4 }] },
    forcing: 'invitational',
  },
  {
    id: 'PWS03',
    task: 'WETT-FOLGE',
    situation: [(v) => isMajor(v.partner) && v.cheapestLevel(v.partner) === 2],
    hand: [(v) => v.len(v.partner) >= 4],
    call: { level: 2, in: 'partner' },
    promise: { strength: [{ in: 'FV', max: 16 }], length: [{ of: 'partner', min: 4 }] },
    forcing: 'none',
  },
  {
    id: 'PWS04',
    task: 'WETT-FOLGE',
    situation: [(v) => isMajor(v.partner) && v.cheapestLevel(v.partner) === 3],
    hand: [(v) => v.len(v.partner) >= 4],
    call: { level: 3, in: 'partner' },
    promise: { strength: [{ in: 'FV', max: 19 }], length: [{ of: 'partner', min: 4 }] },
    forcing: 'none',
  },
  {
    id: 'PWS05',
    task: 'WETT-SUPPORT',
    situation: [(v) => isMajor(v.partner) && v.level <= 2 && v.lastBid?.bid.strain !== 'notrump'],
    hand: [(v) => v.len(v.partner) === 3],
    call: 'double',
    promise: {
      strength: [{ in: 'FL', min: 12 }],
      length: [{ of: 'partner', min: 3, max: 3 }],
      tags: ['support'],
    },
    forcing: 'one-round',
  },
  {
    id: 'PWS06',
    task: 'WETT-SUPPORT',
    situation: [(v) => isMajor(v.partner)],
    hand: [(v) => v.len(v.partner) === 3],
    call: 'redouble',
    promise: {
      strength: [{ in: 'FL', min: 12 }],
      length: [{ of: 'partner', min: 3, max: 3 }],
      tags: ['support'],
    },
    forcing: 'one-round',
  },
  {
    id: 'PWS07',
    task: 'WETT-STRAFKONTRA',
    situation: [(v) => v.lastBid?.bid.strain === 'notrump'],
    hand: [(v) => v.f >= 16],
    call: 'double',
    promise: { strength: [{ in: 'F', min: 16 }], tags: ['penalty'] },
    forcing: 'none',
  },
  {
    id: 'PWS08',
    task: 'WETT-FOLGE',
    hand: [(v) => v.fl >= 18, (v) => v.fl <= 19, (v) => v.balanced, stopsAll],
    call: { level: 3, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 18, max: 19 }], balanced: true },
    forcing: 'none',
  },
  {
    id: 'PWS09',
    task: 'WETT-FOLGE',
    hand: [(v) => v.fl >= 16, (v) => v.fl <= 17, (v) => v.balanced, stopsAll],
    call: { level: 2, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 16, max: 17 }], balanced: true },
    forcing: 'invitational',
  },
  {
    id: 'PWS10',
    task: 'WETT-FOLGE',
    hand: [(v) => v.fl >= 13, (v) => v.fl <= 15, (v) => v.balanced, stopsAll],
    call: { level: 1, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 13, max: 15 }], balanced: true },
    forcing: 'none',
  },
  {
    id: 'PWS11',
    task: 'WETT-FOLGE',
    situation: [(v) => v.cheapestLevel(v.own) <= 3],
    hand: [(v) => v.len(v.own) >= 6, (v) => v.fl >= (v.cheapestLevel(v.own) === 3 ? 16 : 12)],
    call: { cheapest: 'own' },
    promise: { strength: [{ in: 'FL', min: 12 }], length: [{ of: 'own', min: 6 }] },
    forcing: 'none',
  },
  {
    id: 'PWS12',
    task: 'WETT-FOLGE',
    choose: secondSuit,
    situation: [
      (v, x) =>
        !v.theirSuits.has(x) && x !== v.own && rank(x) < rank(v.own) && v.cheapestLevel(x) <= 3,
    ],
    hand: [
      (v) => v.len(v.own) >= 5,
      (v, x) => v.cheapestLevel(x) === 2 || v.len(x) >= 5 || v.fl >= 16,
    ],
    call: { cheapest: 'chosen' },
    promise: {
      strength: [{ in: 'FL', min: 12 }],
      length: [
        { of: 'chosen', min: 4 },
        { of: 'own', min: 5 },
      ],
    },
    forcing: 'none',
  },
  { id: 'PWS13', task: 'WETT-PASSE', call: 'pass', promise: {}, forcing: 'none' },
];

/** Eröffner nach Partners Negativkontra */
const PWN: RuleTable = [
  {
    id: 'PWN01',
    task: 'WETT-FOLGE',
    choose: unbidFour,
    situation: [(v, x) => isMajor(x) && !v.theirSuits.has(x)],
    hand: [(v) => v.fl >= 19],
    call: { level: 4, in: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 19 }], length: [{ of: 'chosen', min: 4 }] },
    forcing: 'none',
  },
  {
    id: 'PWN02',
    task: 'WETT-FOLGE',
    choose: unbidFour,
    situation: [(v, x) => isMajor(x) && !v.theirSuits.has(x) && v.cheapestLevel(x) <= 2],
    hand: [(v) => v.fl >= 16],
    call: { jump: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 16, max: 18 }], length: [{ of: 'chosen', min: 4 }] },
    forcing: 'invitational',
  },
  {
    id: 'PWN03',
    task: 'WETT-FOLGE',
    choose: unbidFour,
    situation: [(v, x) => isMajor(x) && !v.theirSuits.has(x) && v.cheapestLevel(x) <= 3],
    hand: [(v, x) => v.fl <= (v.cheapestLevel(x) === 3 ? 18 : 15)],
    call: { cheapest: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 12, max: 18 }], length: [{ of: 'chosen', min: 4 }] },
    forcing: 'none',
  },
  {
    id: 'PWN04',
    task: 'WETT-FOLGE',
    hand: [(v) => v.fl >= 18, (v) => v.fl <= 20, (v) => v.balanced, stopsAll],
    call: { level: 3, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 18, max: 20 }], balanced: true },
    forcing: 'none',
  },
  {
    id: 'PWN05',
    task: 'WETT-FOLGE',
    situation: [(v) => v.cheapestLevel('notrump') === 1],
    hand: [(v) => v.fl >= 16, (v) => v.fl <= 17, (v) => v.balanced, stopsAll],
    call: { level: 2, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 16, max: 17 }], balanced: true },
    forcing: 'invitational',
  },
  {
    id: 'PWN06',
    task: 'WETT-FOLGE',
    situation: [(v) => v.cheapestLevel('notrump') <= 2],
    hand: [(v) => v.fl <= 17, (v) => v.balanced, stopsAll],
    call: { cheapest: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 12, max: 17 }], balanced: true },
    forcing: 'none',
  },
  {
    id: 'PWN07',
    task: 'WETT-FOLGE',
    situation: [(v) => right(v)?.type === 'pass'],
    hand: [(v) => v.fl >= 20],
    call: { cheapest: 'theirs' },
    promise: { strength: [{ in: 'FL', min: 20 }], tags: ['cue-bid', 'artificial'] },
    forcing: 'game',
  },
  {
    id: 'PWN08',
    task: 'WETT-FOLGE',
    situation: [(v) => v.cheapestLevel(v.own) === 2],
    hand: [isOneSuiter, (v) => v.len(v.own) >= 6, (v) => v.fl >= 17],
    call: { jump: 'own' },
    promise: { strength: [{ in: 'FL', min: 17, max: 19 }], length: [{ of: 'own', min: 6 }] },
    forcing: 'invitational',
  },
  {
    id: 'PWN09',
    task: 'WETT-FOLGE',
    situation: [(v) => v.cheapestLevel(v.own) <= 3],
    hand: [(v) => v.len(v.own) >= 6],
    call: { cheapest: 'own' },
    promise: { strength: [{ in: 'FL', min: 12 }], length: [{ of: 'own', min: 6 }] },
    forcing: 'none',
  },
  {
    id: 'PWN10',
    task: 'WETT-FOLGE',
    choose: secondSuit,
    situation: [
      (v, x) =>
        right(v)?.type === 'pass' && !v.theirSuits.has(x) && x !== v.own && v.cheapestLevel(x) <= 3,
    ],
    call: { cheapest: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 12 }], length: [{ of: 'chosen', min: 4 }] },
    forcing: 'none',
  },
  {
    id: 'PWN11',
    task: 'WETT-FOLGE',
    situation: [(v) => right(v)?.type === 'pass'],
    hand: [(v) => v.len(v.own) >= 5],
    call: { cheapest: 'own' },
    promise: { strength: [{ in: 'FL', min: 12 }], length: [{ of: 'own', min: 5 }] },
    forcing: 'none',
  },
  {
    id: 'PWN12',
    task: 'WETT-PASSE',
    situation: [(v) => right(v)?.type !== 'pass'],
    call: 'pass',
    promise: {},
    forcing: 'none',
  },
];

/** Eröffner nach gegnerischer Farbreizung und Partners einfacher Hebung der Oberfarbe */
const PWH: RuleTable = [
  {
    id: 'PWH01',
    task: 'WETT-FOLGE',
    hand: [(v) => v.fv >= 20],
    call: { level: 4, in: 'own' },
    promise: { strength: [{ in: 'FV', min: 20 }], length: [{ of: 'own', min: 5 }] },
    forcing: 'none',
  },
  {
    id: 'PWH02',
    task: 'WETT-FOLGE',
    situation: [
      (v) =>
        v.cheapestLevel(v.theirs) <= 3 &&
        !(v.theirs === 'spades' && v.own === 'hearts' && v.level === 3),
    ],
    hand: [(v) => v.fv >= 17],
    call: { cheapest: 'theirs' },
    promise: { strength: [{ in: 'FV', min: 17, max: 19 }], tags: ['cue-bid', 'artificial'] },
    forcing: 'one-round',
  },
  {
    id: 'PWH03',
    task: 'WETT-FOLGE',
    hand: [(v) => v.len(v.own) >= 6],
    call: { level: 3, in: 'own' },
    promise: { strength: [{ in: 'FV', max: 16 }], length: [{ of: 'own', min: 6 }] },
    forcing: 'none',
  },
  {
    id: 'PWH04',
    task: 'WETT-PASSE',
    call: 'pass',
    promise: { strength: [{ in: 'FV', max: 16 }] },
    forcing: 'none',
  },
];

/** Wiederbelebung durch den Eröffner nach gegnerischer Farbreizung und zweimal Passe */
const PWB: RuleTable = [
  {
    id: 'PWB01',
    task: 'WETT-WIEDERBELEBUNG',
    situation: [(v) => v.cheapestLevel('notrump') === 1],
    hand: [(v) => v.fl >= 18, (v) => v.fl <= 19, (v) => v.balanced, stopsAll],
    call: { level: 1, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 18, max: 19 }], balanced: true },
    forcing: 'none',
  },
  ...rebids.WB,
];

/** Antwortender nach einer Zweifärber-Gegenreizung */
const PK5: RuleTable = [
  {
    id: 'PK501',
    task: 'WETT-ZWEIF',
    situation: [(v) => v.lastBid?.bid.strain === 'notrump' && v.partner === 'hearts'],
    hand: [(v) => v.len('hearts') >= 3, (v) => v.fv >= 11],
    call: { level: 3, in: 'clubs' },
    promise: {
      strength: [{ in: 'FV', min: 11 }],
      length: [{ of: 'hearts', min: 3 }],
      tags: ['cue-bid', 'artificial'],
    },
    forcing: 'one-round',
  },
  {
    id: 'PK502',
    task: 'WETT-ZWEIF',
    situation: [(v) => v.lastBid?.bid.strain === 'notrump' && v.partner === 'spades'],
    hand: [(v) => v.len('spades') >= 3, (v) => v.fv >= 11],
    call: { level: 3, in: 'diamonds' },
    promise: {
      strength: [{ in: 'FV', min: 11 }],
      length: [{ of: 'spades', min: 3 }],
      tags: ['cue-bid', 'artificial'],
    },
    forcing: 'one-round',
  },
  {
    id: 'PK503',
    task: 'WETT-ZWEIF',
    situation: [(v) => isMajor(v.partner)],
    hand: [(v) => v.len(v.partner) >= 3, (v) => v.fv >= 13],
    call: { level: 4, in: 'partner' },
    promise: { strength: [{ in: 'FV', min: 13 }], length: [{ of: 'partner', min: 3 }] },
    forcing: 'none',
  },
  {
    id: 'PK504',
    task: 'WETT-ZWEIF',
    choose: freeFiveAtThree,
    situation: [
      (v, x) =>
        v.lastBid?.bid.strain === 'notrump' &&
        isMajor(x) &&
        x !== v.partner &&
        !v.theirSuits.has(x),
    ],
    hand: [(v) => v.fl >= 13],
    call: { level: 3, in: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 13 }], length: [{ of: 'chosen', min: 5 }] },
    forcing: 'game',
  },
  {
    id: 'PK505',
    task: 'WETT-ZWEIF',
    hand: [(v) => v.f >= 10],
    call: 'double',
    promise: { strength: [{ in: 'F', min: 10 }], tags: ['values'] },
    forcing: 'none',
  },
  {
    id: 'PK506',
    task: 'WETT-ZWEIF',
    situation: [(v) => v.cheapestLevel(v.partner) <= 3],
    hand: [fits, (v) => v.fv >= 6, (v) => v.fv <= 12],
    call: { cheapest: 'partner' },
    promise: {
      strength: [
        { in: 'FV', min: 6, max: 12 },
        { in: 'F', max: 9 },
      ],
      length: [{ of: 'partner', min: 3 }],
    },
    forcing: 'none',
  },
  {
    id: 'PK507',
    task: 'WETT-PASSE',
    call: 'pass',
    promise: { strength: [{ in: 'F', max: 9 }] },
    forcing: 'none',
  },
];

/** Antwortender nach 1 SA des Partners und künstlicher Gegenreizung */
const PK6: RuleTable = [
  {
    id: 'PK601',
    task: 'SA-EINGRIFF',
    choose: freeAtThree,
    situation: [(v, x) => !v.theirSuits.has(x)],
    hand: [(v) => v.fl >= 10],
    call: { level: 3, in: 'chosen' },
    promise: { strength: [{ in: 'FL', min: 10 }], length: [{ of: 'chosen', min: 5 }] },
    forcing: 'game',
  },
  {
    id: 'PK602',
    task: 'SA-EINGRIFF',
    hand: [(v) => v.f >= 8],
    call: 'double',
    promise: { strength: [{ in: 'F', min: 8 }], tags: ['values'] },
    forcing: 'none',
  },
  {
    id: 'PK603',
    task: 'SA-EINGRIFF',
    choose: freeAtTwo,
    situation: [(v, x) => !v.theirSuits.has(x)],
    hand: [(v) => v.fl >= 5],
    call: { level: 2, in: 'chosen' },
    promise: { strength: [{ in: 'F', max: 7 }], length: [{ of: 'chosen', min: 5 }] },
    forcing: 'none',
  },
  {
    id: 'PK604',
    task: 'SA-PASSE',
    call: 'pass',
    promise: { strength: [{ in: 'F', max: 7 }] },
    forcing: 'none',
  },
];

/** Antwortender nach 1 SA des Partners und natürlichem 2♥/2♠ des Gegners, mit Lebensohl */
const PKL: RuleTable = [
  {
    id: 'PKL01',
    task: 'SA-LEBENSOHL',
    hand: [(v) => v.fl >= 10, (v) => v.len(v.otherMajor) === 4, (v) => !v.stops(v.theirs)],
    call: { level: 3, in: 'theirs' },
    promise: {
      strength: [{ in: 'FL', min: 10 }],
      length: [{ of: 'otherMajor', min: 4, max: 4 }],
      tags: ['cue-bid', 'artificial'],
    },
    forcing: 'game',
  },
  {
    id: 'PKL02',
    task: 'SA-LEBENSOHL',
    hand: [(v) => v.fl >= 10, (v) => v.len(v.otherMajor) === 4],
    call: { level: 2, in: 'notrump' },
    promise: { tags: ['lebensohl', 'artificial'] },
    forcing: 'one-round',
  },
  ...rows(competition.PK4, 'PK401'),
  {
    id: 'PKL03',
    task: 'SA-LEBENSOHL',
    hand: [(v) => v.fl >= 10, (v) => v.fl <= 15, (v) => v.stops(v.theirs)],
    call: { level: 2, in: 'notrump' },
    promise: { tags: ['lebensohl', 'artificial'] },
    forcing: 'one-round',
  },
  {
    id: 'PKL04',
    task: 'SA-LEBENSOHL',
    hand: [(v) => v.fl >= 10, (v) => v.fl <= 15, (v) => v.len(v.otherMajor) <= 3],
    call: { level: 3, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 10, max: 15 }], length: [{ of: 'otherMajor', max: 3 }] },
    forcing: 'none',
  },
  ...rows(competition.PK4, 'PK402'),
  {
    id: 'PKL05',
    task: 'SA-LEBENSOHL',
    choose: lebensohlSuit,
    situation: [(v) => v.level === 2],
    hand: [(v) => v.fl >= 5, (v) => v.fl <= 8],
    call: { level: 2, in: 'notrump' },
    promise: { tags: ['lebensohl', 'artificial'] },
    forcing: 'one-round',
  },
  {
    id: 'PKL06',
    task: 'SA-LEBENSOHL',
    hand: [(v) => v.fl >= 6, (v) => v.len(v.theirs) <= 3, (v) => v.len(v.otherMajor) >= 4],
    call: 'double',
    promise: {
      strength: [{ in: 'FL', min: 6 }],
      length: [{ of: 'otherMajor', min: 4 }],
      tags: ['negative'],
    },
    forcing: 'one-round',
  },
  ...rows(competition.PK4, 'PK405'),
];

/** Nach 1 SA, Eingriff, 2 SA und 3♣ */
const PKR: RuleTable = [
  {
    id: 'PKR01',
    task: 'SA-LEBENSOHL',
    hand: [(v) => v.fl >= 10, (v) => v.len(v.otherMajor) === 4],
    call: { level: 3, in: 'theirs' },
    promise: {
      strength: [{ in: 'FL', min: 10 }],
      length: [{ of: 'otherMajor', min: 4, max: 4 }],
      tags: ['cue-bid', 'artificial'],
    },
    forcing: 'game',
  },
  {
    id: 'PKR02',
    task: 'SA-LEBENSOHL',
    hand: [(v) => v.fl >= 10],
    call: { level: 3, in: 'notrump' },
    promise: { strength: [{ in: 'FL', min: 10, max: 15 }], length: [{ of: 'otherMajor', max: 3 }] },
    forcing: 'none',
  },
  {
    id: 'PKR03',
    task: 'SA-LEBENSOHL',
    hand: [(v) => v.len('clubs') >= 6],
    call: 'pass',
    promise: { strength: [{ in: 'FL', max: 8 }], length: [{ of: 'clubs', min: 6 }] },
    forcing: 'none',
  },
  {
    id: 'PKR04',
    task: 'SA-LEBENSOHL',
    choose: lebensohlSuit,
    situation: [(v, x) => !v.theirSuits.has(x) && x !== 'clubs'],
    call: { level: 3, in: 'chosen' },
    promise: { strength: [{ in: 'FL', max: 8 }], length: [{ of: 'chosen', min: 6 }] },
    forcing: 'none',
  },
];

/** Antwortender nach starker Eröffnung 2♣/2♦ und Eingriff des Gegners */
const PK7: RuleTable = [
  {
    id: 'PK701',
    task: 'STARK-EINGRIFF',
    choose: fiveWithHonour,
    situation: [(v, x) => !v.theirSuits.has(x)],
    hand: [(v) => v.f >= strongOpening(v)],
    call: { cheapest: 'chosen' },
    promise: { strength: [{ in: 'F', min: strongOpening }], length: [{ of: 'chosen', min: 5 }] },
    forcing: 'game',
  },
  {
    id: 'PK702',
    task: 'STARK-EINGRIFF',
    hand: [(v) => v.f >= strongOpening(v), (v) => !!v.theirs, stopsAll],
    call: { level: 2, in: 'notrump' },
    promise: { strength: [{ in: 'F', min: strongOpening }] },
    forcing: 'game',
  },
  {
    id: 'PK703',
    task: 'STARK-EINGRIFF',
    hand: [(v) => v.f >= strongOpening(v)],
    call: 'double',
    promise: { strength: [{ in: 'F', min: strongOpening }], tags: ['values'] },
    forcing: 'one-round',
  },
  {
    id: 'PK704',
    task: 'STARK-EINGRIFF',
    hand: [(v) => v.f >= strongOpening(v)],
    call: 'redouble',
    promise: { strength: [{ in: 'F', min: strongOpening }], tags: ['values'] },
    forcing: 'one-round',
  },
  { id: 'PK705', task: 'STARK-EINGRIFF', call: 'pass', promise: {}, forcing: 'none' },
];

/** Antwort auf Weak Two nach Eingriff des Gegners */
const PK8: RuleTable = [
  {
    id: 'PK801',
    task: 'WEAK2-EINGRIFF',
    situation: [(v) => v.lastBid?.seat !== v.partnerSeat && !!v.theirs],
    hand: [(v) => v.f >= 14, (v) => v.len(v.theirs) >= 4],
    call: 'double',
    promise: {
      strength: [{ in: 'F', min: 14 }],
      length: [{ of: 'theirs', min: 4 }],
      tags: ['penalty'],
    },
    forcing: 'none',
  },
  ...responses.AWT.filter(({ id }) => id !== 'AWT6'),
];

export const competitionPlus = {
  PWA,
  PWS,
  PWN,
  PWH,
  PWB,
  PK5,
  PK6,
  PKL,
  PKR,
  PK7,
  PK8,
};
