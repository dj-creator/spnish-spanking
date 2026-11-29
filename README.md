# ¡Spnish Spanking! · Español de México

A website for learning **Mexican Spanish**: the Spanish people actually speak in Mexico (*¿qué onda?, ¿mande?, ahorita, camión, chamba, ¡qué padre!*).

## What's inside

| Section | What it does |
|---|---|
| **Aprender** | 6 units / 14 lessons: greetings, the taquería, family, getting around the city, Mexican slang, numbers and the mercado. Each lesson mixes new-word cards, multiple choice, typing, listening and sentence-building. |
| **Repasar** | Flashcards with spaced repetition ([FSRS](https://github.com/open-spaced-repetition/ts-fsrs), the algorithm Anki uses). Words from finished lessons are added automatically. |
| **Diccionario** | 14,000 words, searchable in Spanish or English (also finds conjugated forms: *comí* → *comer*). Each word shows its audio, syllables with the stress marked, a “say it like” guide in a Mexican accent, its meanings with Mexican ones flagged 🇲🇽, and real example sentences. |
| **Conjugar** | Conjugation tables for 45 common verbs in 6 tenses, Mexican style (*ustedes*, no *vosotros*). Any regular verb can be conjugated too. |
| **Videos** | Save YouTube videos to study, with Spanish subtitles turned on. |

Pronunciation uses the browser's built-in voices, preferring a Mexican Spanish (`es-MX`) voice. Progress is saved in your browser.

## Run it

```bash
npm install
npm run dev
```

Build the site for hosting: `npm run build` (output in `dist/`).

## Adding lessons

All course content lives in `src/data/course.ts`. Add a lesson by adding an object with `words` and `phrases`; the exercises are generated automatically. Add verbs in `src/data/verbs.ts`.

## Roadmap

- Host the site (GitHub Pages / Netlify)
- More units (food, work, feelings, past tense stories)
- Lessons built from YouTube video transcripts
- Phone app (the site is already installable; next step is wrapping it with Capacitor for the App Store / Google Play)

## Credits

Dictionary data: definitions from [Wiktionary](https://en.wiktionary.org) (CC BY-SA), example sentences from [Tatoeba](https://tatoeba.org) (CC BY 2.0 FR), word frequencies from FrequencyWords (CC BY-SA 3.0), all compiled by [doozan/spanish_data](https://github.com/doozan/spanish_data). Rebuild it with `python3 scripts/build_dictionary.py /path/to/spanish_data`.


Course structure (units → lessons → words and phrases) is inspired by [LibreLingo](https://github.com/LibreLingo/LibreLingo). All lesson content and code here is original.
