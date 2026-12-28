/** A technical term with its explanation. */
export interface Term {
  readonly name: string;
  readonly text: string;
}

const TERMS: readonly (Term & { readonly pattern: RegExp })[] = [
  {
    name: 'F',
    pattern: /\bF\b/,
    text: 'Figurenpunkte: Ass 4, König 3, Dame 2, Bube 1. Alle vier Blätter zusammen haben 40.',
  },
  {
    name: 'FL',
    pattern: /\bFL\b/,
    text: 'Figurenpunkte und Längenpunkte. Jede Karte ab der fünften in einer Farbe zählt einen Punkt, wenn die Farbe mindestens 3 F hat.',
  },
  {
    name: 'FV',
    pattern: /\bFV\b/,
    text: 'Figurenpunkte und Verteilungspunkte. So wird gezählt, sobald ein Fit da ist. Dann sind kurze Nebenfarben wertvoll, weil man dort stechen kann: zwei Karten zählen 1, eine Karte 2, keine Karte 3 Punkte. Neun gemeinsame Trümpfe bringen 2 Punkte, jeder weitere noch einen. Längenpunkte zählen nur in Nebenfarben.',
  },
  {
    name: 'Fit',
    pattern: /\bFit\b/,
    text: 'Eine Farbe, in der beide Partner zusammen mindestens acht Karten haben. Sie eignet sich als Trumpf.',
  },
  {
    name: 'forcierend',
    pattern: /forcierend/i,
    text: 'Der Partner muss danach noch einmal bieten, solange der Gegner dazwischen passt. Partieforcierend heißt: Beide bieten weiter, bis das Vollspiel erreicht ist.',
  },
  {
    name: 'Einladung',
    pattern: /Einladung|\blädt\b|einladen|eingeladen/,
    text: 'Eine Frage an den Partner: Mit einem schwachen Blatt passt er, mit einem stärkeren bietet er das Vollspiel.',
  },
  {
    name: 'Vollspiel',
    pattern: /Vollspiel/,
    text: 'Ein Kontrakt, der eine hohe Prämie bringt: 3 SA, 4 in Cœur oder Pik, 5 in Treff oder Karo. Zusammen braucht man dafür etwa 25 Punkte in Sans-Atout, 26 in einer Oberfarbe und 29 in einer Unterfarbe.',
  },
  {
    name: 'Teilkontrakt',
    pattern: /Teilkontrakt/,
    text: 'Ein Kontrakt unterhalb des Vollspiels. Er bringt weniger, ist aber leichter zu erfüllen.',
  },
  {
    name: 'Schlemm',
    pattern: /[Ss]chlemm/,
    text: 'Ein Kontrakt über zwölf oder alle dreizehn Stiche, also auf der Sechser- oder Siebenerstufe. Zusammen braucht man dafür etwa 33 oder 37 Punkte.',
  },
  {
    name: 'gleichmäßig',
    pattern: /\b(un)?gleichmäßig/i,
    text: 'Keine Farbe ist sehr kurz oder sehr lang. Das gilt für die Verteilungen 4-3-3-3, 4-4-3-2 und 5-3-3-2. Alle anderen sind ungleichmäßig.',
  },
  {
    name: 'Ein-, Zwei-, Dreifärber',
    pattern: /(Ein|Zwei|Drei)färber/,
    text: 'So heißen ungleichmäßige Blätter danach, wie viele Farben mindestens vier Karten haben: eine, zwei oder drei.',
  },
  {
    name: 'Verteilung 4-3-3-3',
    pattern: /\d-\d-\d-\d/,
    text: 'Die vier Zahlen sagen, wie viele Karten in den vier Farben liegen, die längste Farbe zuerst. Zusammen sind es 13. Bei 5-4-2-2 liegen fünf Karten in einer Farbe, vier in einer anderen und je zwei in den übrigen.',
  },
  {
    name: 'Stopper',
    pattern: /Stopper|gestoppt/,
    text: 'Karten, mit denen man den Gegnern in ihrer Farbe einen Stich abnimmt, bevor sie die ganze Farbe durchspielen: das Ass, der König zu zweit, die Dame zu dritt oder der Bube zu viert.',
  },
  {
    name: 'Double',
    pattern: /\bDouble\b/,
    text: 'Genau zwei Karten in einer Farbe.',
  },
  { name: 'Single', pattern: /\bSingle\b/, text: 'Genau eine Karte in einer Farbe.' },
  { name: 'Chicane', pattern: /\bChicane\b/, text: 'Keine Karte in einer Farbe.' },
  {
    name: 'Oberfarbe',
    pattern: /[Oo]berfarb/,
    text: 'Pik und Cœur. Für das Vollspiel genügen hier zehn Stiche.',
  },
  {
    name: 'Unterfarbe',
    pattern: /[Uu]nterfarb/,
    text: 'Karo und Treff. Für das Vollspiel sind hier elf Stiche nötig.',
  },
  {
    name: 'gute Farbe',
    pattern:
      /(\bgute|brauchbare)[nr]? (eigene |lange )?(\S*farbe|Farbe)|Farbe (ist|muss) (sehr )?gut|Oberfarben sind (mindestens zu fünft und )?sehr gut|farbe ist (sehr )?gut|farbe[n]? .{0,30}sehr gut/,
    text: 'Eine gute Farbe hat zwei der drei höchsten Karten, oder Ass oder König zusammen mit Bube oder Zehn, oder Dame, Bube und Zehn. Eine sehr gute hat mindestens zwei der drei höchsten Karten und noch etwas dazu, etwa Bube, Zehn oder besondere Länge.',
  },
  {
    name: 'Sperre',
    pattern: /Sperre|Sperreröffnung/,
    text: 'Ein hohes Gebot mit langer Farbe und wenig Punkten. Es soll die Gegner stören.',
  },
  {
    name: 'Minimum und Maximum',
    pattern: /Minimum|Maximum/,
    text: 'Das untere und das obere Ende der Stärke, die ein Spieler mit seinen Ansagen bisher gezeigt hat.',
  },
  {
    name: 'künstlich',
    pattern: /künstlich/,
    text: 'Die Ansage hat eine vereinbarte Bedeutung, die mit der genannten Farbe nichts zu tun hat.',
  },
  {
    name: 'Transfer',
    pattern: /Transfer/,
    text: 'Ein Gebot in der Farbe unter der gemeinten. Der Partner bietet dann die gemeinte Farbe und wird dort Alleinspieler.',
  },
  {
    name: 'Stayman',
    pattern: /Stayman/,
    text: 'Das künstliche Gebot in Treff nach Sans-Atout. Es fragt den Partner nach einer Oberfarbe mit vier Karten.',
  },
  {
    name: 'Schlüsselkarten',
    pattern: /Schlüsselkarte/,
    text: 'Die vier Asse und der Trumpf-König. Fehlen zwei davon, können die Gegner einen Schlemm meist sofort schlagen.',
  },
  {
    name: 'Hebung',
    pattern: /Hebung|gehoben/,
    text: 'Ein Gebot in der Farbe, die der Partner schon genannt hat.',
  },
  {
    name: 'Sprung',
    pattern: /Sprung|springt/,
    text: 'Ein Gebot, das mindestens eine Stufe höher liegt als nötig.',
  },
  {
    name: 'Informationskontra',
    pattern: /Informationskontra/,
    text: 'Ein Kontra, das den Partner auffordert, eine Farbe zu nennen.',
  },
  {
    name: 'Strafkontra',
    pattern: /Strafkontra/,
    text: 'Ein Kontra in der Erwartung, dass die Gegner ihren Kontrakt nicht erfüllen. Der Partner soll passen.',
  },
  {
    name: 'Lebensohl',
    pattern: /Lebensohl/,
    text: 'Eine Vereinbarung: 2 SA ist künstlich und bittet den Partner um 3♣. Damit lassen sich starke und schwache Blätter unterscheiden, wenn der Gegner auf der Zweierstufe gereizt hat.',
  },
  {
    name: 'Supportkontra',
    pattern: /Support(re)?kontra/,
    text: 'Ein Kontra oder Rekontra des Eröffners, das genau drei Karten in der Oberfarbe des Partners zeigt. Eine Hebung verspricht dagegen vier.',
  },
];

/** Finds the technical terms a text uses, in a fixed order. */
export const termsIn = (text: string): readonly Term[] => {
  const plain = text.replaceAll('\u00a0', ' ');
  return TERMS.filter(({ pattern }) => pattern.test(plain));
};
