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
Four parts, kept calm on purpose (a visitor should never need instructions):

1. **Home** (`#studio`): the painted studio, one line, one button and three projects.
2. **Work** (`#work`): a picture grid. It opens on the featured projects, "All projects" shows the rest, and the filter is the project type (`sector`). A picture opens the project file.
3. **About** (`#about`): the sketchbook, what he does, and his path year by year.
4. **Contact** (`#contact`): the rooftop, WhatsApp and email, the rest as links.

Links from the older six-scene site (`#works`, `#journey`, `#materials`...) are mapped in `OLD_LINKS` in `js/v3.js`.

Scrolling carries on from part to part both ways: up past the top of Work goes back to Home, down past its end goes to About.
**The compass** (top corner, "Menu" on phones) lists the parts, the full project archive, his path, the links and the studio sound. The sound is synthesised in `js/sound.js` and never plays until it is switched on.

`print.html` is the A4 version, the source of the two portfolio PDFs. `Hassan-Lasheen-CV.pdf` is the one-page CV (the CV link).

### Motion and speed (v4)
- The opening plays once per visit: a pen line, then the sheet parts over a scene that is already live. The three home cards tilt toward the pointer. Reduced motion turns it off.
- Only the scene on screen is rendered; the others are `hidden`, and their paintings load just before they are needed.
- One animation clock (`Tick`) runs only while something is moving. When nothing moves it stops completely.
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
3. Run `python tools/small-pictures.py` (needs Pillow). It writes the picture sizes and the small copies that phones download.
4. A 3D tour is a project with a `tour` field: `{"kind": "web", "src": page, "cover": picture}` for a walk in the browser, `"film"` with an mp4 for a film of one. It gets a start button in the project window and joins the "3D tours" filter.
5. `"featured": true` puts it on the first view of the work (nine fill three rows; the first three are on the home page, and `index.html` holds a copy of those three cards so they show before the data arrives).

## Files

```
index.html          the scenes, the work page and the overlays
print.html          A4 pages
css/v3.css          all styles
js/v3.js            camera, work grid, project files, compass, motion, routes, language
js/sound.js         the studio sound (Web Audio, no file to download): the header button, the radio in the painting, the menu
tools/              small-pictures.py, the picture copies
scenes/             the paintings as WebP at 1280, 1920 and 2560 px
data/projects.json  every project
a/<id>/             project images; t/, s/ and m/ inside hold their 320, 640 and 1080 px copies
f/                  self-hosted fonts
```

## Notes

- Opens in English; the header button switches to Arabic and back.
- On phones the scene pans left and right by dragging, instead of separate phone crops.
- On a weak connection the page shows outlines that glow until the content arrives, asks for the projects three times, then offers a "Try again" button.
- Respects reduced motion: no zoom, no parallax, no dust.
- This repository and its GitHub Pages site are public. Only the web-ready drawing sheets belong here. Keep DXF and source PNG files in private storage, never in this repository or the Pages artifact.
- Removing tracked source files from the current site does not remove them from earlier commits, forks, caches or copies; treat formerly public files as already disclosed.
