import {
  CUE_ASK,
  CUE_FIT,
  DOUBLE_STRONG,
  GAME_ENOUGH,
  OVERCALL_NT,
  OWN,
  PENALTY,
  PREEMPT,
  SIMPLE_RAISE,
  TAKEOUT,
} from './reasons-shared.de';

const TWO_SUITS = 'Der Partner muss nur noch die Farbe wählen, die besser zu seinem Blatt passt.';
const OWN_POINTS = 'Die Punktgrenze ist eine eigene Festlegung des Trainers.';
const PASSABLE = 'Der Partner darf passen.';
const OPENER_FIT = 'Vier Karten in der Oberfarbe des Partners ergeben zusammen acht Trümpfe.';
const NT_STOPPED = 'Das Blatt ist gleichmäßig, und die Farbe der Gegner ist gestoppt.';
const LEBENSOHL =
  'Das Gebot 2 SA bittet den Partner um 3♣. Erst danach zeigt sich, was gemeint ist.';
const SUPPORT =
  'Mit genau drei Karten in der Oberfarbe des Partners lohnt sich eine Mitteilung: Hat er selbst fünf, sind acht Trümpfe da. Eine Hebung würde vier Karten versprechen.';
const CHOOSE_BETTER = 'Der Partner hat zwei lange Farben gezeigt.';

/** Reasons for the rules that only "D plus" has. */
export const plusReasons: Readonly<Record<string, string>> = {
  // Two-suiters over an opening of one in a suit
  PG10: `Beide Oberfarben haben mindestens fünf Karten. 2♦ zeigt sie in einem einzigen Gebot. ${TWO_SUITS} ${OWN_POINTS}`,
  PG11: `In den beiden niedrigsten Farben, die der Gegner nicht gereizt hat, sind je mindestens fünf Karten da. 2 SA zeigt beide auf einmal. ${TWO_SUITS} ${OWN_POINTS}`,
  PG12: `Die andere Oberfarbe und Treff haben je mindestens fünf Karten. Das Gebot in der Farbe der Gegner zeigt genau diese zwei Farben. ${TWO_SUITS} ${OWN_POINTS}`,
  PG13: `Die andere Oberfarbe und Karo haben je mindestens fünf Karten. Dafür ist der Sprung auf 3♣ vereinbart. ${TWO_SUITS} ${OWN_POINTS}`,
  PW07: `Das Blatt ist gleichmäßig mit 18 bis 19 FL, die Farbe der Gegner ist gestoppt. In der Wiederbelebung wäre 1 SA schwächer, deshalb zeigt 2 SA das starke Blatt. ${PASSABLE}`,

  // Answer to a two-suiter
  PZ01: `${CHOOSE_BETTER} Mit {x} sind mindestens acht Trümpfe da, und ab 14 FV reicht es für das Vollspiel. ${OWN_POINTS}`,
  PZ02: `${CHOOSE_BETTER} Ein Fit in Oberfarbe fehlt, aber mit 15 F und Stoppern in den übrigen Farben ist 3 SA aussichtsreich. ${OWN_POINTS}`,
  PZ03: `${CHOOSE_BETTER} Mit {x} sind mindestens acht Trümpfe da, dazu kommen 11 bis 13 FV. Der Sprung lädt zum Vollspiel ein. ${OWN_POINTS}`,
  PZ04: `${CHOOSE_BETTER} {x} passt am besten. Das billigste Gebot dort sagt nichts über die Stärke, es wählt nur die Trumpffarbe.`,

  // Fourth hand, both opponents have bid
  PS01: `Beide Gegner haben gereizt, und in den zwei übrigen Farben sind je mindestens fünf Karten da. Ab 11 F zeigt das Gebot in der Eröffnungsfarbe diesen starken Zweifärber. ${TWO_SUITS} ${OWN_POINTS}`,
  PS02: `Beide Gegner haben gereizt, und in den zwei übrigen Farben sind je mindestens fünf Karten da. Mit 6 bis 10 F zeigt 2 SA den schwachen Zweifärber. ${TWO_SUITS} ${OWN_POINTS}`,
  PS03: `Beide Oberfarben haben mindestens fünf Karten. Das Gebot in der Unterfarbe der Gegner zeigt sie auf einmal. ${TWO_SUITS} ${OWN_POINTS}`,
  PS04: `In den beiden niedrigsten Farben, die niemand gereizt hat, sind je mindestens fünf Karten da. 2 SA zeigt beide auf einmal. ${TWO_SUITS} ${OWN_POINTS}`,
  PS05: `Das Blatt ist gleichmäßig mit 15 bis 18 FL und stoppt die Farben beider Gegner. ${OVERCALL_NT}`,
  PS06: 'Mit einer Sechserfarbe oder einer sehr guten Fünferfarbe und 11 bis 18 FL lohnt sich das Gebot auf der Zweierstufe auch dann, wenn beide Gegner gereizt haben. Es zeigt dem Partner, was er ausspielen soll.',
  PS07: `Eine gute Farbe mit sieben Karten und nur 6 bis 10 F: Das ist eine Sperre auf der Dreierstufe. ${PREEMPT}`,
  PS08: `Ab 12 F und mit passender Länge in allen Farben, die die Gegner nicht gereizt haben, wird kontriert. ${TAKEOUT}`,

  // Partner has overcalled and the second opponent bids
  PGB01: `Der Gegner bietet Sans-Atout, obwohl der Partner schon Stärke gezeigt hat. Mit 11 F wird kontriert. ${PENALTY}`,
  PGB02: `Vier Trümpfe für den Partner und ab 13 FV. ${CUE_FIT}`,
  PGB03: `Drei Trümpfe für den Partner und ab 14 FV. Mit dem, was die Gegenreizung verspricht, lohnt sich das Vollspiel. ${OWN_POINTS}`,
  PGB04: `Drei Trümpfe und 11 bis 13 FV sind genug für eine Einladung. Für ein Gebot in der Farbe der Gegner ist kein Platz mehr, also lädt das Kontra ein. ${OWN_POINTS}`,
  PGB05: `Drei Trümpfe für den Partner und ab 11 FV. ${CUE_FIT}`,
  PGB06:
    'Der Gegner hat seinen Partner gehoben. Das Kontra bestraft nicht. Es zeigt entweder drei Trümpfe mit mindestens 11 FV oder ab 10 F mit je vier Karten in den übrigen Farben.',
  PGB07: `Drei Farben sind gereizt. Das Kontra zeigt fünf Karten in der vierten und zwei in der Farbe des Partners. So kann er zwischen beiden wählen. ${OWN_POINTS}`,

  // Partner's double asked for a choice
  PDB01:
    'Der Partner hat mit seinem Kontra eine Farbe gezeigt, und dort sind mindestens drei eigene Karten da. Das ergibt genug Trümpfe, also wird diese Farbe gewählt.',
  PDB02:
    'Der Partner hat mit seinem Kontra um eine Entscheidung gebeten. Die eigene Farbe hat sechs Karten und ist auch ohne viel Hilfe ein guter Trumpf.',
  PDB03:
    'Der Partner hat mit seinem Kontra um eine Entscheidung gebeten. In {x} sind vier Karten da, und die Gegner haben diese Farbe nicht gezeigt.',
  PDB04:
    'Der Partner hat mit seinem Kontra um eine Entscheidung gebeten. Eine zweite Farbe ist nicht da, deshalb bleibt es bei der eigenen Fünferfarbe.',
  PST01:
    'Der Partner hat zur Strafe kontriert und kennt die gemeinsame Stärke. Wer jetzt weiterbietet, nimmt ihm den Gewinn. Deshalb: Passe.',

  // Partner has doubled and the next opponent bids
  PXB01: `Der Gegner bietet Sans-Atout, obwohl der Partner Eröffnungsstärke gezeigt hat. Mit 9 F wird kontriert. ${PENALTY}`,
  PXB02: `Ab 11 F und fünf Karten in {x}: Der Partner hat diese Farbe mit seinem Kontra unterstützt. Zusammen reicht das für das Vollspiel.`,
  PXB03: `Der Gegner bietet genau die Farbe, in der hier mindestens vier Karten stehen, dazu kommen 6 F. ${PENALTY}`,
  PXB04:
    'Die Farben der Gegner sind gestoppt, und mit 13 F steht dem Kontra des Partners genug Stärke gegenüber. Für 3 SA reichen neun Stiche.',
  PXB05: `Die eigene Seite hat zusammen genug für das Vollspiel, aber der beste Kontrakt steht noch nicht fest. ${CUE_ASK}`,
  PXB06: `Der Gegner hat seine Unterfarbe gehoben. In beiden Oberfarben sind genau vier Karten da, deshalb soll der Partner wählen. Das Kontra bittet ihn darum. ${OWN_POINTS}`,
  PXB07: `Der Gegner hat seine Oberfarbe gehoben. In beiden Unterfarben sind mindestens vier Karten da, deshalb soll der Partner wählen. Das Kontra bittet ihn darum. ${OWN_POINTS}`,
  PXB08:
    'Der Gegner hat geboten, niemand muss mehr antworten. Ein freiwilliges Gebot zeigt deshalb mindestens 5 F und vier Karten in {x}, auf der Dreierstufe mindestens 8 F.',
  PXB09:
    'Der Gegner hat geboten, niemand muss mehr antworten. Das Blatt ist für ein freiwilliges Gebot zu schwach oder hat keine passende Farbe. Deshalb: Passe.',
  PXR01:
    'Nach dem Rekontra ist das Blatt meist schwach. Mit genau einer Vierer-Oberfarbe wird sie sofort gezeigt, denn dorthin will der Partner mit seinem Kontra.',
  PXR02:
    'Nach dem Rekontra ist das Blatt meist schwach. Fünf Karos sind eine gute Zuflucht, und auf der Einerstufe kostet das Gebot nichts.',
  PXR03:
    'Nach dem Rekontra ist das Blatt meist schwach. Auf der Zweierstufe braucht es fünf Karten, damit genug Trümpfe da sind.',
  PXR04:
    'Nach dem Rekontra des Gegners muss niemand sofort bieten. Eine klare Farbe fehlt, also überlässt das Passe dem Partner die Wahl.',
  PXP01:
    'Der Partner hat nach dem Rekontra gepasst, er hat also keine klare Farbe. Jetzt nennt der Kontrierende seine billigste lange Farbe, damit die Gegner nicht im Rekontra spielen.',

  // Answers to a double in the balancing seat
  PWX01:
    'Der Partner hat in der Wiederbelebung kontriert und kann dafür schwach sein. Deshalb liegt jede Grenze drei Punkte höher. Ab 14 F mit fünf Karten in {x} reicht es für das Vollspiel.',
  PWX02:
    'Der Partner hat in der Wiederbelebung kontriert und kann dafür schwach sein. Deshalb braucht 3 SA hier 16 F und einen Stopper in der Farbe der Gegner.',
  PWX03:
    'Der Partner hat in der Wiederbelebung kontriert und kann dafür schwach sein. 14 bis 15 F mit Stopper genügen deshalb nur für eine Einladung.',
  PWX04: `Der Partner hat in der Wiederbelebung kontriert, die Grenzen liegen deshalb drei Punkte höher. ${CUE_ASK}`,
  PWX05:
    'Der Partner hat in der Wiederbelebung kontriert und kann dafür schwach sein. 1 SA zeigt hier 11 bis 13 F, einen Stopper und keine Vierer-Oberfarbe.',
  PWX06:
    'Der Partner hat in der Wiederbelebung kontriert, die Grenzen liegen deshalb drei Punkte höher. Der Sprung zeigt fünf Karten in {x} und 11 bis 13 F.',
  PWX07:
    'Der Partner hat in der Wiederbelebung kontriert, die Grenzen liegen deshalb drei Punkte höher. Der Sprung zeigt vier Karten in {x} und 11 bis 13 F.',
  PWX08:
    'Der Partner bittet mit seinem Kontra um eine Farbe. {x} ist die beste, und für mehr als das billigste Gebot fehlt in der Wiederbelebung die Stärke.',

  // Second call of the doubler
  PDR01:
    'Der Partner hat höchstens 10 F, vielleicht gar nichts. Mit vier Trümpfen und 23 FV ist das Vollspiel trotzdem aussichtsreich.',
  PDR02:
    'Der Partner hat höchstens 10 F, vielleicht gar nichts. Die Hebung auf die Dreierstufe zeigt vier Trümpfe und 20 bis 22 FV. Mit ein paar Punkten geht er weiter.',
  PDR03:
    'Der Partner hat höchstens 10 F, vielleicht gar nichts. Wer trotzdem hebt, zeigt damit ein starkes Blatt: vier Trümpfe und 17 bis 19 FV.',
  PDR04:
    'Erst Kontra, dann die eigene Farbe im Sprung: Das zeigt 20 bis 23 FL und mindestens sechs Karten in {x}. Für ein Gebot in der ersten Runde war das Blatt zu stark.',
  PDR05:
    'Erst Kontra, dann Sans-Atout im Sprung: Das zeigt ein gleichmäßiges Blatt mit 21 bis 22 FL und Stoppern in den Farben der Gegner.',
  PDR06:
    'Erst Kontra, dann Sans-Atout: Das zeigt ein gleichmäßiges Blatt mit 19 bis 20 FL. Für 1 SA in der ersten Runde war es zu stark.',
  PDR07: `Ab 20 F fehlt nur wenig zum Vollspiel. ${CUE_ASK} Es ist hier das einzige Gebot, auf das er nicht passen darf.`,
  PDR08:
    'Erst Kontra, dann eine eigene Farbe: Das zeigt mindestens 19 FL und fünf Karten in {x}. Für ein einfaches Farbgebot in der ersten Runde war das Blatt zu stark.',
  PDR09:
    'Der Partner hat nur das Mindeste versprochen. Ein weiteres Gebot würde ein deutlich stärkeres Blatt zeigen, als das Kontra schon verspricht. Deshalb: Passe.',

  // Against 1NT
  PML01: `Eine gute Farbe mit sieben Karten und 5 bis 9 F: Das ist eine Sperre. ${PREEMPT} ${OWN_POINTS}`,
  PML02: `Beide Oberfarben sind lang, mindestens fünf und vier Karten. Gegen 1 SA zeigt 2♣ genau das. ${TWO_SUITS} ${OWN_POINTS}`,
  PML03: `Eine Oberfarbe hat mindestens sechs Karten. Gegen 1 SA zeigt 2♦ eine lange Oberfarbe, ohne zu sagen, welche. Der Partner bietet weiter, bis sie klar ist. ${OWN_POINTS}`,
  PML04: `Fünf Karten in {x} und dazu mindestens vier in einer Unterfarbe: Gegen 1 SA zeigt das Gebot beides zugleich. ${PASSABLE} ${OWN_POINTS}`,
  PML05: `Beide Unterfarben haben mindestens fünf Karten. Gegen 1 SA zeigt 2 SA sie auf einmal. ${TWO_SUITS} ${OWN_POINTS}`,
  PML06: `Eine Unterfarbe hat mindestens sechs Karten. Gegen ein starkes 1 SA lohnt ein Strafkontra kaum, deshalb zeigt das Kontra eine lange Unterfarbe. ${OWN_POINTS}`,
  PML07:
    'Der Gegner hat ein starkes, gleichmäßiges Blatt. Ohne lange Farbe oder zwei passende Farben ist jedes Gebot gefährlich. Deshalb: Passe.',
  PLC01: `Der Partner hat beide Oberfarben gezeigt. Mit vier Karten in {x} und 15 FV reicht es für das Vollspiel. ${OWN_POINTS}`,
  PLC02: `Der Partner hat beide Oberfarben gezeigt, in {x} sind mindestens acht Trümpfe da. Der Sprung mit 7 bis 11 FV ist eine Sperre und keine Einladung. ${OWN_POINTS}`,
  PLC03: `Der Partner hat beide Oberfarben gezeigt. 2♦ fragt nach der längeren. Das hilft bei gleich vielen Karten in beiden und mit einem starken Blatt. ${OWN_POINTS}`,
  PLC04:
    'Der Partner hat beide Oberfarben gezeigt. In {x} sind mehr Karten da als in der anderen, deshalb wird dort auf der Zweierstufe gespielt.',
  PLL01:
    'Der Partner fragt mit 2♦ nach der längeren Oberfarbe. {x} hat mindestens fünf Karten und ist die Antwort. Über die Stärke sagt sie nichts Neues.',
  PLD01: `Der Partner hat eine lange Oberfarbe, und mit 13 F ist ein Vollspiel möglich. 2 SA fragt, welche Farbe es ist und wie stark er ist. ${OWN_POINTS}`,
  PLD02: `Der Partner hat eine lange Oberfarbe. Ist es Pik, passt er. Ist es Cœur, sind drei Karten und genug Punkte für mehr da, deshalb darf er dann höher bieten. ${OWN_POINTS}`,
  PLD03:
    'Der Partner hat eine lange Oberfarbe. 2♥ ist das billigste Gebot dafür: Ist es Cœur, passt er. Ist es Pik, bietet er 2♠.',
  PLM01:
    'Der Partner hat mit 2♠ gezeigt, dass er für Cœur Karten und Punkte hat. Die lange Farbe ist Cœur, und ab 13 F reicht es für das Vollspiel.',
  PLM02:
    'Der Partner hat 2♠ für den Fall geboten, dass Pik die lange Farbe ist. Sie ist aber Cœur, deshalb folgt 3♥.',
  PLM03:
    'Der Partner hat 2♥ für den Fall geboten, dass Cœur die lange Farbe ist. Sie ist aber Pik, deshalb folgt 2♠.',
  PLM04:
    'Der Partner hat die lange Farbe getroffen und kein starkes Blatt gezeigt. Dort wird gespielt, deshalb: Passe.',
  PLQ01:
    'Die Antwort 3♣ ist vereinbart: Die lange Farbe ist Cœur, das Blatt hat 10 bis 12 F. Der Partner entscheidet nun über das Vollspiel.',
  PLQ02:
    'Die Antwort 3♦ ist vereinbart: Die lange Farbe ist Pik, das Blatt hat 10 bis 12 F. Der Partner entscheidet nun über das Vollspiel.',
  PLQ03:
    'Die Antwort 3♥ ist vereinbart: Die lange Farbe ist Pik, das Blatt hat mindestens 13 F. So wird der starke Partner Alleinspieler in Pik.',
  PLQ04:
    'Die Antwort 3♠ ist vereinbart: Die lange Farbe ist Cœur, das Blatt hat mindestens 13 F. So wird der starke Partner Alleinspieler in Cœur.',
  PLO01: `Der Partner hat fünf Karten in seiner Oberfarbe, mit drei eigenen sind acht Trümpfe da. Ab 15 FV reicht es für das Vollspiel. ${OWN_POINTS}`,
  PLO02: `Der Partner hat fünf Karten in seiner Oberfarbe, mit drei eigenen sind acht Trümpfe da. Mit 12 bis 14 FV wird eingeladen. ${OWN_POINTS}`,
  PLO03: `Für die Oberfarbe des Partners fehlt der Fit. Mit 12 bis 14 F lädt 2 SA zu 3 SA ein. ${OWN_POINTS}`,
  PLO04:
    'Für die Oberfarbe des Partners ist höchstens eine Karte da. Er hat aber auch eine Unterfarbe: Ist es Treff, passt er auf 3♣. Ist es Karo, bietet er 3♦.',
  PLO05:
    'Der Partner hat seine Farbe genannt und keine Antwort verlangt. Für eine Einladung reicht das Blatt nicht. Deshalb: Passe.',
  PLX01:
    'Der Partner hat eine lange Unterfarbe gezeigt. Die eigene Oberfarbe ist lang genug, um dort zu spielen, und Oberfarben bringen mehr Punkte.',
  PLX02:
    'Der Partner hat eine lange Unterfarbe gezeigt. 2♣ ist das billigste Gebot dafür: Ist es Treff, passt er. Ist es Karo, bietet er 2♦.',
  PLU01:
    'Der Partner hat Treff geboten, damit die richtige Unterfarbe genannt wird. Die lange Farbe ist Karo, deshalb wird verbessert.',
  PLU02:
    'Der Partner hat Treff geboten, damit die richtige Unterfarbe genannt wird. Treff stimmt, hier wird gespielt. Deshalb: Passe.',

  // Against preempts and strong openings
  PWT01:
    'Die Farbe der Gegner ist gestoppt, und das Blatt ist gleichmäßig oder hat eine lange Unterfarbe. Bei so viel Stärke lohnt sich 3 SA, auch wenn der Partner wenig hat.',
  PWT02: `Das Blatt hat etwa 19 FL oder mehr. ${DOUBLE_STRONG}`,
  PWT03: `Das Blatt ist gleichmäßig mit 16 bis 18 FL, in vierter Hand auch mit 15. ${OVERCALL_NT}`,
  PWT04: `Die andere Oberfarbe und Treff haben je mindestens fünf Karten, und das Blatt ist stark. 4♣ zeigt beides in einem Gebot. ${OWN_POINTS}`,
  PWT05: `Die andere Oberfarbe und Karo haben je mindestens fünf Karten, und das Blatt ist stark. 4♦ zeigt beides in einem Gebot. ${OWN_POINTS}`,
  PWT06: `Eine gute Oberfarbe mit sieben Karten bringt allein fast genug Stiche für das Vollspiel. Der Gegner ist schwach, also wird es gleich geboten. ${OWN_POINTS}`,
  PWT07:
    'Der Sprung zeigt nach einer Sperreröffnung Stärke: eine gute Farbe mit sechs Karten und 17 bis 18 FL. Gegen eine Sperre sperrt man nicht noch einmal.',
  PWT08:
    'Der Gegner will den Platz wegnehmen. Mit einer langen oder guten Farbe und mindestens 11 FL (in vierter Hand 10) lohnt sich das Gebot auf der Zweierstufe trotzdem.',
  PWT09:
    'Das Gebot auf der Dreierstufe braucht mehr: eine Sechserfarbe ab 13 FL oder eine gute Fünferfarbe ab 15 FL. In vierter Hand genügt ein Punkt weniger.',
  PWT10: `Eröffnungsstärke, kurz in der Farbe der Gegner und Platz für alle anderen Farben. In vierter Hand genügen 8 F. ${TAKEOUT}`,
  PWT11:
    'Für ein Gebot über die Sperreröffnung fehlen Stärke oder eine passende Farbe. Es gibt keinen Zwang zu bieten. Deshalb: Passe.',
  PTX01:
    'Der Partner hat mit seinem Kontra die ungereizte Oberfarbe gezeigt. Fünf eigene Karten in {x} und 11 F reichen zusammen für das Vollspiel.',
  PTX02: `Ab 12 F reicht es für das Vollspiel, und in der anderen Oberfarbe sind vier Karten da. ${CUE_ASK}`,
  PTX03:
    'Ab 12 F reicht es für das Vollspiel. Das direkte 3 SA sagt: kein Stopper in der Farbe der Gegner. Mit Stopper würde erst 2 SA geboten.',
  PTX04: `Ab 12 F mit einem Stopper in der Farbe der Gegner. ${LEBENSOHL} Es folgt 3 SA, und der Partner weiß, dass der Stopper da ist.`,
  PTX05: `Mit vier Piks und 8 bis 11 F ist das Blatt für 2♠ zu gut. Der Sprung zeigt das und lässt dem Partner die Entscheidung. ${OWN}`,
  PTX06:
    'Der Partner bittet um eine Farbe. Vier Piks und höchstens 7 F: 2♠ ist das billigste Gebot und verspricht keine Stärke.',
  PTX07:
    'Der Partner bittet um eine Farbe. Das direkte Gebot auf der Dreierstufe zeigt 8 bis 11 F. Mit weniger würde erst 2 SA geboten.',
  PTX08: `Das Blatt ist für ein direktes Gebot auf der Dreierstufe zu schwach. ${LEBENSOHL} Der Partner erfährt so, dass höchstens 7 F da sind.`,
  PLB01:
    'Der Partner hat mit 2 SA um 3♣ gebeten. Das Gebot sagt nichts über Treff. Es gibt ihm nur Gelegenheit, sein Blatt zu erklären.',
  PTR01:
    'Der Umweg über 2 SA war vereinbart: Er zeigt mindestens 12 F und einen Stopper in der Farbe der Gegner. Jetzt folgt 3 SA.',
  PTR02:
    'Der Umweg über 2 SA hat ein schwaches Blatt angekündigt. Jetzt folgt die beste Farbe, und der Partner soll passen.',
  PTR03:
    'Der Umweg über 2 SA hat ein schwaches Blatt angekündigt. Treff ist die beste Farbe, und 3♣ ist schon erreicht. Deshalb: Passe.',
  PSP01:
    'Die Farbe der Gegner ist gestoppt, und das Blatt hat mindestens 17 FL. 3 SA braucht nur neun Stiche und ist oft der einzige Ausweg nach der Sperre.',
  PSP02:
    'Trotz der Sperre lohnt sich die eigene Farbe: auf der Dreierstufe sechs Karten ab 13 FL oder eine gute Fünferfarbe ab 15 FL, auf der Viererstufe sechs Karten ab 15 FL.',
  PSP03: `Eröffnungsstärke, kurz in der Farbe der Gegner und Platz für alle anderen Farben. Je höher die Sperre, desto mehr Punkte sind nötig, in vierter Hand genügen 8 F. ${TAKEOUT}`,
  PSP04:
    'Für ein Gebot über die Sperreröffnung fehlen Stärke oder eine passende Farbe. Es gibt keinen Zwang zu bieten. Deshalb: Passe.',
  PSX01: `Der Partner hat mit seinem Kontra die Oberfarben gezeigt. Mit {x} und genügend Punkten wird das Vollspiel geboten, denn zum Einladen ist kein Platz mehr. ${OWN_POINTS}`,
  PSX02: `Die Farbe der Gegner ist gestoppt, und ab 10 F reicht es mit dem Kontra des Partners für 3 SA. ${OWN_POINTS}`,
  PSX03: `Gegen die lange Farbe der Gegner ist hier viel Widerstand da, oder für ein eigenes Spiel auf dieser Höhe fehlt die lange Farbe. Das Kontra bleibt deshalb stehen. ${OWN}`,
  PSX04:
    'Der Partner bittet um eine Farbe. {x} ist die beste, und das billigste Gebot dort verspricht keine Stärke.',
  PSK01: `Der Gegner ist sehr stark, das Vollspiel gehört meist ihm. 2 SA zeigt fünf Karten in beiden Unterfarben und nimmt ihm Platz. ${OWN_POINTS}`,
  PSK02:
    'Der Gegner hat 2♣ künstlich geboten und wird später spielen. Das Kontra zeigt eine sehr gute Treff-Farbe und sagt dem Partner, was er ausspielen soll.',
  PSK03:
    'Der Gegner hat 2♦ künstlich geboten und wird später spielen. Das Kontra zeigt eine sehr gute Karo-Farbe und sagt dem Partner, was er ausspielen soll.',
  PSK04: `Der Gegner ist sehr stark, das Vollspiel gehört meist ihm. Eine gute Sechserfarbe zeigt dem Partner das Ausspiel und nimmt den Gegnern Platz. ${OWN_POINTS}`,
  PSK05:
    'Der Gegner ist sehr stark, und eine gute lange Farbe fehlt. Ein Gebot würde ihm nur verraten, wo die Karten sitzen. Deshalb: Passe.',

  // Opener after an overcall and partner's answer
  PWA01: `${OPENER_FIT} Dazu kommen 22 FV. ${CUE_FIT}`,
  PWA02: `${OPENER_FIT} Mit 19 bis 21 FV reicht es für das Vollspiel, auch wenn der Partner nur das Minimum hat.`,
  PWA03: `${OPENER_FIT} Mit 16 bis 18 FV zeigt der Sprung auf die Dreierstufe Zusatzstärke. Der Partner geht weiter, wenn er mehr als das Minimum hat.`,
  PWA04: `${OPENER_FIT} Bis 15 FV genügt die einfache Hebung. Sie sagt: Trumpffarbe gefunden, keine Zusatzstärke.`,
  PWA05: `${NT_STOPPED} Mit 18 bis 19 FL reicht es zu den Punkten des Partners für das Vollspiel.`,
  PWA06: `${NT_STOPPED} 2 SA zeigt 16 bis 17 FL und lädt zum Vollspiel ein.`,
  PWA07:
    'Das Blatt ist gleichmäßig mit 12 bis 15 FL und passt nicht zur Farbe des Partners. 1 SA beschreibt das, auch ohne Stopper in der Farbe der Gegner.',
  PWA08: `Das Blatt ist sehr stark, lässt sich aber mit keinem natürlichen Gebot richtig zeigen. ${CUE_ASK}`,
  PWA09:
    'Eine zweite Farbe mit mindestens vier Karten: Der Partner kann nun wählen, welche ihm besser gefällt. Zusatzstärke verspricht das Gebot nicht.',
  PWA10:
    'Die zweite Farbe steht höher als die erste. Will der Partner zurück, muss er auf die Dreierstufe. Deshalb zeigt das Gebot mindestens 16 FL.',
  PWS01: `${OPENER_FIT} Ab 20 FV wird das Vollspiel sofort geboten, denn der Gegner reizt mit und könnte sonst stören.`,
  PWS02: `${OPENER_FIT} Der Sprung zeigt 17 bis 19 FV. Der Partner geht weiter, wenn er mehr als das Minimum hat.`,
  PWS03: `${OPENER_FIT} Einen Fit zeigt man sofort, wenn der Gegner mitreizt. Bis 16 FV genügt die einfache Hebung.`,
  PWS04: `${OPENER_FIT} Der Gegner hat den Platz auf der Zweierstufe genommen. Der Fit wird trotzdem gezeigt, auch ohne Zusatzstärke.`,
  PWS05: `${SUPPORT} Dafür ist das Supportkontra vereinbart.`,
  PWS06: `${SUPPORT} Dafür ist nach dem Kontra des Gegners das Supportrekontra vereinbart.`,
  PWS07: `Der Gegner bietet Sans-Atout, obwohl beide Partner Stärke gezeigt haben. Mit 16 F wird kontriert. ${PENALTY} ${OWN_POINTS}`,
  PWS08: `${NT_STOPPED} Mit 18 bis 19 FL reicht es zu den Punkten des Partners für das Vollspiel.`,
  PWS09: `${NT_STOPPED} 2 SA zeigt 16 bis 17 FL und lädt zum Vollspiel ein.`,
  PWS10: `${NT_STOPPED} 1 SA ist nach dem Eingriff freiwillig und zeigt deshalb 13 bis 15 FL, also etwas mehr als das Minimum.`,
  PWS11:
    'Die eigene Farbe hat mindestens sechs Karten. Nach dem Eingriff muss der Eröffner nicht mehr bieten, die Wiederholung zeigt also echte Länge. Auf der Dreierstufe braucht sie Zusatzstärke.',
  PWS12:
    'Fünf Karten in der ersten und mindestens vier in der zweiten Farbe. Auf der Dreierstufe zeigt das Gebot fünf und fünf Karten oder mindestens 16 FL.',
  PWS13:
    'Der Gegner hat geboten, deshalb muss der Eröffner nicht mehr antworten. Das Blatt hat weder Fit noch besondere Länge oder Stärke. Deshalb: Passe.',
  PWN01:
    'Der Partner hat mit dem Negativkontra diese Oberfarbe gezeigt. Vier eigene Karten in {x} ergeben acht Trümpfe, und ab 19 FL reicht es für das Vollspiel.',
  PWN02:
    'Der Partner hat mit dem Negativkontra diese Oberfarbe gezeigt. Der Sprung in {x} zeigt vier Karten und 16 bis 18 FL.',
  PWN03:
    'Der Partner hat mit dem Negativkontra diese Oberfarbe gezeigt. Mit vier Karten in {x} wird sie auf jeden Fall geboten, ohne Zusatzstärke so billig wie möglich.',
  PWN04: `${NT_STOPPED} Mit 18 bis 20 FL reicht es zu den Punkten des Partners für das Vollspiel.`,
  PWN05: `${NT_STOPPED} Der Sprung auf 2 SA zeigt 16 bis 17 FL und lädt zum Vollspiel ein.`,
  PWN06: `${NT_STOPPED} Eine Vierer-Oberfarbe für den Partner fehlt, deshalb beschreibt das billigste Gebot in Sans-Atout das Blatt.`,
  PWN07: `Ab 20 FL reicht es zusammen für das Vollspiel. ${CUE_ASK}`,
  PWN08:
    'Die eigene Farbe ist gut und hat mindestens sechs Karten. Der Sprung zeigt dazu 17 bis 19 FL und lädt zum Vollspiel ein.',
  PWN09:
    'Für die Oberfarbe, die der Partner mit dem Negativkontra zeigt, fehlen vier Karten. Die eigene Farbe hat aber sechs und ist ein guter Trumpf.',
  PWN10:
    'Der Partner hat um ein Gebot gebeten. Seine Oberfarbe passt nicht, deshalb zeigt der Eröffner seine zweite Farbe {x}.',
  PWN11:
    'Der Partner hat um ein Gebot gebeten. Weder seine Oberfarbe noch Sans-Atout noch eine zweite Farbe passen, es bleibt die eigene Fünferfarbe.',
  PWN12:
    'Der Gegner hat geboten, deshalb muss der Eröffner nicht mehr antworten. Ohne Fit und ohne Zusatzstärke überlässt er dem Partner das Wort. Deshalb: Passe.',
  PWH01: `Nach der Hebung des Partners steht die Trumpffarbe fest. ${GAME_ENOUGH.replace('des Eröffners', 'des Partners')} Dafür sind 20 FV nötig.`,
  PWH02:
    'Mit 17 bis 19 FV hängt das Vollspiel davon ab, ob der Partner für seine Hebung gute Karten hat. Das Gebot in der Farbe der Gegner fragt danach.',
  PWH03: `Mit sechs eigenen Trümpfen sind neun da. 3 in der eigenen Farbe ist hier eine Sperre und keine Einladung. ${PREEMPT}`,
  PWH04:
    'Der Partner hat höchstens 10 FV gezeigt, und das eigene Blatt hat höchstens 16 FV. Für ein Vollspiel reicht das nicht. Deshalb: Passe.',
  PWB01: `${NT_STOPPED} Der Partner hat gepasst, trotzdem lohnt sich mit 18 bis 19 FL ein zweites Gebot. Mit weniger hätte der Eröffner 1 SA eröffnet oder gepasst.`,

  // Responder after a conventional overcall
  PK114: `Der Gegner hat so hoch gesperrt, dass unter 4 in der Farbe des Partners kein Platz für eine Einladung bleibt. Mit drei Trümpfen und mindestens 11 FV wird deshalb das Vollspiel geboten. ${OWN_POINTS}`,
  PK501:
    'Der Gegner zeigt beide Unterfarben. 3♣ ist dann als künstliches Gebot vereinbart: Fit für Cœur und mindestens 11 FV. Die einfache Hebung bleibt für schwächere Blätter frei.',
  PK502:
    'Der Gegner zeigt beide Unterfarben. 3♦ ist dann als künstliches Gebot vereinbart: Fit für Pik und mindestens 11 FV. Die einfache Hebung bleibt für schwächere Blätter frei.',
  PK503: `Der Gegner zeigt einen Zweifärber, der Fit für den Partner steht aber fest, und 13 FV sind da. ${GAME_ENOUGH} ${OWN_POINTS}`,
  PK504:
    'Der Gegner zeigt beide Unterfarben. Fünf Karten in der anderen Oberfarbe und 13 FL genügen für ein Gebot, das bis zum Vollspiel forciert.',
  PK505:
    'Der Gegner zeigt einen Zweifärber. Das Kontra sagt: mindestens 10 F, die eigene Seite hat die Mehrheit der Punkte. Oft lässt sich der Gegner bestrafen.',
  PK506: `Der Gegner zeigt einen Zweifärber, der Fit für den Partner steht aber fest. ${SIMPLE_RAISE} ${OWN_POINTS}`,
  PK507:
    'Der Gegner zeigt einen Zweifärber. Für ein Kontra fehlen 10 F, für eine Hebung fehlt der Fit oder die Stärke. Deshalb: Passe.',
  PK601: `Der Gegner hat künstlich gereizt. Fünf Karten in {x} und mindestens 10 FL genügen neben 1 SA für das Vollspiel, deshalb wird bis dorthin forciert. ${OWN_POINTS}`,
  PK602: `Der Gegner hat künstlich gereizt. Neben 1 SA hat die eigene Seite mit 8 F klar die Mehrheit der Punkte. Das Kontra sagt das und hält die Strafe offen. ${OWN_POINTS}`,
  PK603: `Der Gegner hat künstlich gereizt. Eine Fünferfarbe auf der Zweierstufe will nur dort spielen, denn für mehr fehlt die Stärke. ${OWN_POINTS}`,
  PK604:
    'Der Gegner hat künstlich gereizt. Ohne lange Farbe und mit höchstens 7 F gibt es nichts zu zeigen, der Partner hat sein Blatt schon beschrieben. Deshalb: Passe.',
  PKL01: `Ab 10 FL mit vier Karten in der anderen Oberfarbe, aber ohne Stopper in der Farbe der Gegner. ${CUE_ASK}`,
  PKL02: `Ab 10 FL mit vier Karten in der anderen Oberfarbe und mit Stopper. ${LEBENSOHL} Der Umweg zeigt den Stopper.`,
  PKL03: `10 bis 15 FL mit Stopper in der Farbe der Gegner. ${LEBENSOHL} Der Umweg zeigt den Stopper, danach folgt 3 SA.`,
  PKL04:
    'Mit 10 bis 15 FL reicht es neben 1 SA für das Vollspiel. Das direkte 3 SA sagt: kein Stopper in der Farbe der Gegner. Mit Stopper würde erst 2 SA geboten.',
  PKL05: `Das Blatt ist schwach, hat aber eine Farbe mit sechs Karten, die auf der Zweierstufe nicht mehr zu bieten ist. ${LEBENSOHL}`,
  PKL06:
    'Ab 6 FL und mit vier Karten in der anderen Oberfarbe wird kontriert. Das Kontra will nicht bestrafen, es zeigt diese Oberfarbe.',
  PKR01:
    'Der Umweg über 2 SA hat einen Stopper gezeigt. Das Gebot in der Farbe der Gegner fragt nun nach vier Karten in der anderen Oberfarbe.',
  PKR02:
    'Der Umweg über 2 SA hat einen Stopper in der Farbe der Gegner gezeigt. Mit 10 bis 15 FL neben 1 SA reicht es für 3 SA.',
  PKR03:
    'Der Umweg über 2 SA hat ein schwaches Blatt angekündigt. Die lange Farbe ist Treff, und 3♣ ist schon erreicht. Deshalb: Passe.',
  PKR04:
    'Der Umweg über 2 SA hat ein schwaches Blatt angekündigt. Jetzt folgt die lange Farbe, und der Partner soll passen.',
  PK701:
    'Der Partner ist sehr stark. Fünf Karten in {x} mit einer hohen Figur und ein paar Punkte genügen, um bis zum Vollspiel zu forcieren.',
  PK702:
    'Der Partner ist sehr stark, und die Farbe der Gegner ist sicher gestoppt. 2 SA zeigt das mit ein paar Punkten und forciert bis zum Vollspiel.',
  PK703:
    'Der Partner ist sehr stark. Nach dem Eingriff des Gegners zeigt das Kontra ein paar Punkte ohne lange Farbe, damit der Partner beruhigt weiterreizt.',
  PK704:
    'Der Partner ist sehr stark. Nach dem Kontra des Gegners zeigt das Rekontra ein paar Punkte ohne lange Farbe, damit der Partner beruhigt weiterreizt.',
  PK705:
    'Nach dem Eingriff des Gegners muss niemand sofort antworten. Das Passe sagt dem starken Partner: Hier sind kaum Punkte. Er ist noch einmal an der Reihe.',
  PK801: `Der Partner hat schwach eröffnet, der Gegner hat sich eingemischt. Mit 14 F und vier Karten in dessen Farbe wird zur Strafe kontriert. ${OWN_POINTS}`,
};
