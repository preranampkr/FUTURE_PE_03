// Three in-article tools. Prices: one local café's published menu (Dec 2026). Mounted on <div data-widget="...">.
(function () {
  const rs = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const el = (h) => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstChild; };
  const spr = (s, w = 40) => `<span class="spr" style="width:${w}px;height:${w}px" data-s="${s}">${window.svg ? svg(s) : ''}</span>`;
  const seg = (name, opts, cur) => `<div class="seg" data-seg="${name}">${opts.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${v == cur}">${t}</button>`).join('')}</div>`;
  const bindSeg = (root, cb) => root.querySelectorAll('[data-seg]').forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); cb(g.dataset.seg, b.dataset.v);
  }));

  // ---------- 1. cake size calculator ----------
  function cakeSize(host) {
    const SIZES = [{ k: '1 kg', g: 1000, lo: 1200, hi: 1400, s: 'wedding' }, { k: '600 g', g: 600, lo: 650, hi: 800, s: 'cake' }, { k: 'Bento', g: 200, lo: 350, hi: 450, s: 'bento' }];
    const st = { guests: 10, gpp: 100, buffer: 0 };
    host.innerHTML = `<div class="widget"><div class="wt">🎂 HOW MUCH CAKE DO I NEED?</div>
      <label for="cs-g">Guests: <span id="cs-gv">10</span></label><input id="cs-g" type="range" min="1" max="60" value="10">
      <label>What kind of party?</label>${seg('gpp', [[70, 'After a big meal'], [100, 'Normal party'], [130, 'Cake is the main event']], 100)}
      <label>Leftovers?</label>${seg('buffer', [[0, 'No leftovers'], [0.15, 'A little extra (+15%)']], 0)}
      <div class="result" aria-live="polite" id="cs-out"></div>
      <p class="note">Bento counted as ~2 servings. Prices: standard flavours on one local café's menu (Dec 2026); custom designs may cost more. Always confirm with the bakery.</p></div>`;
    const out = host.querySelector('#cs-out');
    function calc() {
      const need = st.guests * st.gpp * (1 + st.buffer);
      let best = null;
      for (let a = 0; a <= 12; a++) for (let b = 0; b <= 3; b++) for (let c = 0; c <= 2; c++) {
        const g = a * 1000 + b * 600 + c * 200; if (g < need || a + b + c === 0) continue;
        const lo = a * 1200 + b * 650 + c * 350, n = a + b + c;
        const score = lo + n * 200; // each extra box = more to carry and store, so only split when it really saves money
        if (!best || score < best.score) best = { a: [a, b, c], g, lo, hi: a * 1400 + b * 800 + c * 450, n, score };
      }
      const parts = best.a.map((n, i) => n ? `${n} × ${SIZES[i].k}` : '').filter(Boolean);
      out.innerHTML = `<div class="kicker">YOU NEED ABOUT ${(need / 1000).toFixed(2).replace(/\.?0+$/, '')} KG</div>
        <div class="big">${parts.join(' + ')}</div>
        <div class="boxes">${best.a.flatMap((n, i) => Array(n).fill(`<div class="bx">${spr(SIZES[i].s, i ? 40 : 52)}${SIZES[i].k}</div>`)).join('')}</div>
        <div><b>${(best.g / 1000).toFixed(1)} kg total</b> · about ${Math.floor(best.g / st.gpp)} slices of ${st.gpp} g · <b>${rs(best.lo)}–${rs(best.hi)}</b> · ${rs(best.lo / st.guests)}–${rs(best.hi / st.guests)} per person</div>
        ${best.n > 1 ? `<div class="note">Tip: make one cake the decorated "cutting" cake and keep the rest plain in the kitchen. ${best.a[0] && best.a[1] === 0 && best.a[0] > 1 ? 'Try two flavours.' : ''}</div>` : ''}`;
    }
    host.querySelector('#cs-g').addEventListener('input', e => { st.guests = +e.target.value; host.querySelector('#cs-gv').textContent = st.guests; calc(); });
    bindSeg(host, (k, v) => { st[k] = +v; calc(); });
    calc();
  }

  // ---------- 2. hostel surprise budget planner ----------
  function budget(host) {
    const ITEMS = [
      ['Bento cake', 350, 'menu: ₹350–₹450', 1], ['600 g cake', 650, 'menu: ₹650–₹800', 0], ['Cheesecake slice', 150, 'menu: ₹140–₹165', 0],
      ['Cake pops', 35, 'menu: ₹35 each', 6], ['Cupcakes', 50, 'menu: ₹40–₹65 each', 0], ['Cookie-dough tin (gift)', 550, 'menu: ₹550–₹600', 0],
      ['Tea for the gang', 25, 'menu: ₹25 each, in-store', 0], ['Candles + lighter', 60, 'your estimate', 1], ['Sticky notes + chart paper', 90, 'your estimate', 1],
      ['Balloons (if allowed)', 80, 'your estimate', 0], ['Photo prints', 100, 'your estimate', 0]];
    const st = { budget: 1000, people: 4, items: ITEMS.map(i => ({ n: i[0], p: i[1], src: i[2], q: i[3] })) };
    host.innerHTML = `<div class="widget"><div class="wt">🎉 HOSTEL SURPRISE BUDGET PLANNER</div>
      <div class="row2"><div><label for="bp-b">Total budget (₹)</label><input id="bp-b" type="number" min="0" step="50" value="1000"></div>
      <div><label for="bp-p">Friends splitting the cost</label><input id="bp-p" type="number" min="1" max="40" value="4"></div></div>
      <label>Quantities (edit your own price estimates for decor)</label>
      <div class="items" id="bp-items"><div class="it" style="background:none;font-weight:800;font-size:13px;padding-top:0;padding-bottom:0"><span>Item</span><span>Price ₹</span><span>Qty</span></div>${st.items.map((it, i) => `<div class="it"><span>${it.n}<small>${it.src}</small></span>
        <input type="number" min="0" value="${it.p}" data-p="${i}" aria-label="${it.n} price" ${/menu/.test(it.src) ? 'readonly' : ''}>
        <input type="number" min="0" max="30" value="${it.q}" data-q="${i}" aria-label="${it.n} quantity"></div>`).join('')}</div>
      <div class="result" id="bp-out" aria-live="polite"></div></div>`;
    const out = host.querySelector('#bp-out');
    function calc() {
      const tot = st.items.reduce((s, it) => s + it.p * it.q, 0), left = st.budget - tot, pct = st.budget ? Math.min(100, tot / st.budget * 100) : 100;
      const hasCake = st.items.slice(0, 3).some(it => it.q > 0);
      out.innerHTML = `<div class="kicker">${left >= 0 ? 'UNDER BUDGET ✓' : 'OVER BUDGET'}</div>
        <div class="big">${rs(tot)} <span style="font-size:18px">of ${rs(st.budget)}</span></div>
        <div class="bar ${left < 0 ? 'over' : ''}"><i style="width:${pct}%"></i></div>
        <div>${left >= 0 ? `${rs(left)} left over` : `${rs(-left)} over: try cake pops instead of a second cake`} · <b>${rs(tot / Math.max(1, st.people))} each</b> split ${st.people} ways</div>
        ${hasCake ? '' : '<div class="note">⚠ No cake yet! Even one cheesecake slice with a candle counts.</div>'}`;
    }
    host.querySelector('#bp-b').addEventListener('input', e => { st.budget = +e.target.value || 0; calc(); });
    host.querySelector('#bp-p').addEventListener('input', e => { st.people = Math.max(1, +e.target.value || 1); calc(); });
    host.querySelector('#bp-items').addEventListener('input', e => {
      const t = e.target; if (t.dataset.q) st.items[t.dataset.q].q = Math.max(0, +t.value || 0); if (t.dataset.p) st.items[t.dataset.p].p = Math.max(0, +t.value || 0); calc();
    });
    calc();
  }

  // ---------- 3. exam-week reward planner ----------
  function exam(host) {
    const st = { days: 10, exams: new Set([3, 5, 7, 10]), daily: 60, sleep: '00:30' };
    host.innerHTML = `<div class="widget"><div class="wt">🌙 EXAM-WEEK REWARD PLANNER</div>
      <div class="row2"><div><label for="ex-d">Days in your exam period</label><input id="ex-d" type="number" min="3" max="21" value="10"></div>
      <div><label for="ex-s">Usual bedtime</label><input id="ex-s" type="time" value="00:30"></div></div>
      <label>Tap the days you have an exam</label><div class="daypick" id="ex-pick"></div>
      <label>Your study-day treat (every other day; plain tea on the rest)</label>${seg('daily', [[25, 'Tea · ₹25'], [60, 'Tea + cake pop · ₹60'], [70, 'Hot chocolate · ₹70']], 60)}
      <div class="result" id="ex-out" aria-live="polite"></div>
      <p class="note">Prices from one café's menu near campus (Dec 2026). Small treats as planned rewards, big ones after papers, and no sugar or caffeine close to bed.</p></div>`;
    const pick = host.querySelector('#ex-pick'), out = host.querySelector('#ex-out');
    const t2m = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; }, m2t = m => { m = (m + 1440) % 1440; return `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')} ${m >= 720 ? 'PM' : 'AM'}`; };
    function drawPick() { pick.innerHTML = Array.from({ length: st.days }, (_, i) => `<button type="button" data-d="${i + 1}" aria-pressed="${st.exams.has(i + 1)}">D${i + 1}</button>`).join(''); }
    function calc() {
      [...st.exams].forEach(d => d > st.days && st.exams.delete(d));
      const last = Math.max(0, ...st.exams), sl = t2m(st.sleep);
      const small = st.daily >= 70 ? ['Hot chocolate', 70] : st.daily >= 60 ? ['Tea + a cake pop', 60] : ['Tea', 25];
      let total = 0, n = 0;
      const days = Array.from({ length: st.days }, (_, i) => {
        const d = i + 1;
        if (d === last) { total += 280; return `<div class="day last"><b>Day ${d} · LAST EXAM 🎉</b>After the paper: thickshake (₹130) + Sizzling Brownie (₹150) with the batch. You earned it.</div>`; }
        if (st.exams.has(d)) { n++; total += 150; return `<div class="day ex"><b>Day ${d} · Exam ${n}</b>After the paper: a brownie or cheesecake (~₹150). Then a nap, then the next subject.</div>`; }
        if (st.exams.has(d + 1)) { total += 25; return `<div class="day"><b>Day ${d} · Night before</b>One ₹25 tea break by ${m2t(sl - 360)}. No big sugar. Sleep by ${m2t(sl)}.</div>`; }
        const alt = d % 2 ? small : ['Tea', 25]; total += alt[1];
        return `<div class="day"><b>Day ${d} · Study</b>After 2 study blocks: ${alt[0]} (₹${alt[1]}). Walk there, 20-min break.</div>`;
      });
      out.innerHTML = `<div class="kicker">${st.exams.size} EXAM${st.exams.size === 1 ? '' : 'S'} · ${st.days} DAYS</div>
        <div class="big">${rs(total)} for the whole exam period</div>
        <div>Last caffeine around <b>${m2t(sl - 360)}</b> · last sweet treat around <b>${m2t(sl - 180)}</b></div>
        <div class="days">${days.join('')}</div>`;
    }
    pick.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = +b.dataset.d; st.exams.has(d) ? st.exams.delete(d) : st.exams.add(d); b.setAttribute('aria-pressed', st.exams.has(d)); calc(); });
    host.querySelector('#ex-d').addEventListener('input', e => { st.days = Math.min(21, Math.max(3, +e.target.value || 3)); drawPick(); calc(); });
    host.querySelector('#ex-s').addEventListener('input', e => { if (e.target.value) { st.sleep = e.target.value; calc(); } });
    bindSeg(host, (k, v) => { st[k] = +v; calc(); });
    drawPick(); calc();
  }

  const W = { 'cake-size': cakeSize, budget, exam };
  const mount = () => document.querySelectorAll('[data-widget]').forEach(h => W[h.dataset.widget] && W[h.dataset.widget](h));
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', mount) : mount();
})();
