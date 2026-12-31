// Research: pick an area on the bar to filter papers; pick it again (or Show all) to reset.
// Headings, years and the review note disappear when they have no papers. #area-name also works.
(() => {
  const bar = document.querySelector('.tbar');
  if (!bar) return;
  const areas = [...bar.querySelectorAll('button')], all = document.querySelector('.tbar-all');
  const show = area => {
    areas.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === area)));
    bar.classList.toggle('picked', !!area);
    all.hidden = !area;
    document.querySelectorAll('.cite').forEach(c => { c.hidden = !!area && c.dataset.area !== area; });
    document.querySelectorAll('.year,.pub-group').forEach(g => { g.hidden = !g.querySelector('.cite:not([hidden])'); });
    // Number what is showing: publications count down, papers under review count up.
    document.querySelectorAll('.pub-group').forEach(g => {
      const nums = [...g.querySelectorAll('.cite:not([hidden]) .num')];
      nums.forEach((n, i) => { n.textContent = `[${g.querySelector('.year') ? nums.length - i : i + 1}]`; });
    });
  };
  const fromHash = () => {
    const area = location.hash.slice(1);
    if (areas.some(b => b.dataset.filter === area)) show(area);
  };
  areas.forEach(b => b.addEventListener('click', () => show(b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.filter)));
  all.addEventListener('click', () => { show(''); areas[0].focus({ preventScroll: true }); });
  addEventListener('hashchange', fromHash);
  fromHash();
})();

// Collaboration: choose a person in the graph to list shared papers.
(() => {
  const nodes = [...document.querySelectorAll('.node')];
  const pick = node => {
    const id = node.dataset.person;
    nodes.forEach(n => {
      n.classList.toggle('on', n === node);
      n.setAttribute('aria-pressed', String(n === node));
    });
    document.querySelectorAll('.spoke').forEach(s => s.classList.toggle('on', s.dataset.person === id));
    document.querySelectorAll('.net-card').forEach(c => { c.hidden = c.dataset.person !== id; });
  };
  nodes.forEach(n => {
    n.addEventListener('click', () => pick(n));
    n.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(n); }
    });
  });
})();

// Beyond Academia: map, distance bar and list share one selected ride.
(() => {
  const map = document.querySelector('.ridemap');
  if (!map) return;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const bars = [...document.querySelectorAll('.rt-bar button')];
  const routes = [...map.querySelectorAll('.route')];
  const marker = document.querySelector('.rt-bike');
  const bike = map.querySelector('.bike');
  const svg = map.querySelector('svg');
  let line, length, started, frame;

  const place = t => {
    const p = line.getPointAtLength(length * t);
    const q = line.getPointAtLength(Math.min(length, length * t + 1));
    const o = line.getPointAtLength(Math.max(0, length * t - 1));
    bike.setAttribute('transform', `translate(${p.x} ${p.y}) scale(${q.x < o.x ? -1 : 1} 1)`);
  };
  const ride = now => {
    started ??= now;
    const t = ((now - started) % 5200) / 4200; // ride for 4.2 s, rest for 1 s, repeat
    place(Math.min(1, t));
    frame = requestAnimationFrame(ride);
  };
  const select = id => {
    document.querySelectorAll('[data-ride]').forEach(el => {
      const on = el.dataset.ride === id;
      if (el.tagName === 'BUTTON') el.setAttribute('aria-pressed', String(on));
      else el.classList.toggle('on', on);
    });
    const bar = bars.find(b => b.dataset.ride === id);
    const total = bars.reduce((sum, b) => sum + +b.dataset.miles, 0);
    const before = bars.slice(0, bars.indexOf(bar)).reduce((sum, b) => sum + +b.dataset.miles, 0);
    marker.style.left = (before + bar.dataset.miles / 2) / total * 100 + '%';
    const color = getComputedStyle(bar).getPropertyValue('--c');
    document.querySelectorAll('.bike-color').forEach(g => g.style.setProperty('--b', color));
    svg.setAttribute('aria-label', `Map of five bike rides across China. Selected: ${bar.getAttribute('aria-label')}.`);
    line = routes.find(r => r.dataset.ride === id).querySelector('.line');
    length = line.getTotalLength();
    cancelAnimationFrame(frame);
    started = undefined;
    if (still) place(.5); else frame = requestAnimationFrame(ride);
  };
  document.querySelectorAll('[data-ride]').forEach(el => el.addEventListener('click', () => select(el.dataset.ride)));
  select('4');
})();

// Beyond Academia: enlarge photos.
(() => {
  const photos = [...document.querySelectorAll('.album button')];
  const box = document.querySelector('.lightbox');
  if (!photos.length || !box) return;
  const frame = box.querySelector('.lb-frame'), caption = box.querySelector('.lb-text');
  let at = 0;
  const show = i => {
    at = (i + photos.length) % photos.length;
    const button = photos[at], source = button.querySelector('img');
    const crop = ['crop-water', 'crop-fields'].find(c => button.classList.contains(c));
    const img = new Image();
    img.src = source.src;
    img.alt = source.alt;
    frame.className = 'lb-frame' + (crop ? ' lb-crop ' + crop : '');
    frame.replaceChildren(img);
    caption.textContent = source.alt;
  };
  photos.forEach((b, i) => b.addEventListener('click', () => { show(i); box.showModal(); }));
  box.querySelector('.lb-prev').addEventListener('click', () => show(at - 1));
  box.querySelector('.lb-next').addEventListener('click', () => show(at + 1));
  box.querySelector('.lb-close').addEventListener('click', () => box.close());
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });
})();
