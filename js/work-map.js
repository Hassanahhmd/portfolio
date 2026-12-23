/* A hand-drawn map of Greater Cairo with the places the projects are in. Areas only: no unit numbers and no client names.
   A phone's sheet is narrow and tall, so a place near an edge or a neighbour has its own spot there: phone: [x, y].
   x and y are percent of the sheet, from real coordinates (longitude 30.85 to 31.70, latitude 30.27 to 29.90). */
window.WorkMap = (() => {
  'use strict';
  const AREAS = [
    { id: 'new-cairo', ar: 'القاهرة الجديدة', en: 'New Cairo', x: 77, y: 71, phone: [79, 64], projects: ['retail-mivida', 'neoclassical-apartment'] },
    { id: 'october', ar: 'السادس من أكتوبر', en: '6th of October', x: 9, y: 85, phone: [18, 85], projects: ['kabbani-facades', 'qabbani-factories'] },
    { id: 'zayed', ar: 'الشيخ زايد', en: 'Sheikh Zayed', x: 15, y: 59, phone: [15, 55], projects: ['roof-design', 'cafe-zed', 'kitchen-2026', 'reception-sheikh-zayed'] },
    { id: 'giza', ar: 'الجيزة والدقي', en: 'Giza & Dokki', x: 39.5, y: 58, phone: [35, 63], projects: ['villa-giza', 'boys-bedroom', 'bathroom-360'] },
    { id: 'haram', ar: 'الهرم', en: 'Haram', x: 32.5, y: 78, phone: [34, 77], projects: ['haram-apartment'] },
    { id: 'mokattam', ar: 'المقطم', en: 'Mokattam', x: 54, y: 70, phone: [55, 70], projects: ['kitchen-mokattam', 'bedroom-mokattam', 'kitchen-mokattam-2', 'guest-suite', 'master-room-new'] },
    { id: 'obour', ar: 'العبور', en: 'Obour', x: 72, y: 15, projects: ['arabia-aluminium'] },
    { id: 'madinaty', ar: 'مدينتي', en: 'Madinaty', x: 91, y: 45, phone: [85, 45], projects: ['madinaty-apartment'] },
    { id: 'saudi', ar: 'السعودية', en: 'Saudi Arabia', x: 93, y: 90, phone: [82, 89], abroad: true, projects: ['saudi-detox-center'] }
  ];
  const FIRST = AREAS[0].id;

  const areaOf = id => AREAS.find(area => area.id === id) || AREAS[0];
  const projectsIn = (id, projects) => areaOf(id).projects.flatMap(key => projects.find(p => p.id === key) || []);

  const NILE = 'M530 500C505 440 478 400 462 352C445 300 456 262 428 216C402 172 352 152 330 118';
  const SKETCH = `<svg class="wm-ink" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
    <g class="wm-nile"><path d="${NILE}"/><path class="wm-branch" d="M330 118C306 78 236 52 150 -6M330 118C362 78 404 48 424 -6"/></g>
    <path class="wm-line" d="M300 330C292 250 360 214 440 208C540 200 622 236 640 306C654 372 596 420 510 424C400 430 312 408 300 330Z"/>
    <path class="wm-road" d="M300 330C220 318 120 330 -6 362M640 306C720 316 850 268 1006 214M600 242C660 180 700 110 760 -6M330 390C240 420 150 440 80 506M640 330C760 380 880 420 1006 436"/>
    <path class="wm-line" d="M212 402L236 362L260 402ZM250 386L262 368L284 402H260"/>
  </svg>`;

  function pinHTML(area, chosen, count, en) {
    const [px, py] = area.phone || [area.x, area.y];
    const name = en ? area.en : area.ar;
    const label = en ? `${name}, ${count} ${count === 1 ? 'project' : 'projects'}` : `${name}، عدد المشاريع ${count}`;
    return `<button type="button" class="wm-pin${area.abroad ? ' wm-abroad' : ''}" data-area="${area.id}" aria-pressed="${area.id === chosen}" aria-label="${label}" style="--x:${area.x}%;--y:${area.y}%;--px:${px}%;--py:${py}%"><i>${count}</i><span>${name}</span></button>`;
  }
  function html(chosen, projects, en) {
    const pins = AREAS.map(area => [area, projectsIn(area.id, projects).length]).filter(([, count]) => count);
    return `<div class="wm" role="group" aria-label="${en ? 'Map of the work' : 'خريطة الشغل'}" dir="ltr">${SKETCH}<span class="wm-word">${en ? 'The Nile' : 'النيل'}</span>${pins.map(([area, count]) => pinHTML(area, chosen, count, en)).join('')}</div>`;
  }

  return { FIRST, html, projectsIn, name: (id, en) => areaOf(id)[en ? 'en' : 'ar'] };
})();
