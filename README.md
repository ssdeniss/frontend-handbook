# Frontend Handbook

What a senior frontend developer should know: explanations, diagrams, tested code and interview questions, in English and Russian.

**Read it: https://ssdeniss.github.io/frontend-handbook/**

Progress, reviews and quiz results stay in your browser (`localStorage`). Nothing is sent anywhere.

## Run it

```sh
npm install
npm run dev     # http://localhost:5173, rebuilds when a file changes (reload the page yourself)
npm test        # builds, then checks the page in headless Chrome
```

`npm run build` writes the site to `dist/`. `dist/index.html` also works when opened as a file. If Chrome has another name on your computer: `CHROME=chromium npm test`.

## Where things are

```
src/
  index.html              the page around the sections
  outline.json            the order of groups and sections
  sections/<group>/<id>.html
  images/<section>/*.svg  diagrams; icons.svg holds the icons
  i18n/ru/<section>.json  "English text": "Russian text"; common.json for repeated texts
  i18n/not-translated.json  texts that stay English on purpose (code, names)
  css/                    main.css lists the files in order
  js/                     main.js starts everything
  files/                  coding-tasks.pdf, made by pdf.mjs
build.mjs                 src/ → dist/
test.mjs                  ids, links, translations, search, quiz
```

Diagrams are inserted into the page with `<!-- image: solid/name.svg -->`. They are part of the HTML, so they follow the theme and the language. Opened alone they have no colors.

## Change or add something

- **Edit a text:** change it in the section and change the same text in `i18n/ru/`. `npm test` prints every text without a translation, ready to copy.
- **Add a section:** create `sections/<group>/<id>.html`, add the id to `outline.json`, add `i18n/ru/<id>.json`.
- **Change a coding task:** run `npm run pdf` afterwards, so the PDF has the same text.
- **Never change** the `id` of an existing checkbox, and add new questions at the end of a section: saved progress depends on both.

Every push to `main` runs the checks and publishes the site.
