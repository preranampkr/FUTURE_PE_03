// Whisky, the live guide: a pixel cloud in the corner that explains each part of the page as you scroll.
// Tips come from data-guide="..." attributes on page sections, in page order.
(function () {
  if (typeof S === 'undefined' || !S.flurry) return;
  const NAME = window.GUIDE_NAME || 'Whisky';
  // extra frames: blink and a happy face
  S.flurry_blink = S.flurry.map((r, i) => i === 7 ? 'kcccccccccccccck' : r);
  S.flurry_happy = S.flurry.map((r, i) => i === 8 ? 'kccckckcckckccck' : r); // ^ ^ eyes
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Calm mode: the guide never pops up by itself while you read. It shows
  // a "Tap me for a tour" tag on the home page until the first tap, then waits; a small speech mark tells you it has a tip for this part.
  const home = !!document.querySelector('.h2hero');

  const box = document.createElement('div');
  box.className = 'guide';
  box.innerHTML = `
    <div class="gbubble" role="status" aria-live="polite">
      <div class="gname">${NAME} <span>· your guide</span></div>
      <p class="gtext"></p>
      <div class="gbtns"><button type="button" class="gprev" aria-label="Previous tip">◀</button><span class="gcount"></span><button type="button" class="gnext">Next ▶</button><button type="button" class="ghide" aria-label="Hide guide">Hide</button></div>
    </div>
    <button type="button" class="gbody" aria-label="Talk to ${NAME}"><span class="gsprite">${svg('flurry')}</span><span class="gshadow"></span></button>`;
  document.body.appendChild(box);
  if (home && !localStorage.getItem('guide-tapped')) box.classList.add('tip');
  const sprite = box.querySelector('.gsprite'), text = box.querySelector('.gtext'), count = box.querySelector('.gcount');

  const spots = [...document.querySelectorAll('[data-guide]')];
  if (!spots.length) { box.remove(); return; }
  let cur = -1, typing, manualUntil = 0, quietT;
  const quietSoon = (ms = 6500) => { clearTimeout(quietT); quietT = setTimeout(() => box.classList.add('quiet'), ms); };
  box.querySelector('.gbubble').addEventListener('mouseenter', () => clearTimeout(quietT));
  box.querySelector('.gbubble').addEventListener('mouseleave', () => quietSoon(3000));
  let hidden = localStorage.getItem('guide-hidden') === '1';
  box.classList.toggle('min', hidden);

  function face(name) { sprite.innerHTML = svg(name); }
  function say(i, fromUser, noScroll) {
    if (i < 0 || i >= spots.length || i === cur) return;
    cur = i;
    const msg = spots[i].dataset.guide;
    count.textContent = `${i + 1}/${spots.length}`;
    if (fromUser) { box.classList.remove('hop'); void box.offsetWidth; box.classList.add('hop'); }
    face('flurry_happy'); setTimeout(() => face('flurry'), 700);
    document.querySelectorAll('.gspot').forEach(e => e.classList.remove('gspot'));
    if (fromUser) spots[i].classList.add('gspot');
    clearInterval(typing);
    if (!fromUser) { box.classList.add('quiet', 'news'); return; }
    box.classList.remove('tip'); localStorage.setItem('guide-tapped', '1');
    box.classList.remove('quiet', 'news');
    if (reduce) { text.textContent = msg; quietSoon(9000); }
    else { let n = 0; text.textContent = ''; typing = setInterval(() => { n += 2; text.textContent = msg.slice(0, n); if (n >= msg.length) { clearInterval(typing); quietSoon(fromUser || i === 0 ? 9000 : 6500); } }, 18); }
    if (fromUser) manualUntil = Date.now() + 2500;
    if (fromUser && !noScroll) { spots[i].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); }
  }

  // follow the reader: the section nearest the middle of the screen
  const io = new IntersectionObserver(es => {
    if (Date.now() < manualUntil) return;
    const vis = es.filter(e => e.isIntersecting).map(e => spots.indexOf(e.target));
    if (vis.length) say(Math.min(...vis));
  }, { rootMargin: '-35% 0px -45% 0px' });
  spots.forEach(s => io.observe(s));

  box.querySelector('.gnext').onclick = () => say((cur + 1) % spots.length, true);
  box.querySelector('.gprev').onclick = () => say((cur - 1 + spots.length) % spots.length, true);
  box.querySelector('.ghide').onclick = () => { box.classList.add('min'); localStorage.setItem('guide-hidden', '1'); };
  box.querySelector('.gbody').onclick = () => {
    if (box.classList.contains('min')) { box.classList.remove('min'); localStorage.removeItem('guide-hidden'); }
    else if (box.classList.contains('quiet')) { const i = cur; cur = -1; say(i < 0 ? 0 : i, true, true); }
    else say((cur + 1) % spots.length, true);
  };

  // idle life: blink every few seconds
  if (!reduce) setInterval(() => { face('flurry_blink'); setTimeout(() => face('flurry'), 160); }, 6000);
  say(0);
})();
