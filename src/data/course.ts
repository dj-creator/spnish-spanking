// Mexican Spanish course content.
// Structure is inspired by LibreLingo's course format (units -> lessons -> words + phrases),
// but all content here is original.

export type Word = {
  es: string
  en: string
  /** Other English answers accepted when translating es -> en */
  alsoEn?: string[]
  /** Other Spanish answers accepted when translating en -> es */
  alsoEs?: string[]
  pos?: 'noun' | 'verb' | 'adj' | 'adv' | 'phrase' | 'interj' | 'num' | 'pron' | 'prep'
  /** Note about Mexican usage */
  mx?: string
  example?: [string, string]
}

export type Phrase = {
  es: string
  en: string
  alsoEs?: string[]
}

export type Lesson = {
  id: string
  title: string
  emoji: string
  intro: string
  words: Word[]
  phrases: Phrase[]
}

export type Unit = {
  id: string
  title: string
  subtitle: string
  color: string
  lessons: Lesson[]
}

export const course: Unit[] = [
  {
    id: 'saludos',
    title: 'Unidad 1 · Saludos',
    subtitle: 'Say hi like a chilango',
    color: 'var(--rosa)',
    lessons: [
      {
        id: 'hola',
        title: 'Hola',
        emoji: '👋',
        intro:
          'In Mexico people greet everyone: the bus driver, the señora at the tiendita, strangers in the elevator. "Buenos días" until noon, "buenas tardes" until dark, then "buenas noches".',
        words: [
          { es: 'hola', en: 'hello', alsoEn: ['hi'], pos: 'interj', example: ['¡Hola! ¿Cómo estás?', 'Hi! How are you?'] },
          { es: 'buenos días', en: 'good morning', pos: 'phrase', example: ['Buenos días, señora.', 'Good morning, ma’am.'] },
          { es: 'buenas tardes', en: 'good afternoon', pos: 'phrase' },
          { es: 'buenas noches', en: 'good night', alsoEn: ['good evening'], pos: 'phrase' },
          { es: 'adiós', en: 'goodbye', alsoEn: ['bye'], alsoEs: ['adios'], pos: 'interj' },
          { es: 'gracias', en: 'thank you', alsoEn: ['thanks'], pos: 'interj' },
        ],
        phrases: [
          { es: 'Hola, buenos días', en: 'Hello, good morning' },
          { es: 'Muchas gracias', en: 'Thank you very much' },
          { es: 'Adiós, buenas noches', en: 'Goodbye, good night' },
        ],
      },
      {
        id: 'que-onda',
        title: '¿Qué onda?',
        emoji: '🤙',
        intro:
          '"¿Qué onda?" is the classic casual Mexican "what’s up?". "¿Mande?" is the polite way to say "pardon?" when you didn’t hear someone, very Mexican.',
        words: [
          { es: '¿qué onda?', en: 'what’s up?', alsoEn: ['whats up', 'what is up'], alsoEs: ['que onda'], pos: 'phrase', mx: 'Casual greeting used all over Mexico.' },
          { es: '¿cómo estás?', en: 'how are you?', alsoEs: ['como estas'], pos: 'phrase' },
          { es: 'bien', en: 'well', alsoEn: ['good', 'fine'], pos: 'adv' },
          { es: '¿mande?', en: 'pardon?', alsoEn: ['excuse me?', 'what?', 'sorry?'], alsoEs: ['mande'], pos: 'interj', mx: 'Polite “what did you say?”. Using “¿qué?” can sound rude in Mexico.' },
          { es: 'mucho gusto', en: 'nice to meet you', alsoEn: ['pleased to meet you'], pos: 'phrase' },
          { es: 'nos vemos', en: 'see you', alsoEn: ['see you later'], pos: 'phrase' },
        ],
        phrases: [
          { es: '¿Qué onda? ¿Cómo estás?', en: 'What’s up? How are you?' },
          { es: 'Muy bien, gracias', en: 'Very well, thanks' },
          { es: 'Mucho gusto, nos vemos', en: 'Nice to meet you, see you' },
        ],
      },
      {
        id: 'presentarse',
        title: 'Me llamo…',
        emoji: '🙋',
        intro: 'Introduce yourself. In Mexico, use "usted" with elders and strangers to be respectful; "tú" with friends and people your age.',
        words: [
          { es: 'me llamo', en: 'my name is', pos: 'phrase', example: ['Me llamo Lupita.', 'My name is Lupita.'] },
          { es: 'yo', en: 'I', pos: 'pron' },
          { es: 'tú', en: 'you', alsoEs: ['tu'], pos: 'pron', mx: 'Informal “you”.' },
          { es: 'usted', en: 'you (formal)', alsoEn: ['you'], pos: 'pron', mx: 'Respectful “you” for elders, bosses, strangers.' },
          { es: 'soy de', en: 'I am from', alsoEn: ["i'm from"], pos: 'phrase' },
          { es: 'México', en: 'Mexico', alsoEs: ['mexico'], pos: 'noun' },
        ],
        phrases: [
          { es: 'Yo me llamo Ana', en: 'My name is Ana' },
          { es: 'Soy de México', en: 'I am from Mexico' },
          { es: '¿Usted es de México?', en: 'Are you from Mexico?' },
        ],
      },
    ],
  },
  {
    id: 'taqueria',
    title: 'Unidad 2 · En la taquería',
    subtitle: 'Order tacos like a local',
    color: 'var(--verde)',
    lessons: [
      {
        id: 'tacos',
        title: 'Los tacos',
        emoji: '🌮',
        intro:
          'Al pastor, suadero, bistec… At a taquería you order by number: "Me da tres de pastor, por favor." Every taco comes "con todo" (with onion and cilantro) unless you say otherwise.',
        words: [
          { es: 'el taco', en: 'the taco', alsoEs: ['taco'], pos: 'noun' },
          { es: 'la tortilla', en: 'the tortilla', alsoEs: ['tortilla'], pos: 'noun' },
          { es: 'la salsa', en: 'the salsa', alsoEn: ['the sauce'], alsoEs: ['salsa'], pos: 'noun' },
          { es: 'con todo', en: 'with everything', pos: 'phrase', mx: 'With onion and cilantro.' },
          { es: 'pica', en: 'it’s spicy', alsoEn: ['spicy', 'it is spicy'], pos: 'verb', mx: '“¿Pica?” = Is it spicy? Mexicans say “picante” or “pica”, not “caliente”.' },
          { es: 'por favor', en: 'please', pos: 'phrase' },
        ],
        phrases: [
          { es: 'Me da tres tacos, por favor', en: 'Can I have three tacos, please', alsoEs: ['Me da tres tacos por favor'] },
          { es: 'Con todo, por favor', en: 'With everything, please' },
          { es: '¿La salsa pica?', en: 'Is the salsa spicy?' },
        ],
      },
      {
        id: 'bebidas',
        title: 'Aguas frescas',
        emoji: '🥤',
        intro: '"Agua de jamaica" (hibiscus) and "agua de horchata" (rice-cinnamon) are classic drinks. A "refresco" is a soda.',
        words: [
          { es: 'el agua', en: 'the water', alsoEs: ['agua'], pos: 'noun', mx: '“Agua de…” also means a fruit drink: agua de jamaica, agua de limón.' },
          { es: 'el refresco', en: 'the soda', alsoEn: ['the soft drink'], alsoEs: ['refresco'], pos: 'noun' },
          { es: 'la horchata', en: 'the horchata', alsoEs: ['horchata'], pos: 'noun' },
          { es: 'frío', en: 'cold', alsoEs: ['fria', 'fría', 'frio'], pos: 'adj' },
          { es: 'quiero', en: 'I want', pos: 'verb' },
          { es: 'para llevar', en: 'to go', alsoEn: ['to take away', 'takeout'], pos: 'phrase' },
        ],
        phrases: [
          { es: 'Quiero un agua de jamaica', en: 'I want a hibiscus water' },
          { es: 'Un refresco frío, por favor', en: 'A cold soda, please' },
          { es: 'Es para llevar', en: 'It is to go' },
        ],
      },
      {
        id: 'la-cuenta',
        title: 'La cuenta',
        emoji: '💵',
        intro: 'Ask for the bill with "¿Me trae la cuenta?". Mexico uses pesos; prices often show "$" but mean pesos!',
        words: [
          { es: 'la cuenta', en: 'the bill', alsoEn: ['the check'], alsoEs: ['cuenta'], pos: 'noun' },
          { es: '¿cuánto es?', en: 'how much is it?', alsoEs: ['cuanto es'], pos: 'phrase' },
          { es: 'el peso', en: 'the peso', alsoEs: ['peso'], pos: 'noun' },
          { es: 'la propina', en: 'the tip', alsoEs: ['propina'], pos: 'noun' },
          { es: 'en efectivo', en: 'in cash', alsoEn: ['cash'], pos: 'phrase' },
          { es: 'con tarjeta', en: 'by card', alsoEn: ['with card', 'with a card'], pos: 'phrase' },
        ],
        phrases: [
          { es: '¿Me trae la cuenta, por favor?', en: 'Can you bring me the bill, please?' },
          { es: '¿Cuánto es?', en: 'How much is it?' },
          { es: 'Pago con tarjeta', en: 'I pay by card' },
        ],
      },
    ],
  },
  {
    id: 'familia',
    title: 'Unidad 3 · La familia',
    subtitle: 'Mamá, papá y la abuelita',
    color: 'var(--azul)',
    lessons: [
      {
        id: 'mi-familia',
        title: 'Mi familia',
        emoji: '👨‍👩‍👧',
        intro: 'Family is everything. Mexicans love diminutives: abuela → abuelita, hermano → hermanito. It sounds affectionate, not small.',
        words: [
          { es: 'la mamá', en: 'the mom', alsoEn: ['the mother', 'mom'], alsoEs: ['mamá', 'mama'], pos: 'noun' },
          { es: 'el papá', en: 'the dad', alsoEn: ['the father', 'dad'], alsoEs: ['papá', 'papa'], pos: 'noun' },
          { es: 'el hermano', en: 'the brother', alsoEs: ['hermano'], pos: 'noun' },
          { es: 'la hermana', en: 'the sister', alsoEs: ['hermana'], pos: 'noun' },
          { es: 'la abuelita', en: 'the grandma', alsoEn: ['grandma', 'the granny'], alsoEs: ['abuelita'], pos: 'noun', mx: 'Diminutive of “abuela”, used with love.' },
          { es: 'los hijos', en: 'the children', alsoEn: ['the kids', 'the sons'], alsoEs: ['hijos'], pos: 'noun' },
        ],
        phrases: [
          { es: 'Mi mamá es de Puebla', en: 'My mom is from Puebla' },
          { es: 'Tengo un hermano', en: 'I have a brother' },
          { es: 'Mi abuelita cocina mole', en: 'My grandma cooks mole' },
        ],
      },
      {
        id: 'la-casa',
        title: 'En casa',
        emoji: '🏠',
        intro: '"Mi casa es su casa" is real. Guests are always offered food: "¿Ya comiste?" (Have you eaten yet?).',
        words: [
          { es: 'la casa', en: 'the house', alsoEn: ['the home'], alsoEs: ['casa'], pos: 'noun' },
          { es: 'comer', en: 'to eat', pos: 'verb' },
          { es: 'la comida', en: 'the food', alsoEn: ['the meal', 'lunch'], alsoEs: ['comida'], pos: 'noun', mx: 'In Mexico “la comida” is the big afternoon meal (2–4 pm).' },
          { es: 'ya', en: 'already', alsoEn: ['yet'], pos: 'adv' },
          { es: 'ahorita', en: 'right now', alsoEn: ['in a moment', 'soon'], pos: 'adv', mx: 'Famously flexible: can mean now, in five minutes, or… eventually.' },
          { es: 'platicar', en: 'to chat', alsoEn: ['to talk'], pos: 'verb', mx: 'Mexican for “to chat” (Spain says “charlar”).' },
        ],
        phrases: [
          { es: '¿Ya comiste?', en: 'Have you eaten yet?', alsoEs: ['Ya comiste'] },
          { es: 'Mi casa es su casa', en: 'My house is your house' },
          { es: 'Ahorita platicamos', en: 'We’ll chat in a bit' },
        ],
      },
    ],
  },
  {
    id: 'ciudad',
    title: 'Unidad 4 · Por la ciudad',
    subtitle: 'Metro, camión y carro',
    color: 'var(--amarillo)',
    lessons: [
      {
        id: 'transporte',
        title: 'El transporte',
        emoji: '🚌',
        intro: 'In Mexico a bus is a "camión" (yes, the same word as truck), a car is a "carro" or "coche", and a "pesero" or "combi" is a minibus.',
        words: [
          { es: 'el camión', en: 'the bus', alsoEs: ['camion', 'el camion', 'camión'], pos: 'noun', mx: 'Mexican word for city bus.' },
          { es: 'el carro', en: 'the car', alsoEs: ['carro', 'el coche', 'coche'], pos: 'noun' },
          { es: 'el metro', en: 'the subway', alsoEn: ['the metro'], alsoEs: ['metro'], pos: 'noun' },
          { es: 'la parada', en: 'the stop', alsoEn: ['the bus stop'], alsoEs: ['parada'], pos: 'noun' },
          { es: 'bajar', en: 'to get off', pos: 'verb', mx: '“¡Bajan!” is what you shout to get off a pesero.' },
          { es: 'el boleto', en: 'the ticket', alsoEs: ['boleto'], pos: 'noun' },
        ],
        phrases: [
          { es: 'Voy en camión', en: 'I am going by bus', alsoEs: ['voy en el camion'] },
          { es: '¿Dónde está la parada?', en: 'Where is the stop?' },
          { es: 'Necesito un boleto', en: 'I need a ticket' },
        ],
      },
      {
        id: 'direcciones',
        title: '¿Dónde está?',
        emoji: '🧭',
        intro: 'Asking for directions. Mexicans are super helpful, even when they don’t know the way!',
        words: [
          { es: '¿dónde está?', en: 'where is it?', alsoEn: ['where is'], alsoEs: ['donde esta'], pos: 'phrase' },
          { es: 'a la derecha', en: 'to the right', alsoEn: ['on the right', 'right'], pos: 'phrase' },
          { es: 'a la izquierda', en: 'to the left', alsoEn: ['on the left', 'left'], pos: 'phrase' },
          { es: 'derecho', en: 'straight ahead', alsoEn: ['straight'], pos: 'adv', mx: '“Todo derecho” = keep going straight.' },
          { es: 'la esquina', en: 'the corner', alsoEs: ['esquina'], pos: 'noun' },
          { es: 'cerca', en: 'near', alsoEn: ['close'], pos: 'adv' },
        ],
        phrases: [
          { es: '¿Dónde está el metro?', en: 'Where is the subway?' },
          { es: 'Está en la esquina', en: 'It is on the corner' },
          { es: 'Siga derecho y a la derecha', en: 'Go straight and to the right' },
        ],
      },
    ],
  },
  {
    id: 'expresiones',
    title: 'Unidad 5 · Así se dice en México',
    subtitle: 'Slang you’ll actually hear',
    color: 'var(--naranja)',
    lessons: [
      {
        id: 'que-padre',
        title: '¡Qué padre!',
        emoji: '🎉',
        intro: '"Padre" and "chido" both mean cool. "¡Órale!" can mean wow, okay, or let’s go. "¡Ándale!" means come on / that’s right.',
        words: [
          { es: 'padre', en: 'cool', alsoEn: ['great', 'awesome'], pos: 'adj', mx: '“¡Qué padre!” = How cool!' },
          { es: 'chido', en: 'cool', alsoEn: ['great', 'awesome'], pos: 'adj', mx: 'Slang for cool or nice.' },
          { es: '¡órale!', en: 'wow!', alsoEn: ['okay', 'ok', 'lets go', 'wow'], alsoEs: ['orale'], pos: 'interj', mx: 'Surprise, agreement, or encouragement depending on tone.' },
          { es: '¡ándale!', en: 'come on!', alsoEn: ['hurry up', 'come on', 'thats right'], alsoEs: ['andale'], pos: 'interj' },
          { es: 'la chamba', en: 'the job', alsoEn: ['work', 'the work'], alsoEs: ['chamba'], pos: 'noun', mx: 'Slang for work. “Chambear” = to work.' },
          { es: 'la lana', en: 'money', alsoEn: ['the money', 'cash'], alsoEs: ['lana'], pos: 'noun', mx: 'Slang for money (literally “wool”).' },
        ],
        phrases: [
          { es: '¡Qué padre!', en: 'How cool!', alsoEs: ['que padre'] },
          { es: 'Tengo mucha chamba', en: 'I have a lot of work' },
          { es: 'No tengo lana', en: 'I don’t have money' },
        ],
      },
      {
        id: 'no-manches',
        title: '¡No manches!',
        emoji: '😲',
        intro:
          '"¡No manches!" = No way! It’s the friendly version of a ruder phrase. "Güey" (or "wey") means dude, used constantly between friends, but don’t use it with your boss or abuelita.',
        words: [
          { es: '¡no manches!', en: 'no way!', alsoEn: ['no way', 'you’re kidding'], alsoEs: ['no manches'], pos: 'interj' },
          { es: 'güey', en: 'dude', alsoEn: ['man', 'bro'], alsoEs: ['wey', 'guey'], pos: 'noun', mx: 'Very informal. Only with friends.' },
          { es: 'neta', en: 'truth', alsoEn: ['really', 'for real'], pos: 'noun', mx: '“¿Neta?” = Really? “La neta” = The truth.' },
          { es: 'fresa', en: 'posh', alsoEn: ['preppy', 'snobby'], pos: 'adj', mx: 'Literally “strawberry”; a stuck-up or preppy person.' },
          { es: 'cuate', en: 'buddy', alsoEn: ['friend', 'pal'], pos: 'noun' },
          { es: 'sale', en: 'okay', alsoEn: ['ok', 'deal', 'sure'], pos: 'interj', mx: '“¿Sale?” “¡Sale!” = Deal? Deal!' },
        ],
        phrases: [
          { es: '¿Neta? ¡No manches!', en: 'Really? No way!' },
          { es: 'Él es mi cuate', en: 'He is my buddy' },
          { es: 'Nos vemos mañana, ¿sale?', en: 'See you tomorrow, okay?' },
        ],
      },
    ],
  },
  {
    id: 'numeros',
    title: 'Unidad 6 · Números y el mercado',
    subtitle: 'Count, shop, bargain',
    color: 'var(--morado)',
    lessons: [
      {
        id: 'numeros-1-10',
        title: 'Del 1 al 10',
        emoji: '🔢',
        intro: 'Numbers you’ll use at the mercado every day.',
        words: [
          { es: 'uno', en: 'one', pos: 'num' },
          { es: 'dos', en: 'two', pos: 'num' },
          { es: 'tres', en: 'three', pos: 'num' },
          { es: 'cuatro', en: 'four', pos: 'num' },
          { es: 'cinco', en: 'five', pos: 'num' },
          { es: 'diez', en: 'ten', pos: 'num' },
        ],
        phrases: [
          { es: 'Dos tacos y un refresco', en: 'Two tacos and a soda' },
          { es: 'Son diez pesos', en: 'It is ten pesos', alsoEs: ['son 10 pesos'] },
          { es: 'Cinco tortillas, por favor', en: 'Five tortillas, please' },
        ],
      },
      {
        id: 'mercado',
        title: 'En el mercado',
        emoji: '🥑',
        intro: 'Vendors call out "¿Qué le damos, güerita?" or "¡Pásele, pásele!" (Come on in!). Prices are often per kilo.',
        words: [
          { es: 'el aguacate', en: 'the avocado', alsoEs: ['aguacate'], pos: 'noun' },
          { es: 'el jitomate', en: 'the tomato', alsoEs: ['jitomate'], pos: 'noun', mx: 'In central Mexico a red tomato is “jitomate”; “tomate” is the green tomatillo.' },
          { es: 'el kilo', en: 'the kilo', alsoEs: ['kilo'], pos: 'noun' },
          { es: 'barato', en: 'cheap', alsoEs: ['barata'], pos: 'adj' },
          { es: 'caro', en: 'expensive', alsoEs: ['cara'], pos: 'adj' },
          { es: '¡pásele!', en: 'come on in!', alsoEn: ['come in', 'come on in'], alsoEs: ['pasele'], pos: 'interj', mx: 'What market vendors shout to invite you over.' },
        ],
        phrases: [
          { es: '¿Cuánto cuesta el kilo?', en: 'How much does the kilo cost?' },
          { es: 'Un kilo de jitomate, por favor', en: 'A kilo of tomatoes, please' },
          { es: 'Está muy caro', en: 'It is very expensive' },
        ],
      },
    ],
  },
]

export const allLessons: Lesson[] = course.flatMap((u) => u.lessons)

export function findLesson(id: string): { lesson: Lesson; unit: Unit } | undefined {
  for (const unit of course) {
    const lesson = unit.lessons.find((l) => l.id === id)
    if (lesson) return { lesson, unit }
  }
  return undefined
}

export function wordId(w: Word): string {
  return w.es
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[¿?¡!]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

export const allWords: (Word & { id: string; lessonId: string })[] = (() => {
  const seen = new Set<string>()
  const out: (Word & { id: string; lessonId: string })[] = []
  for (const lesson of allLessons) {
    for (const w of lesson.words) {
      const id = wordId(w)
      if (seen.has(id)) continue
      seen.add(id)
      out.push({ ...w, id, lessonId: lesson.id })
    }
  }
  return out
})()
