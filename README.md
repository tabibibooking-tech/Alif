# Alif

A free site for learning Arabic from the first letter: the 28 letters with their
positional forms and sounds, the first 50 words with pictures, three practice
games, a short Egyptian phrasebook, and a 60-second animated intro.

Plain HTML, CSS and JavaScript. No build step, no framework, no tracking, no
account. Progress is kept in the browser's localStorage.

## Pages

- `index.html` — what the site is and where to start
- `alphabet.html` — letter grid, detail panel with the four forms, tracing pad
- `words.html` — the 50 words, grouped, tap to hear, mark as known
- `games.html` — match word to picture, hear-and-pick, vowel lab
- `phrases.html` — ten Egyptian Arabic phrases
- `intro.html` — 60-second animated intro

## Editing the content

All lesson content lives in `assets/data.js`: `letters`, `words`, `vowels`,
`phrases`. Add or change entries there and every page picks them up.

## Audio

No recorded audio is shipped. Pronunciation uses the device's Arabic speech
voice through the Web Speech API. If a device has no Arabic voice, the pages
still work without sound.

Published with GitHub Pages at https://tabibibooking-tech.github.io/Alif/
