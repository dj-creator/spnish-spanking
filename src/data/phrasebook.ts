// Hand-written Mexican Spanish for common English phrases.
// The free translator checks this first, because machine translation tends to give
// textbook or Spain Spanish for exactly these everyday phrases.

export type PhraseEntry = { es: string; formal?: string; note?: string }

const raw: [string[], PhraseEntry][] = [
  [["what's up", 'whats up', 'sup', "what's up dude", "what's up man", "what's up bro"], { es: '¿Qué onda?', formal: '¿Cómo está?', note: '“¿Qué onda?” is the classic Mexican “what’s up?”.' }],
  [['how are you', "how's it going", 'how are you doing', "how's everything"], { es: '¿Cómo estás?', formal: '¿Cómo está usted?', note: 'Use “estás” with friends and “está usted” with elders or strangers.' }],
  [['what', 'pardon', 'sorry what', 'excuse me what', 'come again'], { es: '¿Mande?', note: 'In Mexico “¿Mande?” is the polite way to ask someone to repeat. A bare “¿Qué?” can sound rude.' }],
  [['cool', "that's cool", 'how cool', 'awesome', "that's awesome", 'so cool', "that's so cool"], { es: '¡Qué padre!', note: '“Padre” means cool in Mexico. “¡Qué chido!” works too.' }],
  [['no way', 'you are kidding', "you're kidding", 'no way dude', 'shut up'], { es: '¡No manches!', note: '“¡No manches!” is the friendly Mexican “no way!”.' }],
  [['really', 'for real', 'seriously', 'are you serious'], { es: '¿Neta?', note: '“¿Neta?” = really? “La neta” = the truth.' }],
  [['dude', 'bro', 'man'], { es: 'güey', note: '“Güey” (or “wey”) means dude. Only use it with friends.' }],
  [['ok', 'okay', 'deal', 'sounds good', 'sure', 'alright'], { es: 'Sale.', formal: 'Está bien.', note: '“¿Sale?” “¡Sale!” is Mexican for “Deal?” “Deal!”.' }],
  [["let's go", 'lets go', 'come on'], { es: '¡Vámonos!', note: '“¡Órale!” and “¡Ándale!” are also used to say come on / let’s go.' }],
  [['hurry up', 'hurry'], { es: '¡Ándale!', note: '“¡Ándale!” means hurry up, or that’s right.' }],
  [['wow', 'whoa'], { es: '¡Órale!', note: '“¡Órale!” shows surprise, agreement or encouragement depending on tone.' }],
  [['right now', 'in a minute', 'in a second', 'just a moment', 'one moment'], { es: 'Ahorita.', formal: 'Un momento, por favor.', note: '“Ahorita” can mean right now, in a bit, or eventually.' }],
  [['see you', 'see you later', 'see ya', 'later'], { es: 'Nos vemos.', note: '“Nos vemos” is the everyday goodbye.' }],
  [['see you tomorrow'], { es: 'Nos vemos mañana.' }],
  [['bye', 'goodbye'], { es: 'Adiós.', note: 'Friends also say “Bye” or “Nos vemos”.' }],
  [['hi', 'hello', 'hey'], { es: '¡Hola!' }],
  [['good morning'], { es: 'Buenos días.' }],
  [['good afternoon'], { es: 'Buenas tardes.' }],
  [['good evening', 'good night'], { es: 'Buenas noches.' }],
  [['thank you', 'thanks'], { es: 'Gracias.' }],
  [['thank you very much', 'thanks a lot', 'thank you so much'], { es: 'Muchas gracias.' }],
  [["you're welcome", 'you are welcome', 'no problem'], { es: 'De nada.', note: '“No hay de qué” and “Para servirle” are also common in Mexico.' }],
  [['nice to meet you', 'pleased to meet you'], { es: 'Mucho gusto.' }],
  [['excuse me'], { es: 'Disculpe.', note: 'Use “Con permiso” when you need to get past someone.' }],
  [['sorry', "i'm sorry", 'i am sorry'], { es: 'Perdón.', formal: 'Lo siento mucho.' }],
  [['please'], { es: 'Por favor.' }],
  [['the check please', 'check please', 'can i have the check', 'can you bring me the check', 'can you bring me the check please', 'the bill please'], { es: '¿Me trae la cuenta, por favor?', note: 'In Mexico the waiter won’t bring the bill until you ask for it.' }],
  [['how much is it', 'how much', 'how much does it cost', "how much is this"], { es: '¿Cuánto cuesta?', note: 'At a market you will also hear “¿A cómo?” (How much per kilo?).' }],
  [["i'm hungry", 'i am hungry'], { es: 'Tengo hambre.' }],
  [["i'm thirsty", 'i am thirsty'], { es: 'Tengo sed.' }],
  [["i'm tired", 'i am tired'], { es: 'Estoy cansado.', note: 'A woman says “cansada”.' }],
  [["i don't know", 'i dont know', 'no idea'], { es: 'No sé.', note: 'Casual: “Ni idea.”' }],
  [["i don't understand", 'i dont understand'], { es: 'No entiendo.' }],
  [['can you repeat that', 'can you say that again', 'say that again'], { es: '¿Me lo repite, por favor?', note: 'Or just: “¿Mande?”' }],
  [['do you speak english'], { es: '¿Hablas inglés?', formal: '¿Habla inglés?' }],
  [['where is the bathroom', "where's the bathroom", 'where is the restroom'], { es: '¿Dónde está el baño?' }],
  [["i don't have money", "i don't have any money", 'i have no money', "i'm broke"], { es: 'No tengo lana.', formal: 'No tengo dinero.', note: '“Lana” is Mexican slang for money.' }],
  [['money'], { es: 'la lana', formal: 'el dinero', note: '“Lana” is slang; “dinero” is neutral.' }],
  [['job', 'work'], { es: 'la chamba', formal: 'el trabajo', note: '“Chamba” is Mexican slang for work.' }],
  [['friend', 'buddy', 'pal'], { es: 'el cuate', formal: 'el amigo', note: '“Cuate” is a Mexican word for buddy; “compa” is common too.' }],
  [['bus'], { es: 'el camión', note: 'In Mexico a city bus is a “camión”.' }],
  [['car'], { es: 'el carro', note: 'Mexico says “carro” (Spain says “coche”).' }],
  [['cell phone', 'phone', 'cellphone', 'mobile phone'], { es: 'el celular' }],
  [['straw', 'drinking straw'], { es: 'el popote', note: 'Mexican word for a drinking straw.' }],
  [['tomato'], { es: 'el jitomate', note: 'In central Mexico a red tomato is “jitomate”; “tomate” is the green tomatillo.' }],
  [['avocado'], { es: 'el aguacate' }],
  [['cool (person)', 'cool person'], { es: 'buena onda', note: '“Es muy buena onda” = he/she is really cool.' }],
  [["he's cool", "she's cool", 'he is cool', 'she is cool'], { es: 'Es buena onda.', note: '“Buena onda” describes a cool, nice person.' }],
  [['what time is it'], { es: '¿Qué hora es?' }],
  [["let's eat", 'lets eat'], { es: '¡Vamos a comer!' }],
  [['cheers'], { es: '¡Salud!' }],
  [['happy birthday'], { es: '¡Feliz cumpleaños!' }],
  [['i love you'], { es: 'Te quiero.', note: '“Te amo” is stronger, for a partner.' }],
  [['go ahead', 'after you'], { es: 'Pásele.', note: 'Shopkeepers say “¡Pásele!” to invite you in.' }],
  [['of course'], { es: '¡Claro!', note: 'Also very Mexican: “¡Cómo no!”' }],
  [['what a shame', "that's too bad"], { es: '¡Qué lástima!' }],
  [['be careful', 'careful'], { es: '¡Aguas!', formal: '¡Cuidado!', note: '“¡Aguas!” is the Mexican heads-up shout.' }],
]

export function normalizeEnglish(s: string): string {
  return s
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[^a-z' ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export const phrasebook = new Map<string, PhraseEntry>()
for (const [keys, entry] of raw) for (const k of keys) phrasebook.set(normalizeEnglish(k), entry)
