import type { AuctionResult, Call, Strain } from '../core/auction';
import type { Card, Suit } from '../core/cards';
import type { FallbackFacts, Objection } from '../core/explain';
import type { QuizItem, Statement } from '../core/quiz';
import type { ExplainedCall } from '../core/rules/bidding';
import type { HandFacts } from '../core/rules/hand-facts';
import { limits, NO_LIMIT, type Measure, type Range } from '../core/rules/meaning';
import type { Seat } from '../core/seats';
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

/** Points and shape of a hand. */
export const handText = (hand: HandFacts): string =>
  `${hand.highCardPoints}${NBSP}F · ${hand.lengthPoints}${NBSP}FL · ${shapeText(hand)}`;

function rangeText([least, most]: Range, measure: Measure): string {
  const unit = `${NBSP}${measure}`;
  if (most >= NO_LIMIT) return `mindestens ${least}${unit}`;
  if (least <= 0) return `höchstens ${most}${unit}`;
  return least === most ? `genau ${least}${unit}` : `${least} bis ${most}${unit}`;
}

/** A quiz statement as the player reads it. */
export function statementText(statement: Statement): string {
  switch (statement.type) {
    case 'min-points':
      return `Hat mindestens ${statement.value}${NBSP}${statement.measure}`;
    case 'max-points':
      return `Hat höchstens ${statement.value}${NBSP}${statement.measure}`;
    case 'min-length':
      return `Hat mindestens ${statement.value} ${suitPlurals[statement.suit]}`;
    case 'max-length':
      return `Hat höchstens ${statement.value} ${suitPlurals[statement.suit]}`;
    case 'balanced':
      return 'Hat ein gleichmäßiges Blatt';
    case 'forcing':
      return 'Der Partner darf nicht passen';
    case 'nothing-about':
      return `Sagt nichts über ${suitNames[statement.suit]}`;
    case 'stopper':
      return `Hat einen Stopper in ${suitNames[statement.suit]}`;
  }
}

/** Why a quiz statement is certain or not. */
export function statementReason(
  { statement, certain }: QuizItem,
  { call, meaning }: Pick<ExplainedCall, 'call' | 'meaning'>,
): string {
  const name = callText(call);
  switch (statement.type) {
    case 'min-points':
    case 'max-points': {
      const range = limits(meaning, statement.measure);
      if (statement.type === 'max-points' && !certain && range[1] >= NO_LIMIT) {
        return 'Nach oben ist nichts begrenzt.';
      }
      return `${name} zeigt ${rangeText(range, statement.measure)}.`;
    }
    case 'min-length': {
      const suit = suitNames[statement.suit];
      const least = meaning.minLength[statement.suit];
      if (certain) return `${name} verspricht mindestens ${least} Karten in ${suit}.`;
      if (least >= 3) return `Sicher sind nur ${least} Karten in ${suit}.`;
      const most = meaning.maxLength[statement.suit];
      if (most < 13) return `Sicher ist nur: höchstens ${most} Karten in ${suit}.`;
      return `Eine Länge in ${suit} verspricht ${name} nicht.`;
    }
    case 'max-length':
      return `Mit mehr Karten in ${suitNames[statement.suit]} wäre ein anderes Gebot richtig.`;
    case 'balanced':
      return certain
        ? `${name} zeigt 4-3-3-3, 4-4-3-2 oder 5-3-3-2.`
        : `${name} verspricht keine gleichmäßige Verteilung.`;
    case 'forcing':
      return certain ? `${name} ist forcierend.` : `${name} ist nicht forcierend.`;
    case 'nothing-about':
      if (meaning.tags.has('stopper') || meaning.tags.has('shows-stopper')) {
        return `${name} zeigt hier einen Stopper.`;
      }
      return certain
        ? `${name} ist künstlich.`
        : `${name} zeigt mindestens ${meaning.minLength[statement.suit]} Karten in dieser Farbe.`;
    case 'stopper':
      return `${name} zeigt hier einen Stopper, keine Länge.`;
  }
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
  const has = seat === 'south' ? 'du hast' : `${seatNames[seat]} hat`;
  switch (ruleId) {
    case 'ALLG-VS': {
      let fit = '';
      if (call.type === 'bid' && call.strain !== 'notrump') {
        const cards = suitPlurals[call.strain];
        fit =
          facts.partnerLength >= 2
            ? `${partner} hat mindestens ${facts.partnerLength} ${cards}, ${has} ${facts.ownLength}: Der Fit ist sicher. `
            : `${facts.ownLength} ${cards} genügen als Trumpffarbe. `;
      }
      if (facts.certain) return `${fit}Zusammen reicht es für das Vollspiel.`;
      return facts.invited
        ? `${fit}${partner} hat eingeladen, und das Blatt ist gut genug: Vollspiel.`
        : `${fit}Die Reizung muss bis zum Vollspiel gehen.`;
    }
    case 'ALLG-EINL':
      return 'Das Vollspiel ist möglich, aber nicht sicher: Einladung.';
    case 'ALLG-ZIEL':
      return 'Das Vollspiel ist erreicht, mehr ist nicht in Sicht.';
    case 'ALLG-KORR':
      return 'Der Fit in der Oberfarbe ist sicher: Das ist besser als 3 SA.';
    case 'ALLG-AUSB':
      return 'Kein Vollspiel in Sicht. Zusammen ist diese Farbe besser.';
    case 'ALLG-ZWANG':
      return 'Passen ist nicht erlaubt. Das ist das billigste sinnvolle Gebot.';
    case 'ALLG-RKF':
      return 'Fit und zusammen mindestens 33 Punkte: 4 SA fragt nach den Schlüsselkarten.';
    case 'ALLG-RK6':
      return 'Es fehlt höchstens eine Schlüsselkarte: Schlemm.';
    case 'ALLG-RK5':
      return 'Es fehlen zwei Schlüsselkarten: Schluss in der Trumpffarbe.';
    case 'ALLG-SCHLEMM':
      return 'Zusammen mindestens 33 FL ohne Fit: Schlemm in Sans-Atout.';
    case 'ALLG-P0':
      return 'Die eigene Seite hat noch nichts gezeigt: Passe.';
    default:
      return facts.ourContract
        ? 'Zusammen reicht es nicht für mehr: Passe.'
        : 'Zusammen reicht es nicht, um höher zu bieten: Passe.';
  }
}

/** Added to every decision that Forum D does not cover. */
export const ownRuleNote =
  'Forum D sagt zu dieser Lage nichts. Das ist eine eigene Festlegung des Trainers.';

/** Why the call the player chose is wrong, addressed to the player. */
export function wrongCallText(call: Call, objection: Objection, right: Call): string {
  const name = callText(call);
  switch (objection.type) {
    case 'too-strong':
      return `${name} zeigt ${rangeText(objection.range, objection.measure).replace(/^(?=\d)/, 'nur ')}. Dafür ist dein Blatt zu stark.`;
    case 'too-weak':
      return `${name} zeigt ${rangeText(objection.range, objection.measure)}. Dafür ist dein Blatt zu schwach.`;
    case 'too-short':
      return `${name} verspricht mindestens ${objection.length} ${suitPlurals[objection.suit]}. Die hast du nicht.`;
    case 'too-long':
      return `${name} zeigt höchstens ${objection.length} ${suitPlurals[objection.suit]}. Du hast mehr.`;
    case 'unbalanced':
      return `${name} zeigt ein gleichmäßiges Blatt. Das hast du nicht.`;
    case 'precedence':
      return `${name} wäre möglich, aber ${callText(right)} geht vor.`;
    case 'other-rule':
      return `${name} passt nicht zu deinem Blatt. Die Regel dafür: ${ruleReason(objection.ruleId, objection.suit)}`;
    default:
      return `Für ${name} gibt es in dieser Lage keine Regel.`;
  }
}

/** Why the nearest other call was not made. */
export function alternativeText(call: Call, objection: Objection, right: Call): string {
  const reason = ((): string => {
    switch (objection.type) {
      case 'too-strong':
        return `Das zeigt ${rangeText(objection.range, objection.measure).replace(/^(?=\d)/, 'nur ')}.`;
      case 'too-weak':
        return `Das zeigt ${rangeText(objection.range, objection.measure)}.`;
      case 'too-short':
        return `Das verspricht mindestens ${objection.length} ${suitPlurals[objection.suit]}.`;
      case 'too-long':
        return `Das zeigt höchstens ${objection.length} ${suitPlurals[objection.suit]}.`;
      case 'unbalanced':
        return 'Dafür müsste das Blatt gleichmäßig verteilt sein.';
      case 'misses-game':
        return 'Dann bliebe das Vollspiel liegen.';
      case 'uncertain-game':
        return 'Dafür fehlen sichere Punkte.';
      default:
        return `${callText(right)} geht vor.`;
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
