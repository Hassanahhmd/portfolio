# حسن لاشين · ملف أعمال في مشاهد مرسومة

## How to fill a project (اقرا ده قبل ما تضيف بيانات مشروع)

Every project line on the site comes from `data/projects.json`, and every one of those lines is hidden while it is empty. Nothing on the site invents a number, a duration, a client result or a problem.

`data/projects-todo.csv` is the template for the 40 projects. It has one row per project id and these columns:

| column | line on the site |
| --- | --- |
| `built` | `yes` shows the built badge, `no` shows the design badge |
| `area_m2` | Area, shown as `… m²` |
| `duration_months` | Duration, shown as `… months` |
| `problem_ar` / `problem_en` | "The brief" |
| `decision_ar` / `decision_en` | "Design decisions" (one line) |
| `result_ar` / `result_en` | "Result" |

How to fill it: write the value in the Arabic column and, if you want the English version of the site to say it too, in the English column. Leave a cell empty if you do not have that fact; an empty cell means the line does not appear at all. When a row is filled, copy its values into the matching project in `data/projects.json` under the same key names (`area_m2`, `duration_months`, `problem_ar`, `problem_en`, `decision_ar`, `decision_en`, `result_ar`, `result_en`, `built`), and the card and the project window pick them up with no other change.

طريقة الاستخدام: اكتب المعلومة في العمود العربي، ولو عايز النسخة الإنجليزية تقولها كمان اكتبها في العمود الإنجليزي. سيب الخانة فاضية لو مش عندك المعلومة، والخانة الفاضية معناها إن السطر مش هيظهر خالص. لما تخلص صف، انقل قيمه للمشروع بتاعه في `data/projects.json` بنفس أسماء الأعمدة.

A static portfolio in plain HTML, CSS and JavaScript. No build step, no libraries, no tracking.
Six full-screen painted scenes, one per part of the site, with clickable spots placed on the real objects in each painting:

1. **The studio** (`#home`): the camera starts close on the hand at the desk and pulls back as you scroll. Spots on the drawing board, radio, notebook, samples tray, helmet and window.
2. **The easel** (`#work`): selected renders fade on the blank sheet; scrolling down dives the camera into the sheet and opens the stacked project cards, the marquee and the full archive with filters.
3. **The sketchbook** (`#about`): the about text writes itself onto the blank page, plus a ring of tools that swing.
4. **The site** (`#journey`): the work log as the orange flags on the road, joined by a dotted trail.
5. **The materials table** (`#beyond`): each material is a spot, plus draggable prints.
6. **The rooftop** (`#contact`): flickering bulbs, the phone opens WhatsApp, the tea glass opens email, Cairo clock.

`print.html` is the A4 version (the Portfolio link). `Hassan-Lasheen-CV.pdf` is the one-page CV (the CV link).

### Motion and speed (v4)
- The opening plays once per visit: a pen line, then the sheet parts over a scene that is already live. `js/play.js` adds the pencil (drag on a painting), the compass mark (tap), the lamp and the tilting cards. Reduced motion turns all of it off.
- Only the scene on screen is rendered; the others are `hidden`, and their paintings load just before they are needed (on explicit navigation).
- One animation clock (`Tick`) runs only while something is moving: camera lean, scene zoom, cursor, dust. When nothing moves it stops completely.
- Moving between scenes opens the next painting as a growing circle from the spot you clicked, while the camera flies into that spot.
- A rail of six dots on the right jumps to any scene. Project cards are folder sheets with a tab, renders open like a curtain as you scroll.
- `a/me/hassan.webp` and `a/me/portrait.webp` are cut from his real photo; the painted figure in scenes 01 and 07 is replaced by new Gemini scenes when they arrive.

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
- This repository and its GitHub Pages site are public. Only the web-ready drawing sheets belong here. Keep DXF and source PNG files in private storage, never in this repository or the Pages artifact.
- Removing tracked source files from the current site does not remove them from earlier commits, forks, caches or copies; treat formerly public files as already disclosed.
