import type { HandType } from '../core/rules/hand-facts';

const NBSP = '\u00a0';
const count = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;

/** German texts that code fills into the templates. Fixed labels live in index.html. */
const UNBALANCED =
  'Das Blatt ist also ungleichmäßig. Lange Farben eignen sich als Trumpf, und in kurzen kann man früh stechen.';

const typeMeanings: Readonly<Record<HandType, string>> = {
  balanced:
    'Dieses Blatt ist gleichmäßig: Keine Farbe ist sehr kurz oder sehr lang. Solche Blätter spielt man oft ohne Trumpf, also in Sans-Atout.',
  oneSuited: `So ein Blatt heißt Einfärber: Nur eine Farbe hat mindestens vier Karten. ${UNBALANCED}`,
  twoSuited: `So ein Blatt heißt Zweifärber: Zwei Farben haben mindestens vier Karten. ${UNBALANCED}`,
  threeSuited: `So ein Blatt heißt Dreifärber: Drei Farben haben mindestens vier Karten. ${UNBALANCED}`,
};

/** Balanced hands that are easily taken for another kind. */
const lookalikes: Readonly<Record<string, string>> = {
  '5-3-3-2':
    ' Ein Einfärber ist es trotz der Fünferfarbe nicht, weil daneben keine Farbe kürzer als zwei Karten ist. Dafür bräuchte es hier eine sechste Karte.',
  '4-4-3-2':
    ' Ein Zweifärber ist es trotz der zwei Viererfarben nicht, weil keine Farbe länger als vier und keine kürzer als zwei Karten ist.',
};

export const texts = {
  round: (n: number) => `Runde ${n}`,
  ruleSetLater: (name: string) => `${name} gilt ab der nächsten Runde.`,
  ruleSets: { D: 'D', 'D+': 'D plus' },
  verdicts: { right: 'Richtig', wrong: 'Nicht ganz', shown: 'Die Lösung' },
  marks: { right: 'Richtig', wrong: 'Falsch', missed: 'Verpasst' },
  certain: 'trifft zu',
  uncertain: 'nicht sicher',
  continue: 'Weiter',
  continueWith: (call: string) => `Weiter mit ${call}`,
  yourCall: (call: string) => `Dein Gebot: ${call}`,
  yourCallWas: (call: string) => `Dein Gebot war ${call}.`,
  rightCall: (call: string) => `Richtig: ${call}`,
  question: (seat: string, call: string) => `Was zeigt ${seat} mit ${call}?`,
  assessment: (points: number, withLength: number, lengths: string, type: string) =>
    `${points}${NBSP}F · ${withLength}${NBSP}FL · ${lengths} · ${type}`,
  needsCards: 'Die vier Farben müssen zusammen 13 Karten ergeben.',
  needsType: 'Wähle noch aus, wie diese Verteilung heißt.',
  suitValue: (points: number, length: number, extra: number) =>
    [
      `${points}${NBSP}F`,
      count(length, 'Karte', 'Karten'),
      ...(extra > 0 ? [count(extra, 'Längenpunkt', 'Längenpunkte')] : []),
    ].join(', '),
  pointsText: (points: number, extra: number) =>
    extra > 0
      ? `Figurenpunkte: Ass 4, König 3, Dame 2, Bube 1, hier zusammen ${points}. Dazu ${count(extra, 'kommt 1 Längenpunkt', `kommen ${extra} Längenpunkte`).replace(/^\d+ /, '')}: Jede Karte ab der fünften in einer Farbe zählt einen, wenn die Farbe mindestens 3${NBSP}F hat.`
      : `Figurenpunkte: Ass 4, König 3, Dame 2, Bube 1, hier zusammen ${points}. Längenpunkte gibt es für jede Karte ab der fünften in einer Farbe mit mindestens 3${NBSP}F. Hier kommt keiner dazu.`,
  shapeTitle: (shape: string, name: string) => `Verteilung ${shape}: ${name}`,
  shapeText: (counts: string, shape: string, type: HandType) =>
    `Die vier Zahlen sagen, wie viele Karten du in jeder Farbe hast, die längste Farbe zuerst: ${counts}. Zusammen sind es immer 13. ${typeMeanings[type]}${lookalikes[shape] ?? ''}`,
  termsTitle: (names: string) => `Was bedeutet das? ${names}`,
  nextDealer: (seat: string) => `Nächster Geber: ${seat}`,
  roundId: (id: string) => `Kennung: ${id}`,
  you: 'Süd (du)',
  yourTurn: 'Du bist dran.',
  announcement: (seat: string, call: string) => `${seat}: ${call}`,
  invalidId: 'Die Kennung hat die Form D-N-12345.',
  notStored: 'Einstellungen und Lernstand können hier nicht gespeichert werden.',
} as const;

/** Names for groups of exercises by the first part of their task id. */
export const taskGroups: Readonly<Record<string, string>> = {
  BEWERTUNG: 'Blatt bewerten',
  QUIZ: 'Ansagen deuten',
  ERO: 'Eröffnen',
  ANT: 'Antworten',
  WG: 'Zweites Gebot des Eröffners',
  AW2: 'Zweites Gebot des Antwortenden',
  SA: 'Nach Sans-Atout-Eröffnung',
  STARK: 'Nach starker Eröffnung',
  WEAK2: 'Nach Weak Two',
  GAMBLING: 'Nach 3-SA-Eröffnung',
  SCHLEMM: 'Schlemm',
  GEG: 'Gegenreizung',
  GEGANT: 'Antwort auf Gegenreizung',
  KONTRA: 'Antwort auf Kontra',
  WETT: 'Nach Einmischung der Gegner',
  ALLG: 'Spätere Reizrunden',
};

/** Group a kind of exercise belongs to. */
export const taskGroup = (task: string): string => /^[^-:]+/.exec(task)?.[0] ?? task;
