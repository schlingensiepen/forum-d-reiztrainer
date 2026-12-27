const NBSP = '\u00a0';
const count = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;

/** German texts that code fills into the templates. Fixed labels live in index.html. */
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
  assessment: (points: number, withLength: number, lengths: string) =>
    `${points}${NBSP}F · ${withLength}${NBSP}FL · ${lengths}`,
  suitValue: (points: number, length: number, extra: number) =>
    [
      `${points}${NBSP}F`,
      count(length, 'Karte', 'Karten'),
      ...(extra > 0 ? [count(extra, 'Längenpunkt', 'Längenpunkte')] : []),
    ].join(', '),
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
