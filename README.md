# حسن لاشين · ملف أعمال في مشاهد مرسومة

A static portfolio in plain HTML, CSS and JavaScript. No build step, no libraries, no tracking.
Six full-screen painted scenes, one per part of the site, with clickable spots placed on the real objects in each painting:

1. **The studio** (`#home`): the camera starts close on the hand at the desk and pulls back as you scroll. Spots on the drawing board, radio, notebook, samples tray, helmet and window.
2. **The easel** (`#work`): selected renders fade on the blank sheet; scrolling down dives the camera into the sheet and opens the stacked project cards, the marquee and the full archive with filters.
3. **The sketchbook** (`#about`): the about text writes itself onto the blank page, plus a ring of tools that swing.
4. **The site** (`#journey`): the work log as the orange flags on the road, joined by a dotted trail.
5. **The materials table** (`#beyond`): each material is a spot, plus draggable prints.
6. **The rooftop** (`#contact`): flickering bulbs, the phone opens WhatsApp, the tea glass opens email, Cairo clock.

`print.html` is the A4 version (used as the CV link).

## Run it on your computer

```bash
cd portfolio
python3 -m http.server 8000
```

Then open http://localhost:8000 (the projects are read from `data/projects.json`, which browsers block from a plain file).

## Add a project

1. Make a folder `a/<id>/` with `.webp` images (about 1600 px wide, under 200 KB each).
2. Add one entry to `data/projects.json`. Fill only what is true; leave the rest `null`, `""` or `[]` and the site hides it.
3. `"featured": true` puts it in the stacked cards and on the easel sheet (first eight).

## Files

```
index.html          the six scenes and overlays
print.html          A4 pages
css/v3.css          all styles
js/v3.js            camera, hotspots (in % of the 2560x1440 painting), motion, sound, routes, English text
scenes/             the six paintings as WebP at 1280, 1920 and 2560 px
data/projects.json  every project
a/<id>/             project images
f/                  self-hosted fonts
```

## Notes

- Arabic first; the EN button switches the words.
- On phones the scene pans left and right by dragging, instead of separate phone crops.
- Respects reduced motion: no zoom, no parallax, no dust, no dive.
- The room sound is made in the browser (WebAudio); there are no audio files.
- To move a spot, edit its `x`/`y` (percent of the painting) in `js/v3.js`.
- This repository is private and GitHub Pages is off.
