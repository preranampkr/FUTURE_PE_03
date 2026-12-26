// Movement: scroll reveals, counting numbers, typing search bar, reading progress with a running Flurry.
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. reveal on scroll
  const rev = document.querySelectorAll('.reveal, .prose > h2, .prose > .tablewrap, .card, .step, .widget');
  if (!reduce && 'IntersectionObserver' in window) {
    rev.forEach(e => e.classList.add('pre'));
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    rev.forEach(e => io.observe(e));
  }

  // 2. count-up numbers
  document.querySelectorAll('[data-count]').forEach(el => {
    const to = +el.dataset.count, fmt = n => Math.round(n).toLocaleString('en-IN');
    if (reduce) { el.textContent = fmt(to); return; }
    el.textContent = '0';
    const io = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return; io.disconnect();
      const t0 = performance.now();
      const step = t => { const k = Math.min(1, (t - t0) / 1100); el.textContent = fmt(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
    io.observe(el);
  });

  // 3. typing search bar (home): types a real search, then shows which article answers it
  const sb = document.getElementById('typer');
  if (sb && window.SEARCHES) {
    const q = sb.querySelector('.q'), res = document.getElementById('typer-res');
    let i = 0;
    const show = s => { res.innerHTML = `<a href="${s.href}"><span class="ru">your blog › ${s.slug}</span><b>${s.title}</b><span class="rd">${s.desc}</span></a>`; res.classList.remove('pop'); void res.offsetWidth; res.classList.add('pop'); };
    async function loop() {
      const s = window.SEARCHES[i % window.SEARCHES.length]; i++;
      if (reduce) { q.textContent = s.q; show(s); return; }
      res.classList.add('fade');
      for (let n = q.textContent.length; n >= 0; n--) { q.textContent = q.textContent.slice(0, n); await new Promise(r => setTimeout(r, 18)); }
      for (let n = 1; n <= s.q.length; n++) { q.textContent = s.q.slice(0, n); await new Promise(r => setTimeout(r, 55 + Math.random() * 40)); }
      await new Promise(r => setTimeout(r, 350));
      res.classList.remove('fade'); show(s);
      setTimeout(loop, 3600);
    }
    loop();
  }

  // 4. reading progress (articles): a little Flurry runs along the top
  const prose = document.getElementById('prose');
  if (prose && window.svg) {
    const bar = document.createElement('div'); bar.className = 'readbar';
    bar.innerHTML = `<i></i><span class="runner">${svg('flurry')}</span>`;
    document.body.appendChild(bar);
    const fill = bar.querySelector('i'), run = bar.querySelector('.runner');
    let lastY = 0;
    const upd = () => {
      const r = prose.getBoundingClientRect(), total = r.height - innerHeight * .6;
      const k = Math.max(0, Math.min(1, -r.top / Math.max(1, total)));
      fill.style.width = (k * 100) + '%'; run.style.left = `calc(${k * 100}% - ${k * 26}px)`;
      run.classList.toggle('back', scrollY < lastY); lastY = scrollY;
      run.classList.toggle('done', k > .985);
    };
    addEventListener('scroll', upd, { passive: true }); upd();
  }

  // 5. floating desserts in heroes: gentle parallax
  const floats = document.querySelectorAll('.float');
  if (floats.length && !reduce) addEventListener('scroll', () => floats.forEach((f, i) => f.style.translate = `0 ${scrollY * (0.08 + (i % 3) * 0.05)}px`), { passive: true });
})();
