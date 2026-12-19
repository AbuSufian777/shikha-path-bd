# Shikha Path BD

A free, offline-first SSC/HSC pathway planner for Bangladeshi students, in Bangla and English. An original project inspired by student pathway-guidance ideas; all code and text are new.

## Features
- SSC/HSC level and Science, Business Studies or Humanities group selection
- Core subject guidance for each path, with Bangla subject names
- University admission roadmap with goal-based tips (engineering, medical, business, public university)
- **GPA helper** — type your marks, tick the 4th (optional) subject, and get your GPA. Only the part of the 4th subject's grade point above 2.00 is added as bonus (GP 5.00 gives +3.00), then the total is divided by the number of main subjects, capped at 5.00. This is a simplified helper; combined subjects and board rules can change the real result.
- **Study routine generator** — pick how many hours you can study each day and get a Saturday–Friday routine. Harder subjects come more often, every subject appears during the week, and Friday stays light for revision.
- Copy any plan, GPA result or routine as plain text to share, or print / save as PDF
- Deadline tracker saved in localStorage, sorted with days-left counting
- Bangla/English toggle, dark mode follows your phone, keyboard friendly
- PWA: installable and offline after first load
- No account, no tracking, no paid API

## Run locally

Open `index.html` in a browser, or serve the folder with any static server. It is a PWA and works offline after the first load.

## Tests

```bash
node tests/test.js
```

Always confirm exam and admission dates from official board, college and university notices.

## Licence

MIT — see `LICENSE`.
