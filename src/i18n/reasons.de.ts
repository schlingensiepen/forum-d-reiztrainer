// Sentences that several rules share.
const OWN = 'Das ist eine eigene Festlegung des Trainers.';
const PREEMPT =
  'Mit so wenigen Punkten und so langer Farbe nimmt das hohe Gebot den Gegnern den Platz, sich über ihre Karten zu verständigen.';
const STRONG_CLUBS =
  'Das Gebot ist künstlich und sagt nichts über Treff. Es kündigt ein sehr starkes Blatt an, das der Eröffner beim nächsten Mal beschreibt.';
const PARTNER_UNLIMITED =
  'Der Partner darf nicht passen, denn die Stärke ist nach oben offen und das Vollspiel noch möglich.';
const INVITE_RAISE =
  'Das Vollspiel gelingt nur, wenn der Eröffner mehr als das Minimum hat. Danach fragt die Einladung.';
const SIMPLE_RAISE =
  'Der Partner erfährt, dass die Trumpffarbe gefunden ist, das Blatt aber schwach ist. Er geht nur mit einem deutlich stärkeren Blatt weiter.';
const JUMP_SUIT =
  'Der Sprung zeigt sofort, dass ein Schlemm möglich ist und die Farbe fast allein als Trumpf genügt.';
const GAME_ENOUGH = 'Mit dem Minimum des Eröffners reicht das zusammen für das Vollspiel.';
const DOUBLE_STRONG =
  'Für ein einfaches Farbgebot ist das Blatt zu stark. Der Spieler kontriert deshalb erst und zeigt seine Farbe oder Sans-Atout in der nächsten Runde.';
const OVERCALL_NT =
  'Das entspricht einer Eröffnung mit 1 SA. Der Stopper ist nötig, weil die Gegner ihre Farbe ausspielen werden.';
const TAKEOUT =
  'Das Kontra will nicht bestrafen. Es bittet den Partner, seine beste Farbe unter den übrigen zu nennen.';
const OVERCALL_ONE =
  'Das Gebot zeigt dem Partner, welche Farbe er ausspielen soll, und macht den Gegnern den Kontrakt streitig.';
const CUE_FIT =
  'Mit dem Gebot in der Farbe der Gegner will niemand diese Farbe spielen. Es sagt dem Partner: Fit und ein gutes Blatt, für die einfache Hebung zu stark.';
const CUE_ASK =
  'Mit dem Gebot in der Farbe der Gegner will niemand diese Farbe spielen. Es zeigt Stärke und bittet den Partner, sein Blatt näher zu beschreiben.';
const NEGATIVE_DOUBLE =
  'Das Kontra will nicht bestrafen. Für ein Gebot in der Oberfarbe fehlt Länge oder Stärke, der Partner erfährt so trotzdem von ihr.';
const REDOUBLE =
  'Mit der Eröffnung des Partners hat die eigene Seite die Mehrheit der Punkte. Das Rekontra sagt das und lässt offen, ob selbst gespielt oder der Gegner bestraft wird.';
const PENALTY =
  'Mit der Stärke des Partners zusammen hat die eigene Seite klar die Mehrheit der Punkte. Die Gegner werden ihren Kontrakt kaum erfüllen.';
const NEW_SUIT_AFTER_OVERCALL =
  'Je höher das Gebot, desto mehr Stärke ist nötig. Hier genügt sie: auf der Einerstufe ab 7 FL, auf der Zweierstufe ab 11 FL mit fünf Karten, auf der Dreierstufe ab 13 FL.';
const STOPPERS_FOUND =
  'In jeder Farbe, die der Partner nicht gezeigt hat, ist ein Stopper da. Die Gegner können also keine Farbe durchspielen.';
const FOURTH_SUIT =
  'Drei Farben sind gereizt, und kein anderes Gebot beschreibt das Blatt. Das Gebot in der vierten Farbe ist deshalb eine Frage: Der Partner soll sein Blatt weiter beschreiben, am besten einen Stopper in dieser Farbe zeigen.';
const STOPPER_WALK =
  'Für 3 SA muss jede Farbe gestoppt sein. Das Gebot sagt: Diese Farbe ist sicher, wie steht es mit den anderen? Gezeigt wird immer der billigste Stopper.';
const GAME_NT_PASS_OR_CORRECT =
  'Hat der Partner drei Karten in der Oberfarbe, ist sie der bessere Trumpf und er bietet das Vollspiel dort. Sonst passt er.';
const BOTH_LONG = 'In beiden Oberfarben sind mindestens fünf Karten da.';

/**
 * Reason for each table rule in one to three sentences: what the hand must be like, and why that
 * leads to the call or what the partner learns from it. `{x}` stands for the chosen suit.
 */
export const ruleReasons: Readonly<Record<string, string>> = {
  // Opening
  E01: 'Ab 24 FL genügt das eigene Blatt fast allein für das Vollspiel. 2♦ sagt nichts über Karo, sondern nur: sehr stark, bitte bis zum Vollspiel weiterbieten.',
  E02: `Beide Oberfarben sind mindestens zu fünft und sehr gut, dazu kommen 18 bis 21 F. Dafür ist die Eröffnung 2♣ da. ${STRONG_CLUBS}`,
  E03: `Das Blatt ist gleichmäßig und hat 22 bis 23 FL, zu viel für 2 SA. Deshalb kommt erst 2♣, danach 2 SA. ${STRONG_CLUBS}`,
  E04: `Eine gute Oberfarbe ab sechs Karten, keine zweite lange Farbe und 20 bis 23 FL: Dafür ist die Eröffnung 2♣ da. ${STRONG_CLUBS}`,
  E05: `Eine sehr gute Fünfer-Oberfarbe mit 22 bis 23 FL ist für eine Eröffnung auf der Einerstufe zu stark, denn dort dürfte der Partner passen. Deshalb 2♣. ${STRONG_CLUBS}`,
  E06: `Eine gute Unterfarbe ab sieben Karten mit 20 bis 23 FL ist für eine Eröffnung auf der Einerstufe zu stark, denn dort dürfte der Partner passen. Deshalb 2♣. ${STRONG_CLUBS}`,
  E07: 'Das Blatt ist gleichmäßig, hat 20 bis 21 FL und keine Fünfer-Oberfarbe. 2 SA beschreibt das in einem einzigen Gebot, der Partner muss nur noch addieren.',
  E08: 'Das Blatt ist gleichmäßig, hat 15 bis 17 FL und keine Fünfer-Oberfarbe. 1 SA beschreibt das in einem einzigen Gebot, der Partner muss nur noch addieren.',
  E09: 'Die Unterfarbe ist stehend: Sie bringt ab sieben Karten Stich auf Stich, ohne dass die Gegner drankommen. Außerhalb ist weder Ass noch König da. 3 SA sagt genau das, und der Partner entscheidet, ob seine Stopper für die übrigen Farben genügen.',
  E10: `Die Oberfarbe ist gut und sehr lang, dazu 7 bis 13 F. Deshalb bietet der Eröffner gleich das Vollspiel. ${PREEMPT}`,
  E11: `Die Unterfarbe ist sehr gut und mindestens acht Karten lang, dazu 7 bis 13 F. Deshalb gleich die Fünferstufe. ${PREEMPT}`,
  E12: 'Ab 13 FL (oder 12 F) wird eröffnet, und eine Oberfarbe mit fünf Karten hat Vorrang. Der Partner weiß damit: mindestens fünf Karten in {x}. Schon mit drei eigenen kennt er die Trumpffarbe.',
  E13: 'Die Stärke genügt für eine Eröffnung, aber keine Oberfarbe hat fünf Karten. Dann wird die längere Unterfarbe eröffnet, bei je vier Karten Karo. Eine Vierer-Oberfarbe lässt sich danach noch auf der Einerstufe finden.',
  E14: 'Die Stärke genügt für eine Eröffnung, aber keine Oberfarbe hat fünf Karten. Dann wird die längere Unterfarbe eröffnet, bei je drei Karten Treff. Eine Vierer-Oberfarbe lässt sich danach noch auf der Einerstufe finden.',
  E15: `Eine gute Unterfarbe ab acht Karten, oder sieben und vier Karten in den Unterfarben, dazu nur 4 bis 8 F: Das ist eine Sperreröffnung auf der Viererstufe. ${PREEMPT}`,
  E16: `Eine sehr gute Unterfarbe mit sieben Karten und nur 5 bis 10 F: Das ist eine Sperreröffnung auf der Dreierstufe. ${PREEMPT}`,
  E17: `Eine gute Oberfarbe mit sieben Karten und nur 5 bis 10 F: Das ist eine Sperreröffnung auf der Dreierstufe. ${PREEMPT}`,
  E18: `Eine gute Oberfarbe mit sechs Karten, 6 bis 10 F und höchstens ein Ass: Das ist ein Weak Two, die kleinste Sperreröffnung. ${PREEMPT}`,
  E19: 'Für eine Eröffnung sind 13 FL oder 12 F nötig, und für eine Sperreröffnung fehlt die lange, gute Farbe. Wer jetzt bietet, verspricht dem Partner Stärke, die nicht da ist. Deshalb: Passe.',

  // First answer to one of a major
  A1M01:
    'Die Farbe passt zwar, aber mit weniger als 6 FV ist das Vollspiel selbst dann kaum möglich, wenn der Partner stark ist. Ein Gebot würde ihn nur höher treiben.',
  A1M02:
    'Mit weniger als 6 FL ist das Vollspiel fast ausgeschlossen. Jedes Gebot würde mindestens 6 FL versprechen und den Partner zu hoch treiben.',
  A1M03: `Mindestens drei Karten beim Partner und fünf beim Eröffner ergeben acht Trümpfe, dazu kommen 13 bis 14 FV. ${GAME_ENOUGH}`,
  A1M04: `Die Trumpffarbe steht fest, dazu kommen 11 bis 12 FV. ${INVITE_RAISE}`,
  A1M05: `Mit drei Karten sind acht gemeinsame Trümpfe sicher, dazu kommen 6 bis 10 FV. ${SIMPLE_RAISE}`,
  A1M06: `Ab 18 FL, eine sehr gute Sechserfarbe und kein Fit für den Partner: neue Farbe im Sprung. ${JUMP_SUIT}`,
  A1M07: `Das Blatt ist gleichmäßig mit 13 bis 14 FL, hat Stopper in den übrigen Farben und keine Vierer-Oberfarbe, die noch zu zeigen wäre. ${GAME_ENOUGH}`,
  A1M08:
    'Das Blatt ist gleichmäßig mit 11 bis 12 FL und hat Stopper in den übrigen Farben. Für 3 SA fehlt noch etwas. Der Eröffner geht weiter, wenn er mehr als das Minimum hat.',
  A1M09: `Vier Piks und 6 FL genügen, um Pik auf der Einerstufe zu zeigen. So lässt sich ein Fit in der zweiten Oberfarbe finden. ${PARTNER_UNLIMITED}`,
  A1M10:
    'Ab 11 FL und mit mindestens fünf Cœurs zeigt 2♥ die zweite Oberfarbe. Die Reizung geht danach sicher weiter: Der Partner muss bieten, und auch der Antwortende verspricht noch ein Gebot.',
  A1M11:
    'Ab 11 FL lohnt sich eine neue Farbe auf der Zweierstufe, hier mit mindestens vier Karten. Die Reizung geht danach sicher weiter: Der Partner muss bieten, und auch der Antwortende verspricht noch ein Gebot.',
  A1M12:
    'Mit 6 bis 10 FL darf der Antwortende nicht passen, denn der Eröffner kann noch stark sein. Einen Fit gibt es nicht, und eine neue Farbe auf der Zweierstufe würde 11 FL versprechen. So bleibt 1 SA. Das Blatt muss dafür nicht gleichmäßig sein.',
  A1M13: `Mit Fit und 15 bis 19 FV würde der Antwortende gern erst eine eigene Farbe zeigen, er hat aber keine passende. Deshalb bietet er gleich das Vollspiel. ${OWN}`,

  // First answer to one of a minor
  A1m01: `Ab 18 FL und mit einer sehr guten Sechserfarbe: neue Farbe im Sprung. ${JUMP_SUIT}`,
  A1m02: `Eine gute Farbe mit sieben Karten, aber nur 4 bis 8 F: Der doppelte Sprung auf die Dreierstufe ist eine Sperre. ${PREEMPT}`,
  A1m03: `Das Blatt ist gleichmäßig mit 13 bis 14 FL, hat Stopper in den übrigen Farben und keine Vierer-Oberfarbe. ${GAME_ENOUGH}`,
  A1m04:
    'Das Blatt ist gleichmäßig mit 11 bis 12 FL, hat Stopper in den übrigen Farben und keine Vierer-Oberfarbe. Für 3 SA fehlt noch etwas. Der Eröffner geht weiter, wenn er mehr als das Minimum hat.',
  A1m05: `Vier Karten in einer Oberfarbe und 6 FL genügen, um sie auf der Einerstufe zu zeigen. Der Fit in einer Oberfarbe wird zuerst gesucht, weil das Vollspiel dort nur zehn Stiche braucht. ${PARTNER_UNLIMITED}`,
  A1m06:
    'Mindestens fünf Karten in der Unterfarbe des Partners, keine Vierer-Oberfarbe und 11 bis 12 FV: Die Hebung auf die Dreierstufe lädt zum Vollspiel ein. Meist wird daraus 3 SA, denn fünf in Unterfarbe braucht elf Stiche.',
  A1m07: `Die Unterfarbe des Partners passt, eine Vierer-Oberfarbe ist nicht da, die Stärke liegt bei 6 bis 10 FV. ${SIMPLE_RAISE}`,
  A1m08: `Ab 6 FL und mit mindestens vier Karos wird Karo auf der Einerstufe gezeigt, wenn keine Oberfarbe Vorrang hat. ${PARTNER_UNLIMITED}`,
  A1m09:
    'Ab 11 FL und mit mindestens vier Treffs lohnt sich die neue Farbe auf der Zweierstufe. Die Reizung geht danach sicher weiter: Der Partner muss bieten, und auch der Antwortende verspricht noch ein Gebot.',
  A1m10:
    'Mit 6 bis 10 FL darf der Antwortende nicht passen, denn der Eröffner kann noch stark sein. Eine Vierer-Oberfarbe oder eine Hebung kann er nicht zeigen. So bleibt 1 SA.',
  A1m11:
    'Mit weniger als 6 FL ist das Vollspiel fast ausgeschlossen. Jedes Gebot würde mindestens 6 FL versprechen und den Partner zu hoch treiben.',
  A1m12: `Ab 13 FL reicht es zusammen für ein Vollspiel, und kein anderes Gebot passt. 3 SA braucht nur neun Stiche. ${OWN}`,
  A1m13: `Mit 11 bis 12 FL ist das Vollspiel möglich, aber nicht sicher, und kein anderes Gebot passt. 2 SA überlässt dem Eröffner die Entscheidung. ${OWN}`,

  // After a weak two
  AWT7: 'Ab 17 FL, gleichmäßig und mit Stoppern in allen übrigen Farben sind neun Stiche ohne Trumpf wahrscheinlicher als zehn mit Trumpf. 3 SA ist als Endkontrakt gemeint, der Partner passt.',
  AWT1: 'Der Partner hat sechs Karten in der Farbe und 6 bis 10 F gezeigt. Dieses Blatt ist stark genug, um damit das Vollspiel zu gewinnen. Es ist keine Sperre.',
  AWT2: 'Das Vollspiel hängt davon ab, wie gut der Weak Two des Partners ist. 2 SA fragt danach. Mit Maximum geht er ins Vollspiel, mit Minimum zurück in seine Farbe.',
  AWT3: 'Vier eigene und sechs Trümpfe beim Partner sind zusammen zehn, das eigene Blatt ist aber schwach. Also gehört das Vollspiel vermutlich den Gegnern. Das hohe Gebot nimmt ihnen den Platz, es zu finden.',
  AWT4: 'Mit drei eigenen Trümpfen sind neun gemeinsame sicher. Die Hebung nimmt den Gegnern weiteren Platz. Sie ist keine Einladung, der Partner passt.',
  AWT6: 'Für die Farbe des Partners fehlen Trümpfe, eine eigene lange Farbe und mindestens 16 FL sind aber da. Die neue Farbe ist forcierend: Der Partner muss sagen, ob sie ihm passt.',
  AWT5: 'Der Partner hat höchstens 10 F. Ohne Fit oder ohne ein starkes eigenes Blatt reicht es nicht für ein Vollspiel, und höher zu bieten wäre nur riskanter.',
  WWT1: 'Der Partner hat gefragt, wie gut der Weak Two ist. 9 bis 10 F sind das Maximum, deshalb wird das Vollspiel geboten.',
  WWT2: 'Der Partner hat gefragt, wie gut der Weak Two ist. 6 bis 8 F sind das Minimum. Die Rückkehr in die eigene Farbe sagt das, und der Partner darf passen.',

  // After three no-trump
  A3N1: 'Der Partner bringt eine stehende Unterfarbe mit, aber außen kein Ass und keinen König. Stopper in beiden Oberfarben und in der anderen Unterfarbe schließen diese Lücken, also werden 3 SA gespielt.',
  A3N2: 'Außerhalb der langen Farbe des Partners fehlt ein Stopper, dort könnten die Gegner zu viele Stiche machen. 4♣ heißt: Spiel deine Unterfarbe. Der Partner passt mit Treff und bietet mit Karo 4♦.',
  W3N1: 'Der Partner will in der langen Unterfarbe spielen und hat dafür vorsorglich 4♣ geboten. Die lange Farbe ist Treff, also ist der richtige Kontrakt schon erreicht.',
  W3N2: 'Der Partner will in der langen Unterfarbe spielen und hat dafür vorsorglich 4♣ geboten. Die lange Farbe ist Karo, deshalb wird auf 4♦ ausgebessert.',

  // Opener after a new suit at the one level
  W1a01:
    'Der Partner hat mindestens vier Karten in seiner Oberfarbe, mit vier eigenen sind acht Trümpfe da. Ab 20 FV genügen schon seine mindestens 6 Punkte für das Vollspiel.',
  W1a02:
    'Der Partner hat mindestens vier Karten in seiner Oberfarbe, mit vier eigenen sind acht Trümpfe da. 17 bis 19 FV sind mehr als das Minimum. Der Sprung zeigt das und lädt zum Vollspiel ein.',
  W1a03:
    'Der Partner hat mindestens vier Karten in seiner Oberfarbe, mit vier eigenen sind acht Trümpfe da. Bis 16 FV genügt die einfache Hebung. Sie sagt: Fit, aber keine Zusatzstärke.',
  W1a04:
    'Eine Vierer-Oberfarbe wird gezeigt, solange das auf der Einerstufe geht. Hat der Partner dort ebenfalls vier Karten, ist die Trumpffarbe gefunden.',
  W1a05:
    'Das Blatt ist gleichmäßig mit 19 bis 21 FL. Nach der Antwort 1♠ auf 1♥ hat der Partner mindestens 6 Punkte, das reicht zusammen für 3 SA.',
  W1a06:
    'Das Blatt ist gleichmäßig mit 16 bis 18 FL, also stärker als das Minimum. Nach der Antwort 1♠ auf 1♥ lädt 2 SA zu 3 SA ein, falls der Partner mehr als seine 6 Punkte hat.',
  W1a07:
    'Das Blatt ist gleichmäßig mit 18 bis 19 FL und war damit für die Eröffnung 1 SA zu stark. Der Sprung auf 2 SA zeigt genau diese Stärke. Mit etwas mehr als dem Minimum geht der Partner auf 3 SA.',
  W1a08:
    'Das Blatt ist gleichmäßig, aber für die Eröffnung 1 SA war es zu schwach. Das Gebot 1 SA zeigt jetzt genau das, und der Partner weiß: kein Vollspiel ohne eigene gute Karten.',
  W1a09:
    'Eine lange Farbe, keine zweite und 17 bis 19 FL: Die Wiederholung im Sprung zeigt sechs Karten und Zusatzstärke. Der Partner geht ins Vollspiel, wenn er etwas mehr als das Minimum hat.',
  W1a10:
    'Nur eine lange Farbe und höchstens 16 FL: Die einfache Wiederholung sagt, dass keine zweite Farbe und keine Zusatzstärke da ist. Der Partner darf passen.',
  W1a11:
    'Mit 20 bis 23 FL reicht es auch dann für ein Vollspiel, wenn der Partner nur seine 6 Punkte hat. Der Sprung in die zweite Farbe sagt das. Bis dahin darf niemand passen.',
  W1a12:
    'Die zweite Farbe liegt unter der Eröffnungsfarbe. Der Partner kann also auf der Zweierstufe zur ersten zurückkehren. Deshalb genügt dafür auch ein normales Blatt, bis 19 FL.',
  W1a13:
    'Die zweite Farbe liegt über der Eröffnungsfarbe. Will der Partner zur ersten zurück, muss er auf die Dreierstufe. Das ist nur mit Zusatzstärke sicher. Deshalb zeigt das Gebot mindestens 17 FL, und der Partner muss weiterbieten.',
  W1a16:
    'Die zweite Farbe läge über der Eröffnungsfarbe und würde mindestens 17 FL versprechen, die fehlen. Mit Verteilung 5-4-2-2, höchstens 14 FL und einer hohen Figur im ungereizten Double beschreibt 1 SA das Blatt am besten.',
  W1a14:
    'Die zweite Farbe läge über der Eröffnungsfarbe und würde mindestens 17 FL versprechen, die fehlen. Deshalb wird die Eröffnungsfarbe wiederholt, auch wenn sie nur fünf Karten hat.',
  W1a15:
    'Mit höchstens 16 FL ist keine Zusatzstärke zu zeigen, und weder Hebung noch zweite Farbe passen. 1 SA hält die Reizung niedrig und sagt dem Partner: normale Eröffnung.',

  // Opener after 1NT
  W1b01:
    'Der Partner hat mit 1 SA 6 bis 10 FL gezeigt. Mit einem gleichmäßigen Blatt ab 19 FL sind zusammen mindestens 25 da, das genügt für 3 SA.',
  W1b02:
    'Der Partner hat mit 1 SA 6 bis 10 FL gezeigt. Mit 16 bis 18 FL reicht es für 3 SA nur, wenn er im oberen Bereich liegt. 2 SA fragt danach.',
  W1b03:
    'Der Partner hat mit 1 SA höchstens 10 FL gezeigt. Mit einem gleichmäßigen Blatt bis 15 FL sind höchstens 25 Punkte zusammen da, und das auch nur im besten Fall. 1 SA ist der richtige Endkontrakt.',
  W1b04:
    'Sechs Karten in der Eröffnungsfarbe und 17 bis 19 FL: Der Sprung zeigt beides. Der Partner geht ins Vollspiel, wenn sein 1 SA eher stark war.',
  W1b05:
    'Mit 20 bis 23 FL reicht es zusammen mit den mindestens 6 FL des Partners für ein Vollspiel. Der Sprung in die zweite Farbe zeigt diese Stärke und die Verteilung.',
  W1b06:
    'Die zweite Farbe ist auf der Zweierstufe zu zeigen, ohne dass der Partner höher muss. Er passt oder kehrt in die erste Farbe zurück, je nachdem, wo mehr Trümpfe liegen.',
  W1b07:
    'Die zweite Farbe liegt über der Eröffnungsfarbe. Will der Partner zur ersten zurück, muss er auf die Dreierstufe. Deshalb zeigt das Gebot mindestens 17 FL.',
  W1b08:
    'Der Partner hat keinen Fit gezeigt. Wer die Eröffnungsfarbe jetzt trotzdem wiederholt, muss sechs Karten haben. Mit Trümpfen ist der Teilkontrakt dann sicherer als 1 SA.',
  W1b11:
    'Eine Wiederholung nach 1 SA zeigt sonst sechs Karten. Treff ist die Ausnahme, fünf genügen: Der Partner hat keine Vierer-Oberfarbe und mit 1 SA auch Karo verneint, also hat er wahrscheinlich Treffs.',
  W1b09:
    'Weder eine zweite Farbe noch die Wiederholung der ersten lässt sich richtig bieten. Das Vollspiel ist unwahrscheinlich, deshalb bleibt es bei 1 SA.',
  W1b10: `Ab 20 FL reicht es zusammen mit den mindestens 6 FL des Partners für das Vollspiel, und kein anderes Gebot passt. ${OWN}`,

  // Opener after 2NT
  W1c01:
    'Der Partner hat mit 2 SA 11 bis 12 FL gezeigt und eingeladen. Ab 14 FL reicht es. Mit sechs Karten in einer Oberfarbe ist sie als Trumpf besser als Sans-Atout.',
  W1c02:
    'Der Partner hat mit 2 SA eingeladen, aber das Blatt ist nur eine Minimum-Eröffnung. Mit einer Sechserfarbe ist der Teilkontrakt in dieser Farbe sicherer als 2 SA. Der Partner passt.',
  W1c03:
    'Ab 14 FL reicht es für das Vollspiel, aber das Blatt ist ungleichmäßig. Die zweite Farbe zeigt das, damit der Partner zwischen Farbkontrakt und 3 SA wählen kann. Er darf nicht passen.',
  W1c04:
    'Der Partner hat mit 2 SA 11 bis 12 FL gezeigt. Mit mindestens 14 FL sind zusammen mindestens 25 da, das genügt für 3 SA.',
  W1c05:
    'Der Partner hat mit 2 SA eingeladen und braucht dafür mehr als das Minimum. Das fehlt, deshalb bleibt es bei 2 SA.',

  // Opener after a raise
  W1d01:
    'Der Partner hat mit der Hebung Fit und 6 bis 10 FV gezeigt. Ab 20 FV sind zusammen mindestens 26 da, das genügt für das Vollspiel in Oberfarbe.',
  W1d02:
    'Der Partner hat mit der Hebung Fit und 6 bis 10 FV gezeigt. Mit 17 bis 19 FV reicht es zum Vollspiel nur, wenn er im oberen Bereich liegt. Das Gebot auf der Dreierstufe fragt danach.',
  W1d03:
    'Der Partner hat mit der Hebung höchstens 10 FV gezeigt. Mit höchstens 16 FV reicht das zusammen nur im günstigsten Fall für das Vollspiel. Der Teilkontrakt genügt.',

  // Opener after a new suit at the two level
  W1e12:
    'Mindestens fünf Karten in der eigenen und fünf in der Unterfarbe des Partners, dazu ab 20 FV: Mit so vielen Trümpfen und so viel Stärke ist ein Schlemm wahrscheinlich. Die Hebung auf die Viererstufe zeigt das.',
  W1e01:
    'Der Partner hat mindestens fünf Cœurs und mindestens 11 FL. Mit vier eigenen Cœurs ist der Fit sicher, und auch mit Minimum reicht es für das Vollspiel. 4♥ sagt: keine Zusatzstärke.',
  W1e02:
    'Der Partner hat mindestens fünf Cœurs, also ist der Fit sicher. 3♥ zeigt drei Cœurs, oder vier mit mehr als dem Minimum. Das sparsame Gebot lässt Platz, falls ein Schlemm möglich ist.',
  W1e03:
    'Das Blatt ist gleichmäßig mit 18 bis 21 FL, und der Partner hat mindestens 11 FL. Für 3 SA reicht das sicher. Der Sprung zeigt dem Partner, dass sogar mehr möglich sein kann.',
  W1e04:
    'Das Blatt ist gleichmäßig mit 15 bis 17 FL. Zusammen mit den mindestens 11 FL des Partners ist genug für das Vollspiel da. 2 SA beschreibt das Blatt und lässt Platz, den besten Kontrakt zu suchen.',
  W1e05:
    'Nach der Antwort 2♣ auf 1♦ zeigt 2 SA ein gleichmäßiges Blatt bis 14 FL, also eine normale Eröffnung ohne Zusatzstärke.',
  W1e06:
    'Mit 20 bis 23 FL ist das Vollspiel sicher und ein Schlemm möglich, denn der Partner hat mindestens 11 FL. Der Sprung in die zweite Farbe zeigt das sofort.',
  W1e07:
    'Die zweite Farbe ist unter der Eröffnungsfarbe zu zeigen. Das kostet keinen Platz und verspricht deshalb keine Zusatzstärke, bis 19 FL ist alles möglich.',
  W1e08:
    'Die zweite Farbe ist nur zu zeigen, indem die Reizung höher steigt. Dafür braucht es Zusatzstärke, hier 17 bis 23 FL.',
  W1e09:
    'Vier Karten in der Unterfarbe des Partners: Mit der Hebung kennt er die Trumpffarbe. Passen darf er nicht, denn zusammen ist ein Vollspiel möglich, oft 3 SA.',
  W1e10:
    'Eine gute lange Farbe, keine zweite und 17 bis 19 FL: Der Sprung zeigt, dass die Farbe auch ohne viel Hilfe als Trumpf taugt und Zusatzstärke da ist.',
  W1e11:
    'Mit höchstens 16 FL ist keine Zusatzstärke zu zeigen, und kein anderes Gebot passt. Der Eröffner muss aber bieten. Er wiederholt die Eröffnungsfarbe, ohne dass sie deshalb länger sein muss.',

  // Opener after a raise in a minor
  W1f1: `Mit 19 FL reicht es auch dann für 3 SA, wenn der Partner nur 6 Punkte hat. ${STOPPERS_FOUND}`,
  W1f2: `Der Partner hat 11 bis 12 Punkte gezeigt, ab 14 FL reicht es zusammen für 3 SA. ${STOPPERS_FOUND}`,
  W1f3: `Nach der Hebung in Unterfarbe ist 3 SA das Ziel, weil es nur neun Stiche braucht. Die Stärke könnte genügen. ${STOPPER_WALK}`,
  W1f4: `Nach der Hebung in Unterfarbe ist 3 SA das Ziel, weil es nur neun Stiche braucht. Die Stärke genügt. ${STOPPER_WALK}`,
  W1f5: 'Zusammen fehlen Punkte für 3 SA, und fünf in Unterfarbe bräuchte sogar elf Stiche. Der Teilkontrakt mit sicherem Fit genügt.',

  // Opener after the artificial new minor
  WNU1: 'Der Partner hat mit der Unterfarbe künstlich gefragt, ob drei Karten für seine Fünfer-Oberfarbe da sind. Sie sind da, und das Blatt ist stärker als das Minimum. Deshalb die Dreierstufe.',
  WNU2: 'Der Partner hat mit der Unterfarbe künstlich gefragt, ob drei Karten für seine Fünfer-Oberfarbe da sind. Sie sind da, aber das Blatt ist nur Minimum. Deshalb die Zweierstufe.',
  WNU3: 'Der Partner hat mit der Unterfarbe künstlich nach Oberfarben gefragt. Drei Karten in seiner Farbe fehlen, dafür sind vier Cœurs da. Die Dreierstufe zeigt mehr als das Minimum.',
  WNU4: 'Der Partner hat mit der Unterfarbe künstlich nach Oberfarben gefragt. Drei Karten in seiner Farbe fehlen, dafür sind vier Cœurs da. Die Zweierstufe zeigt das Minimum.',
  WNU5: 'Der Partner hat mit der Unterfarbe künstlich nach Oberfarben gefragt. Dort passt nichts, das Blatt ist aber stärker als das Minimum. Zusammen reicht das für 3 SA.',
  WNU6: 'Der Partner hat mit der Unterfarbe künstlich nach Oberfarben gefragt. Dort passt nichts, und das Blatt ist nur Minimum. 2 SA sagt beides.',

  // Opener after the fourth suit
  W4F1: 'Der Partner hat mit der vierten Farbe nach mehr Beschreibung gefragt. Drei Karten in seiner Oberfarbe sind die wichtigste Auskunft: Hat er dort fünf, ist der Fit gefunden.',
  W4F2: 'Der Partner hat mit der vierten Farbe vor allem nach einem Stopper dort gefragt. Er ist da, und mit mindestens 14 FL reicht es für 3 SA.',
  W4F3: 'Der Partner hat mit der vierten Farbe vor allem nach einem Stopper dort gefragt. Er ist da, aber das Blatt ist nur Minimum. Sans-Atout auf der niedrigsten Stufe sagt beides.',
  W4F4: 'Der Partner hat mit der vierten Farbe nach mehr Beschreibung gefragt. Die Wiederholung der zweiten Farbe zeigt dort eine fünfte Karte.',
  W4F5: 'Der Partner hat mit der vierten Farbe gefragt, aber weder Fit noch Stopper noch eine fünfte Karte in der zweiten Farbe ist da. Dann bleibt nur die Eröffnungsfarbe, so niedrig wie möglich.',

  // Opener when the opponents have come in and the others have passed
  WB1: 'Der Partner hat gepasst, kann aber trotzdem Punkte haben. In der Gegnerfarbe sind nur wenige eigene Karten. Das Kontra bittet ihn, eine Farbe zu nennen, statt den Gegnern den billigen Kontrakt zu lassen.',
  WB2: 'Mit einer guten Sechserfarbe lohnt es sich, noch einmal zu bieten, statt den Gegnern den billigen Kontrakt zu lassen. Der Partner ist danach nicht verpflichtet.',
  WB3: 'Die zweite Farbe gibt dem Partner die Wahl zwischen zwei Trumpffarben. Das ist besser, als den Gegnern den billigen Kontrakt zu lassen.',
  WB4: 'Der Partner hat gepasst, und das eigene Blatt hat weder Zusatzstärke noch die passende Verteilung. Ein weiteres Gebot wäre riskanter, als gegen den Kontrakt der Gegner zu spielen.',

  // Responder's second bid
  R104: 'Der Partner hat gehoben, die Trumpffarbe steht also fest. Mit 11 bis 12 FV reicht es zum Vollspiel nur, wenn er mehr als das Minimum hat. Das Gebot auf der Dreierstufe fragt danach.',
  R117: 'Der Partner hat gehoben, die Trumpffarbe steht also fest. Mit 13 bis 16 FV reicht es auch gegenüber einer Minimum-Eröffnung für das Vollspiel.',
  R119: 'Der Partner hat eine Oberfarbe als zweite Farbe gezeigt, mit vier eigenen Karten sind acht Trümpfe da. 13 bis 16 FV reichen gegenüber einer Eröffnung für das Vollspiel.',
  R120: 'Der Partner hat eine Oberfarbe als zweite Farbe gezeigt, mit vier eigenen Karten sind acht Trümpfe da. Bei 11 bis 12 FV hängt das Vollspiel davon ab, ob er mehr als das Minimum hat. Danach fragt die Einladung.',
  R101: 'Eine gute Sechserfarbe und 11 bis 12 FL: Der Sprung zeigt beides. Der Partner geht mit mehr als dem Minimum ins Vollspiel, sonst passt er.',
  R121: 'Mit sechs Karten in der Oberfarbe genügen beim Partner schon zwei für acht Trümpfe. 13 bis 16 FL reichen gegenüber einer Eröffnung für das Vollspiel.',
  R105: 'Mit fünf Karten in der Oberfarbe und ab 11 FL ist zu klären, ob der Partner dort drei Karten hat. Das Gebot in einer neuen Unterfarbe fragt danach. Es ist künstlich und sagt nichts über die Unterfarbe.',
  R106: 'Fünf Piks und vier Cœurs, aber höchstens 10 FL: 2♥ bietet dem Partner beide Oberfarben an. Er passt mit mehr Cœurs oder geht auf 2♠. Ein Vollspiel ist nicht in Sicht.',
  R109: 'Die Unterfarbe des Partners passt gut, und ab 13 FL reicht es für ein Vollspiel. Der Sprung sagt das. Bis zum Vollspiel darf niemand passen, oft wird es 3 SA.',
  R116: 'Drei Farben sind schon gereizt. Auf höherer Stufe wäre die vierte nur eine Frage, auf der Einerstufe ist sie aber echt gemeint: mindestens vier Piks. Der Partner muss weiterbieten.',
  R112: 'Ab 11 FL lohnt es sich, eine weitere echte Farbe zu zeigen, auf der Dreierstufe ab 13 FL. Der Partner muss weiterbieten, weil das Vollspiel möglich ist und der beste Kontrakt noch gesucht wird.',
  R107: 'Der Partner hat mit 1 SA mindestens 12 FL gezeigt. Mit 13 bis 15 FL sind zusammen mindestens 25 da, das genügt für 3 SA.',
  R108: 'Der Partner hat mit 1 SA eine normale Eröffnung ohne Zusatzstärke gezeigt. Mit 11 bis 12 FL reicht es für 3 SA nur, wenn er mehr als das Minimum hat. 2 SA fragt danach.',
  R110: 'Ein Fit in Oberfarbe ist nicht da, die ungereizten Farben sind aber gestoppt. 13 bis 15 FL reichen gegenüber einer Eröffnung für 3 SA.',
  R111: 'Ein Fit in Oberfarbe ist nicht da, die ungereizten Farben sind aber gestoppt. Mit 11 bis 12 FL reicht es für 3 SA nur, wenn der Partner mehr als das Minimum hat. 2 SA fragt danach.',
  R113: FOURTH_SUIT,
  R102: 'Mit sechs eigenen Karten taugt die Farbe als Trumpf, auch wenn der Partner nur zwei hat. Mit 6 bis 10 FL ist kein Vollspiel in Sicht. Die einfache Wiederholung sagt das, und der Partner darf passen.',
  R103: 'Mit 6 bis 10 FL und ohne Fit ist kein Vollspiel in Sicht. 1 SA ist dann der niedrigste vernünftige Kontrakt, und der Partner darf passen.',
  R115: 'Der Partner hat zwei Farben gezeigt und muss wissen, welche besser passt. Hier ist es die erste. Die Rückkehr dorthin wählt nur den Trumpf. Sie verspricht keinen echten Fit und keine Stärke.',
  R118: 'Mit höchstens 10 FL ist kein Vollspiel in Sicht, und der Partner hat keine Zusatzstärke gezeigt. Kein Gebot würde den Kontrakt verbessern, also Passe.',

  // Responder after opener has shown extra strength
  R1S1: 'Der Partner hat Zusatzstärke gezeigt, deshalb geht die Reizung weiter. Die Wiederholung der Oberfarbe zeigt eine fünfte Karte. Hat er drei dort, ist die Trumpffarbe gefunden.',
  R1S2: 'Der Partner hat Zusatzstärke gezeigt, deshalb geht die Reizung weiter. Die Hebung seiner Unterfarbe sagt: Fit gefunden. Es bleibt noch Platz, um 3 SA zu erreichen.',
  R1S3: 'Der Partner hat mit dem Sprung Fit und Zusatzstärke gezeigt und eingeladen. Zusammen reicht es, also wird das Vollspiel geboten.',
  R1S4: 'Der Partner hat mit 2 SA ein gleichmäßiges Blatt mit Zusatzstärke gezeigt und eingeladen. Zusammen reicht es, also 3 SA.',

  // Responder after having bid 1NT
  R1N1: 'Das erste 1 SA hat die Stärke schon auf höchstens 10 FL begrenzt. Der Partner weiß also, dass die neue Farbe nur eine lange Farbe zum Spielen zeigt, und darf passen.',
  R1N2: 'Der Partner hat zwei Farben gezeigt und muss wissen, welche besser passt. Seine erste Farbe hat er meist länger. Weil dort nicht weniger eigene Karten liegen, ist sie der bessere Trumpf.',
  R1N3: 'Der Partner hat zwei Farben zur Wahl gestellt. Die zweite passt besser, und ein Vollspiel ist mit höchstens 10 FL nicht in Sicht. Deshalb: Passe.',

  // Responder after a new suit at the two level
  R201: 'Der Fit ist da, und ab 16 FV gegenüber einer Eröffnung ist mehr als das Vollspiel möglich. Der Sprung auf die Dreierstufe zeigt dieses Interesse und lässt Platz, den Schlemm zu prüfen.',
  R202: 'Der Fit in der Oberfarbe ist da, und nach dem Gebot auf der Zweierstufe ist genug Stärke für das Vollspiel bekannt. Für einen Schlemm reicht es nicht, oder er lässt sich auf der Dreierstufe nicht mehr anzeigen. Deshalb gleich das Vollspiel.',
  R203: 'Ein Fit in Oberfarbe ist nicht da, die ungereizten Farben sind aber gestoppt. 13 bis 15 FL reichen gegenüber einer Eröffnung für 3 SA.',
  R208: 'Der Partner hat mit 2 SA ein gleichmäßiges Blatt gezeigt. Zusammen reichen die Punkte für das Vollspiel, und ein Fit in Oberfarbe ist nicht da. Deshalb 3 SA.',
  R204: 'Ein Fit in Oberfarbe ist nicht da, die ungereizten Farben sind aber gestoppt. 11 bis 12 FL hat das Gebot auf der Zweierstufe schon versprochen, mehr ist nicht da. Der Partner darf passen.',
  R205: 'Mit sechs eigenen Karten taugt die Farbe als Trumpf. 11 bis 12 FL hat das Gebot auf der Zweierstufe schon versprochen, mehr ist nicht da. Der Partner darf passen.',
  R206: 'Zwei Karten in der Farbe des Eröffners genügen, weil er dort mindestens fünf hat. Mit 11 bis 12 FL ist keine Zusatzstärke zu zeigen, deshalb die Rückkehr auf niedriger Stufe.',
  R207: FOURTH_SUIT,

  // Responder after opener has shown a stopper
  R1f1: 'Der Partner hat einen Stopper gezeigt und nach den übrigen gefragt. Die fehlenden Farben sind gestoppt, damit ist jede Farbe sicher und 3 SA der richtige Kontrakt.',
  R1f2: 'Der Partner sucht 3 SA. Es fehlt aber ein Stopper oder die Stärke. Die Rückkehr in die gemeinsame Unterfarbe ist der sichere Kontrakt.',

  // Answers to 1NT
  A1N01: `${BOTH_LONG} Mit höchstens 8 FV ist kein Vollspiel in Sicht, aber mit einer langen Farbe als Trumpf spielt sich das schwache Blatt besser als in Sans-Atout. Das Gebot in Cœur zeigt Pik an, der Partner bietet Pik, danach folgt Passe.`,
  A1N02: `${BOTH_LONG} Bei 9 bis 10 FV hängt das Vollspiel davon ab, ob der Partner das Maximum hat. Erst zeigt das Gebot in Karo die Cœurs an, danach zeigt 2♠ die zweite Farbe und lädt ein.`,
  A1N03: `${BOTH_LONG} Zusammen mit der Stärke des Partners reicht es für das Vollspiel. Sein Blatt ist gleichmäßig, also hat er in einer der beiden Farben mindestens drei Karten. 4♦ bittet ihn, diese auszuwählen.`,
  A1N04: `${BOTH_LONG} Ab 14 FV ist sogar ein Schlemm denkbar. Deshalb zeigt der Antwortende beide Farben nacheinander, erst Pik über den Transfer, dann Cœur.`,
  A1N05:
    'Eine Oberfarbe mit genau vier Karten und genug Stärke, um das Vollspiel wenigstens zu versuchen: Das Gebot in Treff heißt Stayman. Es ist künstlich und fragt den Partner nach einer Vierer-Oberfarbe. Hat er dieselbe, sind acht Trümpfe gefunden.',
  A1N06:
    'Mit mindestens fünf Cœurs bietet der Antwortende die Farbe darunter, also Karo. Der Partner bietet darauf Cœur. Dieser Transfer macht ihn zum Alleinspieler, und seine starken Karten bleiben verdeckt. Er geht mit jeder Stärke, denn danach kann der Antwortende passen oder weiterbieten.',
  A1N07:
    'Mit mindestens fünf Piks bietet der Antwortende die Farbe darunter, also Cœur. Der Partner bietet darauf Pik. Dieser Transfer macht ihn zum Alleinspieler, und seine starken Karten bleiben verdeckt. Er geht mit jeder Stärke, denn danach kann der Antwortende passen oder weiterbieten.',
  A1N08:
    'Eine gute Unterfarbe mit sechs Karten und ab 15 FL: Zusammen mit der Stärke, die der Partner mit 1 SA gezeigt hat, ist ein Schlemm möglich. Der Sprung auf die Dreierstufe zeigt die Farbe und dieses Interesse.',
  A1N09:
    'Für 6 SA sind zusammen etwa 33 Punkte nötig. Die sind nur da, wenn der Partner am oberen Ende seiner Spanne liegt. Das Gebot fragt danach: Mit Maximum bietet er den Schlemm, mit Minimum passt er.',
  A1N10:
    'Die Punkte, die der Partner mit seinem Sans-Atout-Gebot mindestens hat, ergeben mit den eigenen sicher 25. Eine Oberfarbe ist nicht zu suchen, und für einen Schlemm fehlen Punkte. Also direkt 3 SA.',
  A1N11:
    'Für 3 SA sind zusammen 25 Punkte nötig. Das reicht nur, wenn der Partner am oberen Ende der Spanne liegt, die er mit 1 SA gezeigt hat. 2 SA fragt danach.',
  A1N12:
    'Der Partner hat seine Stärke mit Sans-Atout genau gezeigt. Auch wenn er das Maximum hat, fehlen zusammen Punkte für das Vollspiel, und eine Fünfer-Oberfarbe für den Transfer ist nicht da. Deshalb bleibt es bei diesem Kontrakt.',
  STAY1: 'Der Partner hat mit Stayman nach Vierer-Oberfarben gefragt. Hier sind beide zu viert da.',
  STAY2:
    'Der Partner hat mit Stayman nach Vierer-Oberfarben gefragt. Die Antwort zeigt vier Cœurs und verneint vier Piks.',
  STAY3:
    'Der Partner hat mit Stayman nach Vierer-Oberfarben gefragt. Die Antwort zeigt vier Piks und verneint vier Cœurs.',
  STAY4:
    'Der Partner hat mit Stayman nach Vierer-Oberfarben gefragt. Es ist keine da. Das Gebot in Karo sagt genau das und hat mit der Karo-Länge nichts zu tun.',
  RS1: 'Der Partner hat keine Vierer-Oberfarbe. Mit fünf Cœurs genügen aber drei bei ihm, und danach fragt 3♥. Ab 10 FL reicht es für das Vollspiel, deshalb muss er weiterbieten.',
  RS2: 'Der Partner hat keine Vierer-Oberfarbe. Mit fünf Piks genügen aber drei bei ihm, und danach fragt 3♠. Ab 10 FL reicht es für das Vollspiel, deshalb muss er weiterbieten.',
  RS3: 'Der Partner hat keine Vierer-Oberfarbe, aber vielleicht drei Piks. 2♠ zeigt fünf Karten und etwa 9 FL. Das Vollspiel hängt davon ab, ob er das Maximum hat.',
  RS4: 'Der Partner hat keine Vierer-Oberfarbe, aber vielleicht drei Cœurs. 2♥ zeigt fünf Karten und etwa 9 FL. Das Vollspiel hängt davon ab, ob er das Maximum hat.',
  RS5: 'Eine gemeinsame Oberfarbe gibt es nicht. Mit 16 bis 17 FL fehlt zu den etwa 33 Punkten für 6 SA nur wenig. Das Gebot fragt den Partner, ob er das Maximum hat.',
  RS6: 'Stayman hat einen Fit in der Oberfarbe gefunden. Das Vollspiel gelingt aber nur, wenn der Partner das Maximum hat. Das Gebot auf der Dreierstufe bestätigt den Fit und fragt danach.',
  RS7: 'Stayman hat einen Fit in der Oberfarbe gefunden. Mit 11 bis 15 FV und der Stärke, die der Partner mit 1 SA gezeigt hat, reicht es für das Vollspiel.',
  RS8: 'Stayman hat keinen Fit in einer Oberfarbe gefunden. Für 3 SA reicht es nur, wenn der Partner das Maximum hat. 2 SA fragt danach.',
  RS9: 'Stayman hat keinen Fit in einer Oberfarbe gefunden. Mit 10 bis 15 FL und der Stärke, die der Partner mit 1 SA gezeigt hat, reicht es für 3 SA.',
  TRF1: 'Der Partner hat mindestens fünf Karten in der Oberfarbe angezeigt. Mit vier eigenen Trümpfen und Maximum lohnt sich der Sprung. Er sagt dem Partner, dass das Vollspiel näher liegt, als er denkt.',
  TRF2: 'Der Partner hat mit dem Transfer mindestens fünf Karten in der nächsthöheren Farbe angezeigt. Sie wird in jedem Fall geboten. Über das eigene Blatt sagt das nichts, danach entscheidet der Partner.',

  // Responder after a transfer
  RT1: 'Mit 2♠ ist Pik Trumpf, dort liegen mindestens fünf eigene Karten. Das Blatt ist zu schwach für ein Vollspiel, deshalb bleibt es dabei.',
  RT2: `${BOTH_LONG} Cœur ist durch den Transfer bekannt, jetzt folgt Pik. Mit 9 bis 10 FV reicht es zum Vollspiel nur, wenn der Partner das Maximum hat.`,
  RT3: `${BOTH_LONG} Pik ist durch den Transfer bekannt, 4♥ zeigt Cœur. Der Partner wählt: Er passt oder bietet 4♠. Mit 14 bis 15 FV reicht es für das Vollspiel, für einen Schlemm nicht.`,
  RT4: `${BOTH_LONG} Pik ist durch den Transfer bekannt, 3♥ zeigt Cœur. Ab 16 FV ist ein Schlemm möglich. Deshalb bietet der Antwortende niedrig, und bis zum Vollspiel darf niemand passen.`,
  RT5: 'Die Fünfer-Oberfarbe ist durch den Transfer bekannt. Das Blatt ist gleichmäßig mit 16 bis 17 FL. Für den Schlemm fehlt nur wenig, deshalb die Frage, ob der Partner das Maximum hat.',
  RT6: 'Mit sechs Karten in der Oberfarbe genügen beim Partner zwei, und die hat er mit gleichmäßigem Blatt immer. Mit 9 bis 10 FV reicht es zum Vollspiel nur, wenn er das Maximum hat. Die Hebung fragt danach.',
  RT10: 'Mit sechs Karten in der Oberfarbe genügen beim Partner zwei, und die hat er mit gleichmäßigem Blatt immer. 11 bis 15 FV und die Stärke, die er mit Sans-Atout gezeigt hat, reichen für das Vollspiel.',
  RT9: 'Neben der Oberfarbe sind auch fünf Karten in einer Unterfarbe da, dazu sehr viel Stärke. Das Gebot auf der Viererstufe zeigt die zweite Farbe und starkes Interesse am Schlemm.',
  RT8: 'Neben der Oberfarbe sind vier Karten in einer Unterfarbe da, und ab 10 FL reicht es für das Vollspiel. Das Gebot zeigt die Verteilung, damit der Partner zwischen 3 SA und Oberfarbe wählen kann. Er muss weiterbieten.',
  RT7: 'Die Fünferfarbe ist durch den Transfer bekannt. 2 SA zeigt 9 FL und lädt ein. Der Partner entscheidet nach seiner Stärke, wie hoch gespielt wird. Mit drei Karten in der Oberfarbe wählt er sie als Trumpf.',
  RT11: `Die Fünferfarbe ist durch den Transfer bekannt, und mit 10 bis 15 FL reicht es für das Vollspiel. ${GAME_NT_PASS_OR_CORRECT}`,
  RT12: 'Die Oberfarbe mit mindestens fünf Karten ist jetzt Trumpf. Für ein Vollspiel fehlen auch dann Punkte, wenn der Partner das Maximum hat. Deshalb bleibt es dabei.',
  WAHL1:
    'Der Partner hat beide Oberfarben mindestens zu fünft und lässt wählen. Cœur ist nicht kürzer als Pik, also liegen dort genug gemeinsame Trümpfe.',
  WAHL2:
    'Der Partner hat beide Oberfarben mindestens zu fünft und lässt wählen. Pik ist länger als Cœur, also liegen dort mehr gemeinsame Trümpfe.',

  // After two clubs
  A2C1: 'Nach 2♣ will der Eröffner erst sein starkes Blatt beschreiben. 2♦ hält dafür den Platz frei. Die Antwort ist Pflicht und sagt nichts über das eigene Blatt oder über Karo.',
  W2C1: 'Beide Oberfarben sind sehr gut und mindestens zu fünft. 3 SA bedeutet hier genau das und ist nicht zum Spielen gemeint. Der Partner wählt 4♥ oder 4♠, je nachdem, wo er mehr Karten hat.',
  W2C2: 'Hinter 2♣ steckte ein gleichmäßiges Blatt mit 22 bis 23 FL. 2 SA sagt das jetzt genau. Der Partner geht schon mit wenigen Punkten auf 3 SA.',
  W2C3: 'Hinter 2♣ steckte ein starkes Blatt mit langer Oberfarbe. Jetzt erfährt der Partner, welche es ist, und kann sagen, ob sie ihm passt.',
  W2C4: 'Hinter 2♣ steckte ein starkes Blatt mit langer Unterfarbe. Jetzt erfährt der Partner, welche es ist. Oft genügt dann ein Stopper bei ihm für 3 SA.',
  W2C5: 'Hinter 2♣ steckte ein gleichmäßiges Blatt mit 22 bis 23 FL. 2 SA sagt das jetzt genau.',
  R2C1: 'Die Oberfarbe des Partners passt, und ab 10 FV ist gegenüber seinem starken Blatt ein Schlemm möglich. Die niedrige Hebung zeigt das und lässt Platz. Bis zum Vollspiel darf niemand passen.',
  R2C2: 'Die Oberfarbe des Partners passt. 5 bis 9 FV reichen gegenüber seinem starken Blatt für das Vollspiel, aber kaum für mehr. Der direkte Sprung ins Vollspiel sagt: Hier ist Schluss.',
  R2C3: 'Ein Fit ist nicht da, dafür eine eigene Farbe mit fünf Karten und mindestens 4 FL. Sie wird gezeigt, weil sie der bessere Trumpf sein kann. Der Partner muss weiterbieten.',
  R2C4: 'Das Blatt ist gleichmäßig mit 9 bis 10 FL und zwei Karten in der Farbe des Partners. Gegenüber seinem starken Blatt reicht das sicher für 3 SA.',
  R2C5: 'Eine brauchbare Fünferfarbe und ab 9 FL: Das reicht gegenüber dem starken Blatt für das Vollspiel, vielleicht für mehr. Deshalb darf bis dahin niemand passen.',
  R2C6: 'Mindestens 4 FL, aber weder Fit noch eine Farbe, die sich zeigen lässt. 2 SA sagt: Ein paar Punkte sind da, bitte weiterbieten.',
  R2C7: 'Der Partner ist stark, aber mit weniger als 4 FL fehlt auch ihm etwas zum Vollspiel. 2♣ verlangt nur die Pflichtantwort 2♦. Danach darf man mit einem so schwachen Blatt passen.',
  R2Cm1:
    'Die Unterfarbe des Partners passt, und ab 8 FL ist gegenüber seinem starken Blatt ein Schlemm möglich. Die Hebung auf die Viererstufe zeigt das.',
  R2Cm2:
    'Die Unterfarbe des Partners passt. 4 bis 7 FL reichen gegenüber seinem starken Blatt für das Vollspiel, aber kaum für mehr. Der direkte Sprung sagt: Hier ist Schluss.',
  R2Cm3:
    'Mit der langen Unterfarbe des Partners ist 3 SA das Ziel. Das Gebot zeigt, welche Farbe gestoppt ist. Es verspricht dort keine Länge.',
  R2Cm4:
    'Weder Fit noch Stopper noch genug Punkte lassen sich zeigen. 2♣ verlangt nur die Pflichtantwort 2♦, danach darf man mit einem schwachen Blatt passen.',

  // After two diamonds
  A2D1: 'Der Partner hat mindestens 24 FL. Mit 8 F und gleichmäßigem Blatt ist mehr als das Vollspiel möglich. 2 SA zeigt diese Stärke sofort.',
  A2D2: 'Der Partner hat mindestens 24 FL. Ab 8 F lohnt es sich, eine gute Fünferfarbe gleich zu zeigen, denn ein Schlemm ist möglich. Cœur braucht dafür 3♥, weil 2♥ als Pflichtantwort vergeben ist.',
  A2D3: 'Der Partner hat mindestens 24 FL. Ab 8 F lohnt es sich, eine gute Fünferfarbe gleich zu zeigen, denn ein Schlemm ist möglich.',
  A2D4: '2♥ ist hier ein Relais, also nur ein Zwischenschritt. Es sagt nichts über Cœur. Es heißt: Nichts Besonderes, bitte beschreibe dein starkes Blatt.',
  W2D1: 'Das starke Blatt ist gleichmäßig oder hat keine Fünferfarbe. 2 SA sagt das, und der Partner sucht von dort das Vollspiel. Passen darf er davor nicht.',
  W2D2: 'Nach der künstlichen Eröffnung 2♦ kommt jetzt die echte Farbe. Es ist die längste und hat mindestens fünf Karten.',
  W2Dn1:
    'Der Partner hat schon Stärke gezeigt. Die neue Farbe ist echt und hat mindestens fünf Karten. So lässt sich der beste Trumpf für Vollspiel oder Schlemm finden.',
  W2Dn2:
    'Das starke Blatt ist gleichmäßig, eine lange Farbe ist nicht zu zeigen. 3 SA sagt das, und der Partner entscheidet, ob mehr möglich ist.',

  // Key cards
  RK1: 'Der Partner hat mit 4 SA nach Schlüsselkarten gefragt. Das sind die vier Asse und der Trumpf-König. 5♣ ist ein vereinbartes Zeichen und heißt: keine oder drei.',
  RK2: 'Der Partner hat mit 4 SA nach Schlüsselkarten gefragt. Das sind die vier Asse und der Trumpf-König. 5♦ ist ein vereinbartes Zeichen und heißt: eine oder vier.',
  RK3: 'Der Partner hat mit 4 SA nach Schlüsselkarten gefragt. Das sind die vier Asse und der Trumpf-König. 5♥ ist ein vereinbartes Zeichen und heißt: zwei, aber ohne Trumpf-Dame.',
  RK4: 'Der Partner hat mit 4 SA nach Schlüsselkarten gefragt. Das sind die vier Asse und der Trumpf-König. 5♠ ist ein vereinbartes Zeichen und heißt: zwei mit Trumpf-Dame, oder alle fünf.',

  // Defence against an opening of one
  G01: `Mit 19 FL oder mehr wird immer kontriert, gleich welche Verteilung. ${DOUBLE_STRONG}`,
  G02: `Das Blatt ist gleichmäßig mit 15 bis 18 FL und hat einen Stopper in der Gegnerfarbe. ${OVERCALL_NT}`,
  G03: `Eine Farbe mit sieben Karten und brauchbaren mittleren Karten, aber nur 6 bis 10 F: Der Sprung auf die Dreierstufe ist eine Sperre. ${PREEMPT}`,
  G04: `Eine Farbe mit sechs Karten und brauchbaren mittleren Karten, aber nur 6 bis 10 F: Der Sprung auf die Zweierstufe ist eine Sperre. ${PREEMPT}`,
  G05: `Auf der Einerstufe genügen eine Fünferfarbe und 9 bis 18 FL, unter 13 FL muss die Farbe gut sein. ${OVERCALL_ONE}`,
  G06: 'Auf der Zweierstufe ist das Risiko größer, deshalb gelten strengere Bedingungen: 11 bis 14 FL mit guter Sechserfarbe, oder 15 bis 18 FL mit Sechserfarbe oder guter Fünferfarbe.',
  G07: 'Cœur lässt sich über 1♠ nur auf der Zweierstufe zeigen, und dort ist das Risiko größer. Je kürzer oder schwächer die Farbe, desto mehr Punkte sind nötig, insgesamt 11 bis 18 FL.',
  G08: `Ab 12 F, nur wenige Karten in der Gegnerfarbe und Unterstützung für die übrigen Farben: Das ist ein Informationskontra. ${TAKEOUT}`,
  G09: 'Für ein Farbgebot fehlt eine lange, gute Farbe, für ein Kontra die Stärke oder die passende Verteilung. Wer trotzdem bietet, riskiert ein teures Kontra der Gegner.',

  // Partner has overcalled at the one level
  GA01: 'Fünf eigene und fünf Trümpfe beim Partner sind zehn, dazu ist das Blatt ungleichmäßig. Mit so vielen Trümpfen lohnt sich das Vollspiel auch mit 8 bis 14 FV, und die Gegner haben kaum noch Platz.',
  GA02: 'Vier eigene und fünf Trümpfe beim Partner sind neun, dazu ist das Blatt ungleichmäßig. Mit 8 bis 12 FV nimmt die Hebung im Sprung den Gegnern den Platz. Eine Einladung ist sie nicht.',
  GA03: 'Mit drei Karten sind acht gemeinsame Trümpfe da. 6 bis 10 FV reichen für die einfache Hebung. Sie zeigt den Fit und macht es den Gegnern schwerer.',
  GA04: `Die Farbe des Partners passt, und das Blatt ist zu stark für eine Hebung. ${CUE_FIT}`,
  GA05: 'Der Partner hat mit seiner Gegenreizung mindestens 9 FL. Mit 15 F reicht es zusammen meist für 3 SA. Der Stopper schützt vor der Farbe der Gegner.',
  GA06: '13 bis 14 F und ein Stopper in der Gegnerfarbe: Für 3 SA reicht es nur, wenn der Partner mehr als das Minimum hat. 2 SA fragt danach.',
  GA07: '8 bis 12 F und ein Stopper in der Gegnerfarbe, aber kein Fit für den Partner: 1 SA zeigt diese Stärke, und er darf passen.',
  GA08: 'Für die Farbe des Partners fehlen Trümpfe, eine eigene Fünferfarbe und mindestens 8 F sind da. Sie passt auf die Einerstufe, und der Partner muss sagen, ob sie ihm gefällt.',
  GA09: 'Für die Farbe des Partners fehlen Trümpfe, eine eigene Sechserfarbe ist da. Mit 8 bis 12 F ist das Gebot zum Spielen gedacht, der Partner darf passen.',
  GA10: `Ab 11 F ist ein Vollspiel möglich, aber kein natürliches Gebot beschreibt das Blatt. ${CUE_ASK}`,
  GA11: 'Weder Fit noch eigene lange Farbe noch genug Stärke mit Stopper ist da. Der Partner ist nicht verpflichtet, und ein Gebot würde ihn nur höher treiben. Deshalb: Passe.',

  // Partner has overcalled at the two level
  GA21: 'Die Farbe des Partners passt, dazu kommen mindestens 8 FV und höchstens 10 F. Die Hebung zeigt das und nimmt den Gegnern Platz.',
  GA22: 'Für die Farbe des Partners fehlen Trümpfe, eine eigene Fünferfarbe und mindestens 8 F sind da. Der Partner muss sagen, ob sie ihm gefällt.',
  GA23: 'Der Partner hat auf der Zweierstufe eine gute Farbe und ordentliche Werte gezeigt. Mit 12 F und einem Stopper in der Gegnerfarbe reicht das für 3 SA.',
  GA24: '10 bis 11 F und ein Stopper in der Gegnerfarbe: Für 3 SA reicht es nur, wenn der Partner mehr als das Minimum hat. 2 SA fragt danach.',
  GA25: `Ab 11 F ist ein Vollspiel möglich, es fehlt aber eine Auskunft über Stärke oder Stopper des Partners. ${CUE_ASK}`,
  GA26: 'Für Hebung, eigene Farbe oder Sans-Atout fehlen Länge, Stärke oder Stopper. Der Partner ist nicht verpflichtet, also Passe.',

  // Partner has overcalled in a major at the two level
  GA31: 'Die Oberfarbe des Partners passt, und mit dem Gebot auf der Zweierstufe hat er ordentliche Werte gezeigt. Ab 13 FV reicht es deshalb für das Vollspiel.',
  GA32: `Die Oberfarbe des Partners passt. Bei 11 bis 12 FV hängt das Vollspiel davon ab, ob er mehr als das Minimum hat. ${CUE_FIT}`,
  GA33: 'Die Oberfarbe des Partners passt. Mit 7 bis 10 FV zeigt die Hebung den Fit. Der Partner geht nur mit einem starken Blatt weiter.',
  GA34: 'Der Partner hat auf der Zweierstufe ordentliche Werte gezeigt. Mit 12 F und einem Stopper in der Gegnerfarbe reicht das für 3 SA. Ein Fit in seiner Oberfarbe ist nicht da.',
  GA35: '10 bis 11 F und ein Stopper in der Gegnerfarbe: Für 3 SA reicht es nur, wenn der Partner mehr als das Minimum hat. 2 SA fragt danach.',
  GA36: 'Eine gute eigene Fünferfarbe und ab 12 F: Der Partner hat auf der Zweierstufe ordentliche Werte gezeigt, ein Vollspiel ist also wahrscheinlich. Er muss deshalb sagen, ob die Farbe ihm passt.',
  GA37: `Ab 11 F ist ein Vollspiel möglich, aber kein natürliches Gebot beschreibt das Blatt. ${CUE_ASK}`,
  GA38: 'Für Hebung, eigene Farbe oder Sans-Atout fehlen Länge, Stärke oder Stopper. Der Partner ist nicht verpflichtet, also Passe.',

  // Partner has made a takeout double
  GX01: 'Der Partner hat mit dem Kontra Stärke und Unterstützung für die übrigen Farben gezeigt. Mit 11 F und einer Fünfer-Oberfarbe reicht das für das Vollspiel. Der Antwortende bietet es selbst, denn ein niedriges Gebot wäre auch mit null Punkten Pflicht und würde keine Stärke zeigen.',
  GX02: 'Der Partner hat mit dem Kontra Stärke und Unterstützung für die übrigen Farben gezeigt. Mit 13 F und einem Stopper in der Gegnerfarbe reicht das für 3 SA.',
  GX03: 'Der Partner hat mit dem Kontra Stärke und Unterstützung für die übrigen Farben gezeigt. Mit 11 bis 12 F und Stopper in der Gegnerfarbe reicht es für 3 SA nur, wenn er mehr als das Minimum hat. 2 SA fragt danach.',
  GX04: `Der Partner hat mit dem Kontra Stärke gezeigt, zusammen ist ein Vollspiel möglich. Welches, ist noch offen. ${CUE_ASK}`,
  GX05: 'Beide Oberfarben sind zu viert da, dazu 8 bis 10 F. Der Partner hat wahrscheinlich eine davon ebenfalls. Statt zu raten, bietet der Antwortende die Farbe der Gegner. Das bittet den Partner, seine Oberfarbe zu nennen.',
  GX06: '8 bis 10 F, ein Stopper in der Gegnerfarbe und keine Vierer-Oberfarbe, die zu zeigen wäre: 1 SA sagt das und zeigt zugleich, dass das Blatt nicht wertlos ist.',
  GX07: 'Das Kontra bittet um die beste Farbe. Auf der niedrigsten Stufe hieße das: 0 bis 7 F. Mit 8 bis 10 F und fünf Karten springt der Antwortende deshalb auf die Dreierstufe.',
  GX08: 'Das Kontra bittet um die beste Farbe. Auf der niedrigsten Stufe hieße das: 0 bis 7 F. Mit 8 bis 10 F und vier Karten bietet der Antwortende sie deshalb auf der Zweierstufe.',
  GX09: 'Das Kontra bittet um die beste Farbe, und die Antwort ist auch mit null Punkten Pflicht. Wer passt, lässt die Gegner in ihrer langen Farbe kontriert spielen und meist gewinnen. Mit höchstens 7 F bietet der Antwortende so niedrig wie möglich.',
  GXB1: 'Der rechte Gegner hat eingegriffen. Dadurch kommt der Partner auch ohne Antwort noch einmal an die Reihe, und die Pflicht zu bieten entfällt. Mit 0 bis 4 F sagt Passe genau das: ein schwaches Blatt.',
  GXB2: 'Der rechte Gegner hat eingegriffen, eine Antwort ist also freiwillig. Wer trotzdem bietet, zeigt Werte: ab 5 F und mindestens vier Karten, höchstens auf der Zweierstufe.',
  GXB3: 'Der rechte Gegner hat eingegriffen, eine Antwort ist also freiwillig. Eine Farbe mit vier Karten wäre auf niedriger Stufe nicht mehr zu bieten. Deshalb: Passe.',

  // Defence against higher openings
  GH1: `Eine gute Sechserfarbe und 13 bis 18 FL genügen auch nach dieser Eröffnung, um die eigene Farbe zu zeigen. ${OWN}`,
  GH2: 'Nach dieser Eröffnung läge das eigene Gebot meist auf der Zweierstufe oder höher. Dafür fehlt Stärke oder eine gute lange Farbe, und ein Kontra der Gegner wäre teuer.',

  // D plus: defence against an opening of one
  PG01: `Mit 19 FL oder mehr wird immer kontriert, gleich welche Verteilung. ${DOUBLE_STRONG}`,
  PG02: `Das Blatt ist gleichmäßig mit 15 bis 18 FL und hat einen Stopper in der Gegnerfarbe. ${OVERCALL_NT}`,
  PG03: `Eine Farbe mit sieben Karten und brauchbaren mittleren Karten, aber nur 6 bis 10 F: Der Sprung auf die Dreierstufe ist eine Sperre. ${PREEMPT}`,
  PG04: `Eine Farbe mit sechs Karten und brauchbaren mittleren Karten, aber nur 6 bis 10 F: Der Sprung auf die Zweierstufe ist eine Sperre. ${PREEMPT}`,
  PG05: `Auf der Einerstufe genügen eine Fünferfarbe und 9 bis 18 FL. ${OVERCALL_ONE}`,
  PG06: 'Auf der Zweierstufe ist das Risiko größer. Deshalb braucht die Unterfarbe sechs Karten, oder fünf sehr gute, und das Blatt 11 bis 18 FL.',
  PG07: 'Cœur lässt sich über 1♠ nur auf der Zweierstufe zeigen, und dort ist das Risiko größer. Mit sechs Karten genügen 11 FL, mit fünf müssen es 13 sein.',
  PG08: `Eröffnungsstärke und Unterstützung für die übrigen Farben: Das ist ein Informationskontra. ${TAKEOUT}`,
  PG09: 'Für ein Farbgebot fehlt eine lange, gute Farbe, für ein Kontra die Stärke oder die passende Verteilung. Wer trotzdem bietet, riskiert ein teures Kontra der Gegner.',

  // D plus: reopening after two passes
  PW01: `Nach zwei Passe der anderen endet die Reizung mit einem weiteren Passe. In dieser Lage wird schon ab 17 FL kontriert, gleich welche Verteilung. ${DOUBLE_STRONG}`,
  PW02: 'Ein weiteres Passe würde die Reizung beenden. Die Gegner sind offenbar schwach, also hat der Partner noch Punkte. Deshalb zeigt 1 SA hier nur 11 bis 14 FL.',
  PW03: 'Ein weiteres Passe würde die Reizung beenden. Mit sechs Karten und 13 bis 16 FL zeigt der Sprung ein gutes Blatt. In dieser Lage ist er keine Sperre, denn die Gegner sind schon am Ende.',
  PW04: 'Ein weiteres Passe würde die Reizung beenden. Die Gegner sind offenbar schwach, also hat der Partner noch Punkte. Deshalb genügen schon 8 FL und eine Fünferfarbe, auf der Einerstufe eine gute Viererfarbe.',
  PW05: 'Ein weiteres Passe würde die Reizung beenden. Die Gegner sind offenbar schwach, also hat der Partner noch Punkte. Deshalb genügen 8 F für ein Kontra. Es bittet ihn, eine der übrigen Farben zu nennen.',
  PW06: 'Dieses Passe beendet die Reizung. Mit so wenig Stärke oder ohne passende Farbe ist es besser, gegen den niedrigen Kontrakt der Gegner zu spielen.',

  // D plus: partner has overcalled
  PGA01:
    'Fünf eigene und meist fünf Trümpfe beim Partner sind zehn, dazu ist das Blatt ungleichmäßig. Mit so vielen Trümpfen lohnt sich das Vollspiel auch mit 8 bis 14 FV, und die Gegner haben kaum noch Platz.',
  PGA02:
    'Vier eigene und meist fünf Trümpfe beim Partner sind neun. Mit 8 bis 12 FV nimmt die Hebung im Sprung den Gegnern den Platz. Mit 4-3-3-3 gilt das nicht, weil sich dort nichts stechen lässt.',
  PGA03:
    'Der Fit ist da: drei Trümpfe mit 6 bis 10 FV, oder vier Trümpfe mit schwächerem Blatt. Die einfache Hebung zeigt ihn und macht es den Gegnern schwerer.',
  PGA04: `Die Farbe des Partners passt, und das Blatt hat mindestens 11 FV. ${CUE_FIT}`,
  PGA05:
    'Der Partner hat mit seiner Gegenreizung mindestens 8 FL. Mit 15 F reicht es zusammen meist für 3 SA. Der Stopper schützt vor der Farbe der Gegner.',
  PGA06:
    '13 bis 14 F und ein Stopper in der Gegnerfarbe: Für 3 SA reicht es nur, wenn der Partner mehr als das Minimum hat. 2 SA fragt danach.',
  PGA07:
    '8 bis 12 F und ein Stopper in der Gegnerfarbe, aber kein Fit für den Partner: 1 SA zeigt diese Stärke, und er darf passen.',
  PGA08:
    'Für die Farbe des Partners fehlen Trümpfe. Auf der Einerstufe genügen vier eigene Karten und 8 F, um eine neue Farbe vorzuschlagen. Der Partner muss sagen, ob sie ihm gefällt.',
  PGA09:
    'Für die Farbe des Partners fehlen Trümpfe, eine Sechserfarbe oder sehr gute Fünferfarbe ist da. Mit 8 bis 12 F ist das Gebot zum Spielen gedacht, der Partner darf passen.',
  PGA10: `Ab 11 F ist ein Vollspiel möglich, aber kein natürliches Gebot beschreibt das Blatt. ${CUE_ASK}`,
  PGA11:
    'Weder Fit noch eigene lange Farbe noch genug Stärke mit Stopper ist da. Der Partner ist nicht verpflichtet, und ein Gebot würde ihn nur höher treiben. Deshalb: Passe.',

  // Partner has opened, the opponent has overcalled
  K101: `Die Gegenreizung ändert nichts: Der Fit in der Oberfarbe steht fest, dazu kommen bis zu 14 FV. ${GAME_ENOUGH}`,
  K102: `Die Gegenreizung ändert nichts: Der Fit steht fest, für das Vollspiel fehlt noch etwas. ${INVITE_RAISE}`,
  K103: `Die Gegenreizung ändert nichts: Der Fit steht fest, das Blatt hat 6 bis 10 FV. ${SIMPLE_RAISE}`,
  K104: 'Der Fit ist gut, und die Stärke reicht für das Vollspiel. Das Gebot in der Farbe der Gegner sagt beides. Diese Farbe will niemand spielen, und bis zum Vollspiel darf niemand passen.',
  K108: `Die eigene Farbe wird auch nach der Gegenreizung gezeigt. ${NEW_SUIT_AFTER_OVERCALL}`,
  K109: `Das Kontra zeigt, dass die Oberfarbe, die noch niemand gereizt hat, zu viert da ist, oder beide. ${NEGATIVE_DOUBLE}`,
  K105: `Das Blatt ist gleichmäßig mit 13 bis 15 FL, und die Farbe der Gegner ist gestoppt. ${GAME_ENOUGH}`,
  K106: 'Das Blatt ist gleichmäßig mit 11 bis 12 FL, und die Farbe der Gegner ist gestoppt. Für 3 SA reicht es nur, wenn der Eröffner mehr als das Minimum hat. 2 SA fragt danach.',
  K107: 'Das Blatt ist gleichmäßig mit 7 bis 10 FL, und die Farbe der Gegner ist gestoppt. 1 SA sagt dem Partner beides, und er darf passen.',
  K110: 'Nach der Gegenreizung kommt der Eröffner in jedem Fall noch einmal an die Reihe. Deshalb muss niemand mit einem unpassenden Blatt bieten. Passe heißt hier: kein Gebot beschreibt das Blatt.',

  // Partner has opened, the opponent has doubled
  K201: `Ab 10 F wird rekontriert. ${REDOUBLE}`,
  K202: `Das Kontra ändert daran nichts: Der Fit steht fest, das Blatt hat 6 bis 10 FV. ${SIMPLE_RAISE}`,
  K207: `Der Fit steht fest, für ein Rekontra fehlen aber Figurenpunkte. Mit 11 bis 12 FV wird deshalb gehoben, als hätte der Gegner nicht kontriert. ${INVITE_RAISE} ${OWN}`,
  K208: `Der Fit steht fest, für ein Rekontra fehlen aber Figurenpunkte. Ab 13 FV wird deshalb gehoben, als hätte der Gegner nicht kontriert. ${GAME_ENOUGH} ${OWN}`,
  K203: `Auch nach dem Kontra genügen vier Karten und 7 FL, um eine Farbe auf der Einerstufe zu zeigen. ${PARTNER_UNLIMITED}`,
  K204: 'Eine gute Sechserfarbe und 6 bis 10 F: Mit 10 F oder mehr wäre meist rekontriert worden. Der Partner weiß also, dass das Gebot nur zum Spielen gedacht ist, und darf passen.',
  K205: 'Das Blatt ist gleichmäßig mit 7 bis 10 FL, ohne Fit und ohne Farbe, die zu zeigen wäre. 1 SA sagt das, und der Partner darf passen.',
  K206: 'Nach dem Kontra kommt der Eröffner in jedem Fall noch einmal an die Reihe. Deshalb muss niemand mit einem unpassenden Blatt bieten. Passe heißt hier: kein Gebot beschreibt das Blatt.',

  // Partner has opened 1NT, the opponent has come in
  K301: `Ab 9 F ist das Kontra eine Strafe: Der Partner hat eröffnet, also mindestens 12 F oder 13 FL. ${PENALTY}`,
  K302: 'Für ein Strafkontra fehlen mit 5 bis 8 F Punkte. Eine Sechserfarbe oder sehr gute Fünferfarbe taugt aber als Trumpf und nimmt den Gegnern ihr 1 SA weg.',
  K303: 'Für ein Strafkontra fehlen Punkte, und eine lange eigene Farbe ist nicht da. Dann ist es besser, gegen 1 SA zu spielen.',
  K401: 'Das Gebot in Treff wäre Stayman gewesen, die Frage nach Vierer-Oberfarben. Der Gegner hat es mit 2♣ weggenommen. Deshalb übernimmt das Kontra dieselbe Bedeutung.',
  K402: '2♦ wäre der Transfer auf Cœur gewesen. Der Gegner hat dieses Gebot weggenommen. Deshalb übernimmt das Kontra dieselbe Bedeutung: fünf Cœurs, und der Partner bietet Cœur.',
  K403: '2♥ wäre der Transfer auf Pik gewesen. Der Gegner hat dieses Gebot weggenommen. Deshalb übernimmt das Kontra dieselbe Bedeutung: fünf Piks, und der Partner bietet Pik.',
  K404: 'Das Gebot des Gegners hat den Transfer nicht weggenommen. 2♦ zeigt deshalb weiter fünf Cœurs, und der Partner bietet Cœur.',
  K405: 'Das Gebot des Gegners hat den Transfer nicht weggenommen. 2♥ zeigt deshalb weiter fünf Piks, und der Partner bietet Pik.',
  K406: `Mit vier Piks und mindestens 8 F ist Kontra auf 2♠ eine Strafe. ${PENALTY}`,
  K409: 'Der Eingriff ändert nichts: Eine gute Sechserfarbe ab 15 FL macht zusammen mit dem starken Blatt des Partners einen Schlemm möglich. Der Sprung auf die Dreierstufe zeigt das.',
  K407: 'Eine Fünferfarbe und ab 10 FL reichen mit den mindestens 15 FL des Partners für das Vollspiel. Das Gebot auf der Dreierstufe zeigt die Farbe, und bis zum Vollspiel darf niemand passen.',
  K408: 'Der Partner hat seine Stärke mit 1 SA genau gezeigt, und mit höchstens 8 FL reicht es zusammen kaum für ein Vollspiel. Eine Farbe, für die sich ein Gebot lohnt, ist nicht da. Deshalb: Passe.',

  // D plus: partner has opened, the opponent has overcalled
  PK101:
    'Vier Trümpfe und 13 bis 14 FV, davon aber höchstens 9 F: Die Stärke steckt in der Verteilung. Der Sprung ins Vollspiel zeigt das und nimmt den Gegnern zugleich den Platz.',
  PK102: `Die Oberfarbe passt, und das Blatt hat mindestens 11 FV. ${CUE_FIT}`,
  PK103:
    'Vier Trümpfe und 8 bis 10 FV: Mit neun gemeinsamen Trümpfen nimmt der Sprung den Gegnern den Platz. Er ist keine Einladung, denn stärkere Blätter bieten die Farbe der Gegner.',
  PK104: `Die Oberfarbe des Partners passt, das Blatt hat 6 bis 10 FV. ${SIMPLE_RAISE}`,
  PK105: `Die Unterfarbe des Partners passt, ab 11 FL ist ein Vollspiel möglich. Eine Vierer-Oberfarbe ist nicht zu zeigen, und für Sans-Atout passt das Blatt nicht. ${CUE_ASK}`,
  PK106:
    'Fünf Karten in der Unterfarbe des Partners und ein ungleichmäßiges Blatt mit 7 bis 10 FL: Mit so vielen Trümpfen lohnt sich die Dreierstufe. Sie nimmt den Gegnern den Platz.',
  PK107: `Die Unterfarbe des Partners passt, das Blatt hat 6 bis 10 FV. ${SIMPLE_RAISE}`,
  PK108: `Die eigene Farbe wird auch nach der Gegenreizung gezeigt. ${NEW_SUIT_AFTER_OVERCALL}`,
  PK109: `Das Kontra zeigt, dass die Oberfarbe, die noch niemand gereizt hat, zu viert da ist, oder beide. ${NEGATIVE_DOUBLE}`,
  PK110: `Das Blatt ist gleichmäßig mit 13 bis 14 FL, und die Farbe der Gegner ist gestoppt. ${GAME_ENOUGH}`,
  PK111:
    'Das Blatt ist gleichmäßig mit 11 bis 12 FL, und die Farbe der Gegner ist gestoppt. Für 3 SA reicht es nur, wenn der Eröffner mehr als das Minimum hat. 2 SA fragt danach.',
  PK112:
    'Das Blatt ist gleichmäßig mit 7 bis 10 FL, und die Farbe der Gegner ist gestoppt. 1 SA sagt dem Partner beides, und er darf passen.',
  PK113:
    'Nach der Gegenreizung kommt der Eröffner in jedem Fall noch einmal an die Reihe. Deshalb muss niemand mit einem unpassenden Blatt bieten. Passe heißt hier: kein Gebot beschreibt das Blatt.',

  // D plus: partner has opened, the opponent has doubled
  PK201:
    'Vier Trümpfe und 13 bis 15 FV reichen für das Vollspiel. Nach dem Kontra des Gegners ist 3 SA dafür als künstliches Gebot vereinbart. Es zeigt die starke Hebung und ist nicht zum Spielen gemeint.',
  PK202:
    'Vier Trümpfe und 11 bis 12 FV: Das Vollspiel hängt davon ab, ob der Eröffner mehr als das Minimum hat. Nach dem Kontra des Gegners ist 2 SA als künstliches Gebot für diese Einladung vereinbart.',
  PK203: `Ab 10 F wird rekontriert. ${REDOUBLE} Einen Fit verspricht es zunächst nicht.`,
  PK204:
    'Vier Trümpfe und 8 bis 10 FV: Mit neun gemeinsamen Trümpfen nimmt der Sprung den Gegnern den Platz. Er ist keine Einladung, denn dafür gibt es 2 SA.',
  PK205: `Die Oberfarbe des Partners passt, das Blatt hat 6 bis 10 FV. ${SIMPLE_RAISE}`,
  PK206: `Auch nach dem Kontra genügen vier Karten und 7 FL, um eine Farbe auf der Einerstufe zu zeigen. ${PARTNER_UNLIMITED}`,
  PK207:
    'Fünf Karten in der Unterfarbe des Partners und ein ungleichmäßiges Blatt mit 7 bis 10 FL: Nach dem Kontra ist 2 SA als künstliches Gebot dafür vereinbart. Mit Sans-Atout hat es nichts zu tun.',
  PK208:
    'Die Unterfarbe des Partners passt, das Blatt ist ungleichmäßig und hat 6 bis 10 FV. Die einfache Hebung zeigt den Fit und macht es den Gegnern schwerer.',
  PK209:
    'Eine gute Fünferfarbe und 7 bis 10 F: Stärkere Blätter hätten rekontriert. Der Partner weiß also, dass das Gebot nur zum Spielen gedacht ist, und darf passen.',
  PK210:
    'Das Blatt ist gleichmäßig mit 7 bis 10 FL, ohne Fit und ohne Farbe, die zu zeigen wäre. 1 SA sagt das, und der Partner darf passen.',
  PK211:
    'Nach dem Kontra kommt der Eröffner in jedem Fall noch einmal an die Reihe. Deshalb muss niemand mit einem unpassenden Blatt bieten. Passe heißt hier: kein Gebot beschreibt das Blatt.',

  // D plus: partner has opened, the opponent has bid 1NT
  PK301: `Ab 9 F ist das Kontra eine Strafe: Der Partner hat eröffnet, also mindestens 12 F oder 13 FL. ${PENALTY}`,
  PK302:
    'Neun gemeinsame Trümpfe sind sicher, dazu kommen 11 bis 12 FV, davon höchstens 8 F. Die Stärke steckt in der Verteilung, und die zählt nur mit Trumpf. Deshalb die Hebung im Sprung.',
  PK303:
    'Die Farbe des Partners passt, dazu kommen 6 bis 10 FV und höchstens 8 F. Für ein Strafkontra fehlen Punkte, die Hebung nimmt den Gegnern ihr 1 SA weg.',
  PK304:
    'Für ein Strafkontra fehlen mit 5 bis 8 F Punkte. Eine brauchbare Sechserfarbe taugt aber als Trumpf und nimmt den Gegnern ihr 1 SA weg.',
  PK305:
    'Für ein Strafkontra fehlen Punkte, und weder Fit noch eine lange eigene Farbe ist da. Dann ist es besser, gegen 1 SA zu spielen.',

  // D plus: partner has opened 1NT, the opponent has come in
  PK401:
    'Eine Fünferfarbe auf der Dreierstufe zeigt genug Stärke für das Vollspiel. Der Partner muss deshalb weiterbieten und sagen, ob die Farbe ihm passt.',
  PK402:
    'Mit 5 bis 8 FL ist kein Vollspiel in Sicht. Die Fünferfarbe auf der Zweierstufe ist zum Spielen gedacht, und der Partner passt.',
  PK403: `Ab 6 FL und mit einer Vierer-Oberfarbe zeigt das Kontra diese Länge. ${NEGATIVE_DOUBLE}`,
  PK404:
    'Zusammen mit den mindestens 15 FL des Partners reicht es für das Vollspiel. Eine Vierer-Oberfarbe ist nicht zu suchen, deshalb gleich 3 SA.',
  PK405:
    'Der Partner hat seine Stärke mit 1 SA genau gezeigt, und mit höchstens 8 FL reicht es zusammen kaum für ein Vollspiel. Eine Farbe, für die sich ein Gebot lohnt, ist nicht da. Deshalb: Passe.',
};
