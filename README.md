# حسن لاشين · ملف أعمال مرسوم بالإيد

A static portfolio in plain HTML, CSS and JavaScript. No build step, no libraries, no tracking.
The site is a small drawn world of three rooms that turn around you:

1. **The desk** (`#home`): tracing paper, radio, toolbox, tea glass, the closed notebook.
2. **The drawing board** (`#works`): eight selected projects pinned as sheets.
3. **The notebook** (`#about`, `#tools`): about, work log, tools, contact page.

Overlays: a project file (`#work/<id>`), all works (`#archive`) and the rooftop contact (`#contact`).
`print.html` is the A4 version (used as the CV link).

## Run it on your computer

The projects are read from `data/projects.json`, and browsers block that when `index.html`
is opened straight from the folder. Serve the folder instead:

```bash
cd portfolio
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Add a project

1. Make a folder `a/<id>/` and put the images in it as `.webp` (about 1600 px wide, under 200 KB each).
2. Add one entry to `data/projects.json` (copy an existing one). Fill only what is true;
   leave the rest as `null`, `""` or `[]` and the site hides it.
3. `"featured": true` puts it on the drawing board (the first eight are shown).
4. Tabs in the project file appear only when their field has content:
   `idea_ar`, `problem_ar`, `decisions`, `numbers` (each number needs a `source`), `result_ar`.

## Files

```
index.html          the world
print.html          A4 pages (cover, about, 8 projects, all works, contact)
css/style.css       all styles, in numbered sections
js/hints.js         the small first-visit signs (pencil, paper corner, pins, needle, lamp, radio)
js/main.js          rooms, overlays, notebook, sound, routes, English text
data/projects.json  every project
a/<id>/             project images
f/                  self-hosted fonts (Almarai, IBM Plex Sans Arabic, Aref Ruqaa, Anton, IBM Plex Mono)
```

## Notes

- Arabic is the main language; the ع/EN button switches the words only.
- `?hints=all` plays every first-visit sign once, for review.
- Respects reduced motion: no turning, no parallax, no sound.
- The office sound is made in the browser (WebAudio); there are no audio files.
- The portrait in `a/me/` is a sketch filter over a photo, a stand-in until a real hand drawing replaces it.
- This repository is private and GitHub Pages is off.
