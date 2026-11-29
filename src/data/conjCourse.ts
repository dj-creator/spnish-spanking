// The conjugation course: one unit per tense or verb group, explained in English,
// with Mexican Spanish usage notes. Practice and quizzes are generated from `verbs` and `tenses`.
import type { TenseId } from './verbs'

export type ConjUnit = {
  id: string
  title: string // Spanish
  en: string // English subtitle
  emoji: string
  tenses: TenseId[]
  /** Model verbs shown as full tables in the lesson */
  models: string[]
  /** Verbs used in the worksheet and quiz */
  verbs: string[]
  /** What it is and when to use it */
  what: string[]
  /** How to form it, step by step */
  how: string[]
  /** Mexican usage notes */
  mexico: string[]
  examples: [es: string, en: string][]
  /** Common mistakes */
  watch: string[]
}

export const conjCourse: ConjUnit[] = [
  {
    id: 'presente-ar',
    title: 'El presente: verbos -ar',
    en: 'Present tense of -ar verbs',
    emoji: '🗣️',
    tenses: ['presente'],
    models: ['hablar'],
    verbs: ['hablar', 'trabajar', 'estudiar', 'bailar', 'cocinar', 'comprar', 'necesitar', 'tomar', 'manejar', 'platicar', 'rentar', 'llegar'],
    what: [
      'Every Spanish verb has an infinitive (its dictionary form) ending in -ar, -er or -ir: hablar (to speak), comer (to eat), vivir (to live). To use a verb you “conjugate” it: you change the ending to show who is doing the action.',
      'The present tense (presente) covers what you do now, regularly, or in general: “Hablo español” can mean I speak Spanish, I am speaking Spanish, or I do speak Spanish.',
      '-ar verbs are the biggest group and the most regular, so they are the place to start.',
    ],
    how: [
      'Take the infinitive and remove -ar: hablar → habl-.',
      'Add the ending for the person: -o (yo), -as (tú), -a (él / ella / usted), -amos (nosotros), -an (ellos / ustedes).',
      'You can usually drop the subject pronoun, because the ending already tells who: “Hablo” = I speak.',
    ],
    mexico: [
      'Mexico uses “ustedes” for every plural “you”, friends included. Spain’s “vosotros” form (habláis) is never used, so you can skip it entirely.',
      'Use “usted” (same ending as él / ella) with elders, bosses and strangers: “¿Usted habla inglés?”',
      'Very Mexican -ar verbs: platicar (to chat), manejar (to drive), rentar (to rent), chambear (to work, slang).',
    ],
    examples: [
      ['Hablo un poco de español.', 'I speak a little Spanish.'],
      ['¿Trabajas mañana?', 'Do you work tomorrow?'],
      ['Mi abuelita cocina mole los domingos.', 'My grandma cooks mole on Sundays.'],
      ['Platicamos en el camión.', 'We chat on the bus.'],
      ['¿Ustedes manejan a Puebla?', 'Are you all driving to Puebla?'],
    ],
    watch: [
      'Don’t keep the -ar: it’s “yo hablo”, never “yo hablar”.',
      '“Yo” form always ends in -o: hablo, trabajo, estudio.',
    ],
  },
  {
    id: 'presente-er-ir',
    title: 'El presente: verbos -er e -ir',
    en: 'Present tense of -er and -ir verbs',
    emoji: '🍽️',
    tenses: ['presente'],
    models: ['comer', 'vivir'],
    verbs: ['comer', 'aprender', 'leer', 'beber', 'vivir', 'escribir', 'abrir', 'correr', 'vender', 'subir'],
    what: [
      '-er and -ir verbs work like -ar verbs, but their endings use e instead of a.',
      'The two groups are identical in the present except for nosotros: comemos (-er) but vivimos (-ir).',
    ],
    how: [
      'Remove -er / -ir: comer → com-, vivir → viv-.',
      '-er endings: -o, -es, -e, -emos, -en.',
      '-ir endings: -o, -es, -e, -imos, -en (only nosotros is different).',
    ],
    mexico: [
      '“¿Ya comiste?” (Have you eaten yet?) is a classic Mexican greeting at lunchtime. In the present: “¿Comes con nosotros?” (Are you eating with us?)',
      '“Vivo en la Ciudad de México / en CDMX / en el DF” – many people still say “el DF” for Mexico City.',
    ],
    examples: [
      ['Como tacos al pastor los viernes.', 'I eat tacos al pastor on Fridays.'],
      ['¿Dónde vives?', 'Where do you live?'],
      ['Mi hermano lee mucho.', 'My brother reads a lot.'],
      ['Aprendemos español con canciones.', 'We learn Spanish with songs.'],
      ['Ellos venden elotes en la esquina.', 'They sell corn on the corner.'],
    ],
    watch: ['Nosotros: comemos (-er) vs. vivimos (-ir). Everything else is the same for both groups.'],
  },
  {
    id: 'presente-raiz',
    title: 'El presente: cambios de raíz',
    en: 'Stem-changing verbs (e→ie, o→ue, e→i)',
    emoji: '🔀',
    tenses: ['presente'],
    models: ['querer', 'poder', 'pedir'],
    verbs: ['querer', 'pensar', 'empezar', 'entender', 'poder', 'volver', 'dormir', 'jugar', 'pedir'],
    what: [
      'Some verbs change a vowel in their stem when it is stressed: querer → quiero, poder → puedo, pedir → pido.',
      'The endings stay completely regular. Only the stem changes.',
    ],
    how: [
      'Find the last vowel of the stem: quer-, pod-, ped-.',
      'Change it in every form except nosotros: e → ie (quiero), o → ue (puedo), e → i (pido). jugar is u → ue (juego).',
      'Nosotros keeps the original vowel: queremos, podemos, pedimos. Think of it as a “boot”: the four forms inside the boot change.',
    ],
    mexico: [
      '“¿Me puede…?” is the polite way to ask for things: “¿Me puede traer la cuenta?” (Can you bring me the bill?)',
      '“Pedir” is how you order food: “Voy a pedir unos tacos.”',
      '“Quiero” sounds a bit direct when ordering; Mexicans soften it: “¿Me da…?” or “Quisiera…”.',
    ],
    examples: [
      ['¿Quieres un café?', 'Do you want a coffee?'],
      ['No puedo ir hoy.', 'I can’t go today.'],
      ['Pido unos chilaquiles, por favor.', 'I’ll order some chilaquiles, please.'],
      ['Los niños duermen en el carro.', 'The kids sleep in the car.'],
      ['Podemos platicar ahorita.', 'We can chat in a bit.'],
    ],
    watch: ['Don’t change nosotros: “podemos”, not “puedemos”.', 'The change only happens in the stem, never in the ending.'],
  },
  {
    id: 'presente-irregular',
    title: 'El presente: verbos irregulares',
    en: 'Irregular verbs: ser, estar, ir, tener, hacer…',
    emoji: '⭐',
    tenses: ['presente'],
    models: ['ser', 'estar', 'ir', 'tener'],
    verbs: ['ser', 'estar', 'ir', 'tener', 'hacer', 'decir', 'venir', 'poner', 'salir', 'saber', 'conocer', 'dar', 'ver', 'traer'],
    what: [
      'The most common verbs are irregular. You will use them in almost every sentence, so they are worth memorizing.',
      'ser and estar both mean “to be”: ser for what something is (identity, origin, time), estar for where it is and how it is right now (location, feelings, states).',
      'ir means “to go” and is also how you talk about the future: “Voy a comer” (I’m going to eat).',
    ],
    how: [
      'ser: soy, eres, es, somos, son. estar: estoy, estás, está, estamos, están. ir: voy, vas, va, vamos, van.',
      '“Yo-go” verbs are only irregular in the yo form, which ends in -go: tengo, hago, digo, vengo, pongo, salgo, traigo.',
      'tener and venir are also stem-changing: tienes, tiene, tienen; vienes, viene, vienen.',
      'Other irregular yo forms: sé (saber), conozco (conocer), doy (dar), veo (ver).',
    ],
    mexico: [
      '“¿De dónde eres?” “Soy de Guadalajara.” (ser for origin)',
      '“¿Cómo estás?” “Bien, ¿y tú?” (estar for how you are)',
      '“¿Qué onda?” and “¿Qué haces?” (What are you up to?) are everyday Mexican greetings.',
      '“Tengo hambre / sed / sueño” = I’m hungry / thirsty / sleepy (literally I have hunger).',
    ],
    examples: [
      ['Soy de México y estoy en Los Ángeles.', 'I’m from Mexico and I’m in Los Angeles.'],
      ['Vamos al mercado.', 'We’re going to the market.'],
      ['Tengo dos hermanos.', 'I have two brothers.'],
      ['¿Qué haces el sábado?', 'What are you doing on Saturday?'],
      ['No sé dónde está.', 'I don’t know where it is.'],
    ],
    watch: [
      'Location always uses estar, even for permanent places: “México está en América.”',
      'Saber is for facts and how to do things; conocer is for people and places: “Conozco a tu mamá.”',
    ],
  },
  {
    id: 'progresivo',
    title: 'Presente progresivo',
    en: 'Right now: estoy comiendo (I am eating)',
    emoji: '⏳',
    tenses: ['progresivo'],
    models: ['hablar', 'comer'],
    verbs: ['hablar', 'trabajar', 'comer', 'leer', 'escribir', 'dormir', 'pedir', 'decir', 'hacer', 'esperar', 'buscar', 'manejar'],
    what: [
      'The progressive describes something happening at this very moment, like English “-ing”: “Estoy comiendo” = I’m eating (right now).',
      'For general or regular actions, Spanish uses the simple present instead: “Como a las tres” = I eat at three.',
    ],
    how: [
      'Conjugate estar: estoy, estás, está, estamos, están.',
      'Add the gerund: -ar → -ando (hablando), -er / -ir → -iendo (comiendo, viviendo).',
      'Stems ending in a vowel take -yendo: leer → leyendo, traer → trayendo. -ir stem-changers use e→i / o→u: pedir → pidiendo, dormir → durmiendo, decir → diciendo.',
    ],
    mexico: [
      'Mexicans use the progressive a lot, especially on the phone: “¿Qué estás haciendo?” “Aquí nomás, trabajando.” (Just here, working.)',
      '“Ahorita estoy manejando, te marco al rato.” = I’m driving right now, I’ll call you in a bit.',
    ],
    examples: [
      ['¿Qué estás haciendo?', 'What are you doing?'],
      ['Estoy esperando el camión.', 'I’m waiting for the bus.'],
      ['Mi papá está durmiendo.', 'My dad is sleeping.'],
      ['Estamos comiendo tacos.', 'We’re eating tacos.'],
    ],
    watch: ['Don’t use it for the future like English does (“I’m leaving tomorrow”); say “Me voy mañana” or “Voy a salir mañana”.'],
  },
  {
    id: 'futuro',
    title: 'El futuro: “ir a” y futuro simple',
    en: 'Talking about the future',
    emoji: '🔮',
    tenses: ['irA', 'futuro'],
    models: ['hablar', 'tener'],
    verbs: ['comer', 'hablar', 'trabajar', 'vivir', 'tener', 'hacer', 'poder', 'decir', 'venir', 'salir', 'ir', 'ser'],
    what: [
      'Spanish has two futures. The everyday one is “ir a + infinitive”: “Voy a comer” = I’m going to eat. This is how most Mexicans talk about plans.',
      'The simple future (comeré = I will eat) is used for promises, predictions and more formal speech. It is also used to guess: “¿Dónde estará?” = Where could it be?',
    ],
    how: [
      '“Ir a”: conjugate ir (voy, vas, va, vamos, van) + a + the infinitive, unchanged: “Vamos a bailar.”',
      'Simple future: add these endings to the whole infinitive: -é, -ás, -á, -emos, -án. hablar → hablaré, hablarás…',
      'A few verbs use a short stem: tener → tendr-, hacer → har-, poder → podr-, decir → dir-, venir → vendr-, salir → saldr-, saber → sabr-, poner → pondr-, querer → querr-.',
    ],
    mexico: [
      '“Ahorita voy” (I’ll go in a bit) is the most Mexican future of all, and might mean in a minute… or much later.',
      'The simple future for guessing is very common: “Serán las cinco” = It must be about five.',
    ],
    examples: [
      ['Voy a comer con mi familia.', 'I’m going to eat with my family.'],
      ['¿Vas a venir a la fiesta?', 'Are you going to come to the party?'],
      ['Mañana tendré más tiempo.', 'Tomorrow I’ll have more time.'],
      ['Algún día viviremos en Oaxaca.', 'Some day we will live in Oaxaca.'],
    ],
    watch: ['Remember the “a”: “Voy a comer”, not “Voy comer”.', 'Future endings go on the full infinitive: hablaré (not hablé, which is past).'],
  },
  {
    id: 'preterito-regular',
    title: 'El pretérito: verbos regulares',
    en: 'Simple past: what happened',
    emoji: '⏮️',
    tenses: ['preterito'],
    models: ['hablar', 'comer', 'vivir'],
    verbs: ['hablar', 'comer', 'vivir', 'trabajar', 'escribir', 'comprar', 'llegar', 'buscar', 'pagar', 'aprender', 'bailar', 'tomar'],
    what: [
      'The pretérito is for completed actions at a specific time in the past: “Ayer comí tacos” = Yesterday I ate tacos.',
      'Signal words: ayer (yesterday), anoche (last night), el sábado pasado (last Saturday), hace dos días (two days ago), una vez (once).',
    ],
    how: [
      '-ar: -é, -aste, -ó, -amos, -aron (hablé, hablaste, habló, hablamos, hablaron).',
      '-er / -ir: -í, -iste, -ió, -imos, -ieron (comí, comiste, comió, comimos, comieron).',
      'Spelling changes in the yo form keep the sound: buscar → busqué, llegar → llegué, empezar → empecé.',
      'Accents matter: hablo (I speak) vs. habló (he spoke).',
    ],
    mexico: [
      'Mexicans use the pretérito where English uses “have done”: “¿Ya comiste?” = Have you eaten yet? “Ya llegué” = I’ve arrived / I’m here.',
      '“¿Cómo te fue?” (How did it go?) is a very common pretérito question.',
    ],
    examples: [
      ['Ayer trabajé diez horas.', 'Yesterday I worked ten hours.'],
      ['¿Ya comiste?', 'Have you eaten yet?'],
      ['Llegamos tarde al concierto.', 'We arrived late to the concert.'],
      ['Mis primos vivieron en Monterrey.', 'My cousins lived in Monterrey.'],
    ],
    watch: ['Nosotros is the same in present and past for -ar and -ir: hablamos, vivimos. Context tells which.', 'Don’t forget the accent on yo and él forms: hablé, habló.'],
  },
  {
    id: 'preterito-irregular',
    title: 'El pretérito: verbos irregulares',
    en: 'Irregular past: fui, tuve, hice…',
    emoji: '🌀',
    tenses: ['preterito'],
    models: ['ser', 'tener', 'hacer'],
    verbs: ['ser', 'ir', 'estar', 'tener', 'hacer', 'poder', 'querer', 'decir', 'venir', 'poner', 'dar', 'ver', 'traer', 'pedir', 'dormir'],
    what: [
      'Many common verbs have an irregular past. They are used constantly, so it pays to learn them as a set.',
      'ser and ir share the same past forms: fui, fuiste, fue, fuimos, fueron. “Fui al mercado” = I went to the market; “Fue increíble” = It was incredible.',
    ],
    how: [
      'Irregular stems take special endings without accents: -e, -iste, -o, -imos, -ieron.',
      'estar → estuv-, tener → tuv-, poder → pud-, poner → pus-, saber → sup-, querer → quis-, venir → vin-, hacer → hic- (él hizo).',
      'j-stems drop the i in ellos: decir → dije… dijeron, traer → traje… trajeron.',
      '-ir stem-changers change only in él and ellos: pedir → pidió, pidieron; dormir → durmió, durmieron.',
    ],
    mexico: [
      '“¿Cómo te fue?” “Me fue bien.” = How did it go? It went well.',
      '“Estuvo padrísimo” = It was super cool (estar in the past for how something was).',
    ],
    examples: [
      ['Fui a Cancún el año pasado.', 'I went to Cancún last year.'],
      ['Tuve que trabajar el domingo.', 'I had to work on Sunday.'],
      ['¿Qué hiciste ayer?', 'What did you do yesterday?'],
      ['Me dijeron que la fiesta estuvo padrísima.', 'They told me the party was awesome.'],
    ],
    watch: ['No accents on irregular forms: tuve, hizo (not tuvé, hizó).', '“Dijeron”, not “dijieron”.'],
  },
  {
    id: 'imperfecto',
    title: 'El imperfecto',
    en: 'Past habits and descriptions: used to / was -ing',
    emoji: '📼',
    tenses: ['imperfecto'],
    models: ['hablar', 'comer', 'ser'],
    verbs: ['hablar', 'comer', 'vivir', 'jugar', 'tener', 'estar', 'querer', 'trabajar', 'ser', 'ir', 'ver', 'poder'],
    what: [
      'The imperfecto describes the past without a clear beginning or end: habits (used to), ongoing actions (was doing), and background (time, weather, age, feelings).',
      '“De niño jugaba fútbol” = As a kid I used to play soccer. “Llovía” = It was raining. “Tenía diez años” = I was ten.',
    ],
    how: [
      '-ar: -aba, -abas, -aba, -ábamos, -aban (hablaba).',
      '-er / -ir: -ía, -ías, -ía, -íamos, -ían (comía, vivía).',
      'Only three irregular verbs: ser (era), ir (iba), ver (veía). That’s it!',
      'yo and él forms are the same, so use the pronoun when it isn’t clear: “Yo comía / ella comía”.',
    ],
    mexico: [
      '“Cuando era chavo…” (When I was a kid / young…) is how countless Mexican stories begin.',
      'Polite requests: “Quería pedirle un favor” = I wanted to ask you a favor (softer than “quiero”).',
    ],
    examples: [
      ['Cuando era niño vivía en Puebla.', 'When I was a kid I lived in Puebla.'],
      ['Mi abuelita siempre hacía tamales.', 'My grandma always used to make tamales.'],
      ['Eran las ocho y llovía.', 'It was eight o’clock and it was raining.'],
      ['Íbamos a la playa cada verano.', 'We used to go to the beach every summer.'],
    ],
    watch: ['Accent on nosotros for -ar: hablábamos. All -er/-ir forms have í: comía.'],
  },
  {
    id: 'pret-vs-imp',
    title: 'Pretérito vs. imperfecto',
    en: 'Which past tense do I use?',
    emoji: '⚖️',
    tenses: ['preterito', 'imperfecto'],
    models: ['comer'],
    verbs: ['comer', 'hablar', 'vivir', 'estar', 'tener', 'ir', 'ser', 'llegar', 'jugar', 'ver', 'trabajar', 'hacer'],
    what: [
      'Think of a movie: the imperfecto is the background scene (what was going on, how things were), and the pretérito is the event that happens (what happened).',
      '“Estaba en el camión cuando me llamó mi mamá.” = I was on the bus (background) when my mom called me (event).',
    ],
    how: [
      'Pretérito: finished events, a specific time, a sequence of actions, “once”: ayer, anoche, de repente (suddenly), una vez.',
      'Imperfecto: habits (siempre, cada día, de niño), descriptions, time and age, “was doing” in progress.',
      'Ask yourself: did it happen once and finish (pretérito), or was it the setting or a habit (imperfecto)?',
    ],
    mexico: ['Stories mix both all the time: “Íbamos por la carretera y de repente se ponchó la llanta.” = We were going down the highway and suddenly the tire blew out (very Mexican “ponchar”).'],
    examples: [
      ['Comía cuando sonó el teléfono.', 'I was eating when the phone rang.'],
      ['De niño iba a Acapulco; una vez fui a Cancún.', 'As a kid I used to go to Acapulco; once I went to Cancún.'],
      ['Hacía calor, así que compramos una nieve.', 'It was hot, so we bought an ice cream.'],
      ['Ayer llovió todo el día.', 'Yesterday it rained all day (a finished, bounded period).'],
    ],
    watch: ['Time with a clear limit uses pretérito, even if long: “Viví diez años en Guadalajara.”'],
  },
  {
    id: 'perfecto',
    title: 'El presente perfecto',
    en: 'Have done: he comido',
    emoji: '✅',
    tenses: ['perfecto'],
    models: ['hablar', 'comer'],
    verbs: ['hablar', 'comer', 'vivir', 'ir', 'ser', 'hacer', 'decir', 'ver', 'poner', 'escribir', 'volver', 'abrir'],
    what: [
      'The present perfect is “have done”: “He comido” = I have eaten. It connects the past to now: experiences (“¿Has ido a Oaxaca?”) and things that happened in a period that isn’t over (hoy, esta semana).',
    ],
    how: [
      'Conjugate haber: he, has, ha, hemos, han.',
      'Add the past participle: -ar → -ado (hablado), -er / -ir → -ido (comido, vivido).',
      'Irregular participles: hecho (hacer), dicho (decir), visto (ver), puesto (poner), escrito (escribir), vuelto (volver), abierto (abrir), roto (romper), muerto (morir).',
      'The participle never changes: “Ella ha comido”, “Ellos han comido”.',
    ],
    mexico: [
      'In Mexico the pretérito is often preferred: “¿Ya comiste?” is more common than “¿Ya has comido?”. The perfect is used most for life experiences: “¿Has probado el mole?” (Have you ever tried mole?)',
      '“Nunca he ido a Chiapas” = I have never been to Chiapas.',
    ],
    examples: [
      ['¿Has probado los chapulines?', 'Have you tried grasshoppers?'],
      ['Nunca he visto la nieve.', 'I have never seen snow.'],
      ['Hemos trabajado mucho esta semana.', 'We have worked a lot this week.'],
      ['¿Qué te han dicho?', 'What have they told you?'],
    ],
    watch: ['Don’t separate haber and the participle: “Ya he comido”, not “He ya comido”.'],
  },
  {
    id: 'condicional',
    title: 'El condicional',
    en: 'Would: comería, ¿podría…?',
    emoji: '🤔',
    tenses: ['condicional'],
    models: ['hablar', 'poder'],
    verbs: ['comer', 'hablar', 'vivir', 'poder', 'tener', 'hacer', 'decir', 'querer', 'salir', 'ir', 'ser', 'viajar'],
    what: [
      'The conditional is “would”: “Viviría en la playa” = I would live at the beach.',
      'It makes requests very polite: “¿Podría ayudarme?” = Could you help me?',
    ],
    how: [
      'Add -ía, -ías, -ía, -íamos, -ían to the whole infinitive: hablar → hablaría.',
      'Same short stems as the future: tendr-ía, har-ía, podr-ía, dir-ía, vendr-ía, saldr-ía, querr-ía, sabr-ía, pondr-ía.',
    ],
    mexico: [
      'Mexican Spanish is famously polite, and the conditional is everywhere in service: “¿Me podría dar la cuenta?”, “¿Le gustaría algo más?” (Would you like anything else?)',
      '“Me gustaría…” = I would like…, a softer way to say “quiero”.',
    ],
    examples: [
      ['Con más lana viajaría por todo México.', 'With more money I would travel all over Mexico.'],
      ['¿Me podría decir dónde está el metro?', 'Could you tell me where the subway is?'],
      ['Me gustaría un café de olla.', 'I would like a café de olla.'],
      ['Yo no haría eso.', 'I wouldn’t do that.'],
    ],
    watch: ['Conditional (comería = would eat) and imperfect (comía = used to eat) look alike. The conditional keeps the whole infinitive: com-er-ía.'],
  },
  {
    id: 'subjuntivo',
    title: 'El subjuntivo presente',
    en: 'Wishes, requests and doubts: quiero que vengas',
    emoji: '🙏',
    tenses: ['subjuntivo'],
    models: ['hablar', 'comer', 'tener'],
    verbs: ['hablar', 'comer', 'vivir', 'venir', 'tener', 'hacer', 'ir', 'ser', 'estar', 'poder', 'decir', 'llegar'],
    what: [
      'The subjunctive is a mood, not a tense: it shows that something is wanted, requested, possible or doubted rather than stated as fact.',
      'It appears after “que” when the first part expresses a wish, request, emotion or doubt: “Quiero que vengas” = I want you to come. “Ojalá que llueva” = I hope it rains.',
    ],
    how: [
      'Start from the yo form of the present and drop the -o: hablo → habl-, tengo → teng-, hago → hag-.',
      'Use the “opposite” vowel: -ar verbs take -e endings (hable, hables, hable, hablemos, hablen); -er / -ir take -a endings (coma, tengas, haga…).',
      'Irregular: ser → sea, ir → vaya, estar → esté, saber → sepa, dar → dé, haber → haya.',
      'Spelling changes keep the sound: llegar → llegue, buscar → busque, empezar → empiece.',
    ],
    mexico: [
      '“Ojalá” (I hope) is everywhere in Mexico: “Ojalá que te vaya bien” = I hope it goes well for you.',
      '“Que te vaya bien” on its own is a very common goodbye.',
      '“¿Quieres que te ayude?” = Do you want me to help you?',
    ],
    examples: [
      ['Quiero que vengas a la fiesta.', 'I want you to come to the party.'],
      ['Ojalá que no llueva mañana.', 'I hope it doesn’t rain tomorrow.'],
      ['Mi mamá quiere que estudie más.', 'My mom wants me to study more.'],
      ['Es importante que lleguemos temprano.', 'It’s important that we arrive early.'],
    ],
    watch: ['Same subject in both parts uses the infinitive: “Quiero ir” (I want to go), but “Quiero que vayas” (I want you to go).'],
  },
]

export function findUnit(id: string) {
  return conjCourse.find((u) => u.id === id)
}
