import type { AuctionResult, Call, Strain } from '../core/auction';
import { SUITS, type Card, type Suit } from '../core/cards';
import type { Evidence, FallbackFacts, Objection } from '../core/explain';
import type { FitParts } from '../core/evaluation';
import type { QuizItem, Statement } from '../core/quiz';
import type { ExplainedCall } from '../core/rules/bidding';
import { SMALL_SLAM_POINTS } from '../core/rules/fallback';
import { handType, type HandFacts, type HandType } from '../core/rules/hand-facts';
import { limits, NO_LIMIT, type Measure, type Range, type Tag } from '../core/rules/meaning';
import { seatAfter, type Seat } from '../core/seats';
import { ruleReasons } from './reasons.de';

/** Joins a number and its unit so that no line break separates them. */
const NBSP = '\u00a0';

export const suitSymbols: Readonly<Record<Suit, string>> = {
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
};
export const suitNames: Readonly<Record<Suit, string>> = {
  spades: 'Pik',
  hearts: 'Cœur',
  diamonds: 'Karo',
  clubs: 'Treff',
};
const suitPlurals: Readonly<Record<Suit, string>> = {
  spades: 'Piks',
  hearts: 'Cœurs',
  diamonds: 'Karos',
  clubs: 'Treffs',
};
export const seatNames: Readonly<Record<Seat, string>> = {
  north: 'Nord',
  east: 'Ost',
  south: 'Süd',
  west: 'West',
};
const suitSingulars: Readonly<Record<Suit, string>> = {
  spades: 'Pik',
  hearts: 'Cœur',
  diamonds: 'Karo',
  clubs: 'Treff',
};
/** Number of cards in a suit, e.g. "5 Piks", "1 Karo" or "kein Treff". */
export const suitCount = (count: number, suit: Suit): string => {
  if (count === 0) return `kein ${suitSingulars[suit]}`;
  return `${count}${NBSP}${count === 1 ? suitSingulars[suit] : suitPlurals[suit]}`;
};
const RANK_NAMES: Readonly<Record<number, string>> = {
  14: 'Ass',
  13: 'König',
  12: 'Dame',
  11: 'Bube',
};
const RANK_SIGNS: Readonly<Record<number, string>> = { 14: 'A', 13: 'K', 12: 'D', 11: 'B' };

export const rankSign = ({ rank }: Card): string => RANK_SIGNS[rank] ?? String(rank);
export const cardName = ({ suit, rank }: Card): string =>
  `${suitNames[suit]} ${RANK_NAMES[rank] ?? rank}`;
export const strainText = (strain: Strain): string =>
  strain === 'notrump' ? 'SA' : suitSymbols[strain];
export const strainName = (strain: Strain): string =>
  strain === 'notrump' ? 'Sans-Atout' : suitNames[strain];

/** A call as written on the table, e.g. "1♥", "3 SA" or "Passe". */
export function callText(call: Call): string {
  switch (call.type) {
    case 'pass':
      return 'Passe';
    case 'double':
      return 'Kontra';
    case 'redouble':
      return 'Rekontra';
    case 'bid':
      return call.strain === 'notrump'
        ? `${call.level}${NBSP}SA`
        : `${call.level}${suitSymbols[call.strain]}`;
  }
}

/** A call as it is spoken. */
export const callName = (call: Call): string =>
  call.type === 'bid' ? `${call.level} ${strainName(call.strain)}` : callText(call);

/** Suit lengths in descending order, e.g. "5-3-3-2". */
export const shapeText = (hand: HandFacts): string => hand.shape.join('-');

/** The usual names for the kinds of distribution. */
export const handTypeNames: Readonly<Record<HandType, string>> = {
  balanced: 'gleichmäßig',
  oneSuited: 'Einfärber',
  twoSuited: 'Zweifärber',
  threeSuited: 'Dreifärber',
};

/** The usual name for the distribution of a hand. */
export const shapeName = (hand: Pick<HandFacts, 'balanced' | 'shape'>): string =>
  handTypeNames[handType(hand)];

/** Points and shape of a hand. */
export const handText = (hand: HandFacts): string =>
  `${hand.highCardPoints}${NBSP}F · ${hand.lengthPoints}${NBSP}FL · Verteilung${NBSP}${shapeText(hand)} (${shapeName(hand)})`;

function rangeText([least, most]: Range, measure: Measure): string {
  const unit = `${NBSP}${measure}`;
  if (most >= NO_LIMIT) return `mindestens ${least}${unit}`;
  if (least <= 0) return `höchstens ${most}${unit}`;
  return least === most ? `genau ${least}${unit}` : `${least} bis ${most}${unit}`;
}

/** Who has to answer a call: "du" for the player, the name of the seat for everybody else. */
const isYou = (seat: Seat): boolean => seat === 'south';
const partnerOf = (seat: Seat): Seat => seatAfter(seat, 2);

/** A quiz statement about a call of `seat` as the player reads it. */
export function statementText(statement: Statement, seat: Seat): string {
  switch (statement.type) {
    case 'min-points':
      return `Hat mindestens ${statement.value}${NBSP}${statement.measure}`;
    case 'max-points':
      return `Hat höchstens ${statement.value}${NBSP}${statement.measure}`;
    case 'min-length':
      return `Hat mindestens ${statement.value} ${suitPlurals[statement.suit]}`;
    case 'max-length':
      return `Hat höchstens ${suitCount(statement.value, statement.suit)}`;
    case 'balanced':
      return 'Hat ein gleichmäßiges Blatt';
    case 'forcing':
      return isYou(partnerOf(seat))
        ? 'Ist forcierend: Du musst darauf noch einmal bieten'
        : `Ist forcierend: ${seatNames[partnerOf(seat)]} muss darauf noch einmal bieten`;
    case 'nothing-about':
      return `Sagt nichts über die Länge in ${suitNames[statement.suit]}`;
    case 'stopper':
      return `Hat einen Stopper in ${suitNames[statement.suit]}`;
  }
}

type Shown = Pick<ExplainedCall, 'call' | 'meaning' | 'forcing'> & { readonly seat: Seat };

/** What a call demands of the partner. */
function forcingText({ call, forcing, meaning, seat }: Shown): string {
  const name = callText(call);
  const caller = seatNames[seat];
  const partner = partnerOf(seat);
  const must = isYou(partner) ? 'musst du' : `muss ${seatNames[partner]}`;
  const whom = isYou(partner) ? 'dich' : seatNames[partner];
  const duty = `Passt der Gegner dazwischen, ${must} noch einmal bieten, auch mit einem schwachen Blatt.`;
  const { tags } = meaning;
  const why = tags.has('artificial')
    ? `Weil ${name} künstlich ist, bliebe sonst ein Kontrakt stehen, den niemand spielen will.`
    : call.type === 'double'
      ? 'Sonst würden die Gegner ihren kontrierten Kontrakt spielen, obwohl das Kontra nicht als Strafe gemeint ist.'
      : `${caller} kann nämlich stärker sein, als ${name} verrät, und das Vollspiel wäre sonst verpasst.`;
  switch (forcing) {
    case 'one-round':
      return `${name} ist forcierend. ${duty} ${why}`;
    case 'self-forcing':
      return `${name} ist forcierend. ${duty} ${caller} verspricht außerdem, danach selbst noch einmal zu bieten.`;
    case 'game':
      return `${name} ist partieforcierend. ${caller} und ${isYou(partner) ? 'du bieten' : `${seatNames[partner]} bieten`} weiter, bis das Vollspiel erreicht ist. Vorher darf keiner von beiden passen.`;
    case 'invitational':
      return `${name} ist nur eine Einladung, keine Pflicht. Mit einem guten Blatt führt der Weg ${tags.has('quantitative') ? 'in den Schlemm' : 'ins Vollspiel'}, mit einem schwachen ist Passe richtig.`;
    case 'none':
      if (tags.has('pass-or-correct')) return 'Passen ist hier ausdrücklich möglich.';
      if (tags.has('artificial')) {
        return `${name} verpflichtet ${whom} nicht zu einem Gebot. Weil die Ansage künstlich ist, wäre Passe trotzdem selten sinnvoll.`;
      }
      return `${name} verpflichtet ${whom} zu nichts. Ein weiteres Gebot lohnt sich nur mit einem passenden Blatt.`;
  }
}

/** Conventions of the rule set "D plus". */
const PLUS_CONVENTIONS: readonly (readonly [Tag, string])[] = [
  [
    'two-suiter',
    'Die Ansage ist künstlich und zeigt zwei Farben auf einmal. Der Partner soll die bessere davon wählen.',
  ],
  [
    'both-majors',
    'Die Ansage ist künstlich und zeigt beide Oberfarben. Der Partner soll die bessere davon wählen.',
  ],
  ['longer-major', 'Das Gebot ist künstlich und fragt nach der längeren Oberfarbe.'],
  [
    'major-suiter',
    'Das Gebot ist künstlich und zeigt eine lange Oberfarbe. Welche es ist, erfährt der Partner erst später.',
  ],
  [
    'minor-suiter',
    'Das Kontra ist künstlich und zeigt eine lange Unterfarbe. Welche es ist, erfährt der Partner erst später.',
  ],
  [
    'ask-suiter',
    'Das Gebot ist künstlich und fragt, welche Oberfarbe gemeint ist und wie stark das Blatt ist.',
  ],
  [
    'correct-major',
    'Der Partner passt, wenn das seine lange Oberfarbe ist. Sonst bietet er die andere.',
  ],
  [
    'correct-minor',
    'Der Partner passt, wenn Treff seine lange Unterfarbe ist. Sonst bietet er Karo.',
  ],
  [
    'lebensohl',
    'Das Gebot ist künstlich und heißt Lebensohl: Der Partner soll 3♣ bieten. Was gemeint ist, zeigt erst das nächste Gebot.',
  ],
  [
    'support',
    'Das ist ein Supportkontra oder Supportrekontra: Es zeigt genau drei Karten in der Oberfarbe des Partners.',
  ],
  [
    'game-try',
    'Dieses Kontra will nicht bestrafen. Es lädt zum Vollspiel in der Farbe des Partners ein.',
  ],
  [
    'snapdragon',
    'Dieses Kontra will nicht bestrafen. Es zeigt die letzte ungereizte Farbe und zwei Karten in der Farbe des Partners.',
  ],
  ['values', 'Die Ansage zeigt Punkte und keine bestimmte Farbe.'],
  ['lead', 'Das Kontra zeigt eine gute Farbe und bittet den Partner, sie auszuspielen.'],
];

/** What a conventional call is good for; undefined if the call is natural. */
function conventionText({ call, meaning }: Shown): string | undefined {
  const { tags, transferTo } = meaning;
  if (transferTo) {
    const suit = suitNames[transferTo];
    return `Die Ansage ist ein Transfer: Gemeint ist ${suit}, und der Partner soll ${suit} bieten.`;
  }
  if (tags.has('relay')) {
    return 'Das ist nur ein Zwischenschritt. Er gibt dem Partner Gelegenheit, sein starkes Blatt zu beschreiben.';
  }
  if (tags.has('ask-majors')) return 'Die Ansage ist künstlich und fragt nach Vierer-Oberfarben.';
  if (tags.has('ask-key-cards')) {
    return 'Das Gebot ist künstlich und fragt nach Schlüsselkarten, weil ein Schlemm möglich ist.';
  }
  if (tags.has('new-minor') || tags.has('fourth-suit')) {
    return 'Das Gebot ist künstlich und bittet den Partner, sein Blatt weiter zu beschreiben.';
  }
  if (tags.has('ask-strength')) {
    return 'Das Gebot ist künstlich und fragt den Partner, ob er Minimum oder Maximum hat.';
  }
  if (tags.has('pick-major')) return 'Der Partner soll zwischen Cœur und Pik wählen.';
  if (tags.has('pass-or-correct')) {
    return 'Der Partner passt, wenn das seine lange Farbe ist. Sonst bietet er die andere Unterfarbe.';
  }
  if (tags.has('quantitative')) return 'Mit Maximum soll der Partner den Schlemm bieten.';
  const plus = PLUS_CONVENTIONS.find(([tag]) => tags.has(tag));
  if (plus) return plus[1];
  if (tags.has('takeout')) {
    return 'Das ist ein Informationskontra: Der Partner soll eine der übrigen Farben nennen.';
  }
  if (tags.has('negative')) {
    return 'Dieses Kontra will nicht bestrafen. Es zeigt Länge in der Oberfarbe, die noch niemand gereizt hat.';
  }
  if (tags.has('penalty')) {
    return 'Das ist ein Strafkontra: Die Gegner werden ihren Kontrakt vermutlich nicht erfüllen.';
  }
  if (tags.has('cue-bid')) {
    return 'Das Gebot in der Farbe der Gegner ist künstlich. Es zeigt Stärke und hält die Reizung offen.';
  }
  if (tags.has('stopper') || tags.has('shows-stopper')) {
    return 'Das Gebot zeigt einen Stopper auf dem Weg zu 3 SA. Länge verspricht es nicht.';
  }
  if (!tags.has('artificial')) return undefined;
  return call.type === 'bid' && call.strain !== 'notrump'
    ? `Das Gebot ist künstlich. Es hat eine vereinbarte Bedeutung und sagt nichts über ${suitNames[call.strain]}.`
    : 'Die Ansage ist künstlich, sie hat eine vereinbarte Bedeutung.';
}

/** Sums up everything a call tells the whole table. */
export function meaningText(shown: Shown, withForcing: boolean): string {
  const { call, meaning } = shown;
  const suits = [...SUITS].reverse();
  const facts = [
    ...(['F', 'FL', 'FV'] as const).flatMap((measure) => {
      const range = meaning.points[measure];
      return range && (range[0] > 0 || range[1] < NO_LIMIT) ? [rangeText(range, measure)] : [];
    }),
    ...suits.flatMap((suit) =>
      meaning.minLength[suit] >= 3
        ? [`mindestens ${suitCount(meaning.minLength[suit], suit)}`]
        : meaning.maxLength[suit] <= 3 && !meaning.balanced
          ? [`höchstens ${suitCount(meaning.maxLength[suit], suit)}`]
          : [],
    ),
    ...(meaning.balanced ? ['ein gleichmäßiges Blatt'] : []),
  ];
  return [
    facts.length > 0 ? `${callText(call)} zeigt: ${facts.join(', ')}.` : '',
    conventionText(shown) ?? '',
    withForcing && call.type !== 'pass' ? forcingText(shown) : '',
  ]
    .filter(Boolean)
    .join(' ');
}

/** Why a quiz statement is certain or not. */
export function statementReason({ statement, certain }: QuizItem, shown: Shown): string {
  const { call, meaning, seat } = shown;
  const name = callText(call);
  const caller = seatNames[seat];
  switch (statement.type) {
    case 'min-points':
    case 'max-points': {
      const { measure, value, type } = statement;
      const range = limits(meaning, measure);
      const unit = `${NBSP}${measure}`;
      if (type === 'max-points' && !certain && range[1] >= NO_LIMIT) {
        return `${name} hat nur eine Untergrenze. ${caller} kann auch deutlich mehr als ${value}${unit} haben.`;
      }
      const shows = `${name} zeigt ${rangeText(range, measure)}.`;
      if (type === 'min-points') {
        return certain
          ? `${shows} Mit weniger hätte ${caller} etwas anderes angesagt.`
          : `${shows} ${value}${unit} oder mehr sind also möglich, aber nicht versprochen.`;
      }
      return certain
        ? `${shows} Mit mehr hätte ${caller} etwas anderes angesagt.`
        : `${shows} Es können also auch mehr als ${value}${unit} sein.`;
    }
    case 'min-length': {
      const { suit, value } = statement;
      const least = meaning.minLength[suit];
      if (certain) {
        return `${name} verspricht mindestens ${Math.max(least, value)} Karten in ${suitNames[suit]}. Mit weniger hätte ${caller} etwas anderes angesagt.`;
      }
      if (least >= 3) {
        return `Sicher sind nur ${least} Karten in ${suitNames[suit]}. Eine weitere kann da sein, aber ${name} verrät das nicht.`;
      }
      const most = meaning.maxLength[suit];
      if (most < 13) {
        return `Sicher ist nur eine Obergrenze: höchstens ${most} Karten in ${suitNames[suit]}. Es können auch viel weniger sein.`;
      }
      return `${name} verspricht in ${suitNames[suit]} keine bestimmte Länge. Wie viele Karten ${caller} dort hat, bleibt offen.`;
    }
    case 'max-length':
      return `Mit mehr Karten in ${suitNames[statement.suit]} hätte ${caller} ein anderes Gebot gewählt, das diese Länge zeigt.`;
    case 'balanced':
      return certain
        ? `${name} verspricht, dass keine Farbe sehr kurz oder sehr lang ist. ${caller} hat in jeder Farbe mindestens zwei Karten.`
        : `${name} sagt nichts darüber. ${caller} kann auch eine Farbe haben, in der nur eine oder gar keine Karte liegt.`;
    case 'forcing':
      return forcingText(shown);
    case 'nothing-about': {
      const suit = suitNames[statement.suit];
      if (meaning.tags.has('stopper') || meaning.tags.has('shows-stopper')) {
        return `${name} zeigt hier einen Stopper in ${suit}. Damit ist etwas über die Farbe bekannt.`;
      }
      return certain
        ? `${name} ist künstlich, hat also eine vereinbarte Bedeutung. In ${suit} kann ${caller} viele oder wenige Karten haben.`
        : `${name} ist echt gemeint und zeigt mindestens ${meaning.minLength[statement.suit]} Karten in ${suit}.`;
    }
    case 'stopper':
      return `${name} heißt hier: ${suitNames[statement.suit]} ist gestoppt. Für 3 SA müssen alle Farben sicher sein. Eine lange Farbe verspricht das Gebot nicht.`;
  }
}

/** Where points in support of a trump suit come from. */
function fitPartsText({ highCardPoints, shortSuits, longSuits, ...trumps }: FitParts): string {
  if (shortSuits.length + longSuits.length + trumps.trumpPoints === 0) return 'nur Figurenpunkte';
  const short = ['', 'das Double', 'das Single', 'die Chicane'];
  return [
    `${highCardPoints}${NBSP}F`,
    ...shortSuits.map(({ suit, points }) => `${points} für ${short[points]} in ${suitNames[suit]}`),
    ...longSuits.map(({ suit, points }) => `${points} für die Länge in ${suitNames[suit]}`),
    ...(trumps.trumpPoints > 0
      ? [`${trumps.trumpPoints} für ${trumps.commonLength} gemeinsame Trümpfe`]
      : []),
  ].join(', ');
}

/** What the player holds of the things the rule asks for. */
export function evidenceText(evidence: Evidence, hand: HandFacts, seat: Seat): string {
  const points = evidence.points.map(({ measure, value, parts }) => {
    const total = `${value}${NBSP}${measure}`;
    if (parts) return `${total} (${fitPartsText(parts)})`;
    const extra = value - hand.highCardPoints;
    if (measure !== 'FL' || extra === 0) return total;
    return `${total} (${hand.highCardPoints}${NBSP}F und ${extra} ${extra === 1 ? 'Längenpunkt' : 'Längenpunkte'})`;
  });
  const facts = [
    ...points,
    ...evidence.suits.map((suit) => suitCount(hand.lengths[suit], suit)),
    ...(evidence.shape ? [`Verteilung ${shapeText(hand)}`] : []),
  ];
  return `${isYou(seat) ? 'Dein Blatt' : `Blatt von ${seatNames[seat]}`}: ${facts.join(', ')}.`;
}

/** The reason of a table rule; `suit` is the suit the rule has chosen. */
export function ruleReason(ruleId: string, suit: Suit | undefined): string {
  const reason = ruleReasons[ruleId];
  if (!reason) throw new Error(`No reason for rule ${ruleId}`);
  return reason.replaceAll('{x}', suit ? suitNames[suit] : 'der Farbe');
}

/** Why the trainer's own rule leads to a call. */
export function fallbackReason(
  ruleId: string,
  call: Call,
  seat: Seat,
  facts: FallbackFacts,
): string {
  const partner = seatNames[facts.partnerSeat];
  const has = isYou(seat) ? 'du hast' : `${seatNames[seat]} hat`;
  const { own, measure, partnerMin, needed } = facts;
  const count = (points: number, unit: string) =>
    partnerMin === 0
      ? `${isYou(seat) ? 'Du hast' : `${seatNames[seat]} hat`} ${points}${NBSP}${unit}, und ${partner} hat noch keine Punkte gezeigt.`
      : `Zusammen sind mindestens ${points + partnerMin} Punkte sicher: ${points}${NBSP}${unit} bei ${isYou(seat) ? 'dir' : seatNames[seat]} und ${partnerMin} bei ${partner}.`;
  const together = count(own, measure);
  let fit = '';
  if (call.type === 'bid' && call.strain !== 'notrump') {
    const cards = suitPlurals[call.strain];
    fit =
      facts.partnerLength >= 2
        ? `${partner} hat mindestens ${facts.partnerLength} ${cards}, ${has} ${facts.ownLength}: Der Fit ist sicher. `
        : `${facts.ownLength} ${cards} genügen als Trumpffarbe. `;
  }
  switch (ruleId) {
    case 'ALLG-VS':
      if (facts.certain) return `${fit}${together} Für das Vollspiel genügen ${needed}.`;
      return facts.invited
        ? `${fit}${partner} hat zum Vollspiel eingeladen. ${together} Nötig sind ${needed}. Rechnet man bei ${partner} mit einer mittleren Stärke, reicht es.`
        : `${fit}Eine frühere Ansage verlangt, dass die Reizung bis zum Vollspiel geht. Dieses Vollspiel passt am besten.`;
    case 'ALLG-EINL':
      return `${together} Für das Vollspiel sind ${needed} nötig. Das reicht nur, wenn ${partner} mehr hat als bisher gezeigt. Danach fragt die Einladung.`;
    case 'ALLG-ZIEL': {
      const sum = facts.lengthPoints + partnerMin;
      const reached = 'Das Vollspiel ist erreicht, und damit die hohe Prämie.';
      return sum < SMALL_SLAM_POINTS
        ? `${reached} Für einen Schlemm wären etwa ${SMALL_SLAM_POINTS} Punkte nötig, sicher sind zusammen nur ${sum}.`
        : `${reached} Für einen Schlemm fehlt eine sichere Grundlage.`;
    }
    case 'ALLG-KORR':
      return `${fit}Mit Trumpf kann man kurze Farben stechen. Deshalb ist das Vollspiel in der Oberfarbe hier besser als 3 SA.`;
    case 'ALLG-AUSB':
      return 'Für das Vollspiel fehlen zusammen Punkte. Es geht nur noch darum, die bessere Trumpffarbe zu wählen, und hier liegen mehr gemeinsame Karten.';
    case 'ALLG-ZWANG':
      return `Eine frühere Ansage verlangt noch ein Gebot, Passen ist also nicht erlaubt. ${callText(call)} ist das billigste Gebot, das zum Blatt passt.`;
    case 'ALLG-RKF':
      return `Die Trumpffarbe steht fest. ${count(facts.lengthPoints, 'FL')} Für einen Schlemm genügen etwa ${SMALL_SLAM_POINTS}. 4 SA fragt vorher nach den Schlüsselkarten, denn wenn zwei fehlen, können die Gegner den Schlemm sofort schlagen.`;
    case 'ALLG-RK6':
      return call.type === 'bid' && call.level === 7
        ? 'Nach der Antwort des Partners sind alle fünf Schlüsselkarten da, und die Punkte reichen für alle dreizehn Stiche.'
        : 'Nach der Antwort des Partners fehlt höchstens eine der fünf Schlüsselkarten. Im Kleinschlemm darf man einen Stich abgeben, also ist er zu gewinnen.';
    case 'ALLG-RK5':
      if (call.type === 'bid' && call.level >= 6) {
        return 'Nach der Antwort des Partners fehlen mindestens zwei der fünf Schlüsselkarten. Eigentlich wäre jetzt Schluss, aber die Trumpffarbe ist nur noch auf der Sechserstufe zu bieten.';
      }
      return 'Nach der Antwort des Partners fehlen mindestens zwei der fünf Schlüsselkarten. Damit machen die Gegner vermutlich zwei Stiche, und der Schlemm fiele. Deshalb ist in der Trumpffarbe Schluss.';
    case 'ALLG-SCHLEMM':
      return `Ein Fit in Oberfarbe ist nicht da. ${count(facts.lengthPoints, 'FL')} Für einen Schlemm in Sans-Atout genügen etwa ${SMALL_SLAM_POINTS}.`;
    case 'ALLG-P0':
      return 'Weder der Partner noch dieser Spieler hat bisher etwas gezeigt. Für einen Einstieg an dieser Stelle hat der Trainer keine Regel, deshalb passt er hier immer.';
    default:
      return own + partnerMin < needed
        ? `${together} Für das Vollspiel wären ${needed} nötig. Ein höheres Gebot ${facts.ourContract ? 'brächte nichts ein' : 'wäre zu riskant'}, deshalb Passe.`
        : 'Hier gibt es kein Gebot, das den Kontrakt sicher verbessert. Deshalb Passe.';
  }
}

/** Added to every decision that Forum D does not cover. */
export const ownRuleNote =
  'Forum D sagt zu dieser Lage nichts. Das ist eine eigene Festlegung des Trainers.';

const onlyRange = (range: Range, measure: Measure): string =>
  rangeText(range, measure).replace(/^(?=\d)/, 'nur ');

/** Why the call the player chose is wrong, addressed to the player. */
export function wrongCallText(
  call: Call,
  objection: Objection,
  right: Call,
  hand: HandFacts,
): string {
  const name = callText(call);
  switch (objection.type) {
    case 'too-strong': {
      const { range, measure, value } = objection;
      return `${name} zeigt ${onlyRange(range, measure)}. Dein Blatt hat ${value}${NBSP}${measure} und ist dafür zu stark. Dein Partner würde dich für schwächer halten und könnte zu früh aufhören.`;
    }
    case 'too-weak': {
      const { range, measure, value } = objection;
      return `${name} zeigt ${rangeText(range, measure)}. Dein Blatt hat nur ${value}${NBSP}${measure}. Dein Partner würde mit mehr rechnen und könnte zu hoch bieten.`;
    }
    case 'too-short': {
      const { length, suit, value } = objection;
      return `${name} verspricht mindestens ${suitCount(length, suit)}. Du hast ${value === 0 ? 'dort keine Karte' : `nur ${value}`}. Dein Partner würde sich auf Karten verlassen, die du nicht hast.`;
    }
    case 'too-long': {
      const { length, suit, value } = objection;
      return `${name} zeigt höchstens ${suitCount(length, suit)}. Du hast ${value}. Dein Partner würde nicht erfahren, wie lang diese Farbe bei dir ist.`;
    }
    case 'unbalanced':
      return `${name} zeigt ein gleichmäßiges Blatt. Deins hat die Verteilung ${shapeText(hand)} und ist ungleichmäßig. Dein Partner würde in jeder Farbe mit mindestens zwei Karten rechnen.`;
    case 'precedence':
      return `${name} würde auch zu deinem Blatt passen. Kommen mehrere Ansagen infrage, legt das Regelwerk fest, welche vorgeht. Hier ist das ${callText(right)}.`;
    case 'other-rule':
      return `${name} passt nicht zu deinem Blatt. Diese Ansage ist für ein anderes Blatt da: ${ruleReason(objection.ruleId, objection.suit)}`;
    default:
      return `Für ${name} gibt es in dieser Lage keine Regel. Dein Partner wüsste nicht, was du ihm damit sagen willst.`;
  }
}

/** Why the nearest other call was not made. */
export function alternativeText(
  call: Call,
  objection: Objection,
  right: Call,
  seat: Seat,
  hand: HandFacts,
): string {
  const has = isYou(seat) ? 'du hast aber' : `${seatNames[seat]} hat aber`;
  const reason = ((): string => {
    switch (objection.type) {
      case 'too-strong':
        return `Das zeigt ${onlyRange(objection.range, objection.measure)}, ${has} ${objection.value}.`;
      case 'too-weak':
        return `Das zeigt ${rangeText(objection.range, objection.measure)}, ${has} nur ${objection.value}.`;
      case 'too-short':
        return `Das verspricht mindestens ${suitCount(objection.length, objection.suit)}, ${has} ${objection.value === 0 ? 'dort keine Karte' : `nur ${objection.value}`}.`;
      case 'too-long':
        return `Das zeigt höchstens ${suitCount(objection.length, objection.suit)}, ${has} ${objection.value}.`;
      case 'unbalanced':
        return `Das zeigt ein gleichmäßiges Blatt, ${has} die Verteilung ${shapeText(hand)}.`;
      case 'misses-game':
        return 'Dann bliebe das Vollspiel liegen, für das es zusammen reicht.';
      case 'uncertain-game':
        return 'Dafür reichen die Punkte noch nicht sicher.';
      default:
        return `Das würde auch passen, aber nach dem Regelwerk geht ${callText(right)} vor.`;
    }
  })();
  return `Nicht ${callText(call)}: ${reason}`;
}

/** Headline of a finished round. */
export function resultText(result: AuctionResult): string {
  if (result.type === 'passed-out') return 'Durchgepasst';
  const doubling = { none: '', doubled: ' kontriert', redoubled: ' rekontriert' }[result.doubling];
  return `Endkontrakt ${callText(result.bid)}${doubling}`;
}

/** Declarer of a finished round. */
export function declarerText(result: AuctionResult): string {
  if (result.type === 'passed-out') return 'Kein Alleinspieler';
  const side = ['north', 'south'].includes(result.declarer) ? 'Nord/Süd' : 'Ost/West';
  return `Alleinspieler: ${seatNames[result.declarer]} (${side})`;
}
