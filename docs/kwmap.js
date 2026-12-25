// Interactive topic-cluster map: pillar in the middle, 5 spokes, keywords around each page.
(function () {
  const { pages, keywords } = window.KW;
  const COL = { informational: '#bfe3ff', commercial: '#ffe066', transactional: '#ff9cc2', local: '#7ee0b5' };
  const R = { High: 15, Med: 11, Low: 8 };
  const W = 900, H = 760, cx = W / 2, cy = H / 2;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  document.getElementById('legend').innerHTML = Object.entries(COL).map(([k, c]) => `<span><i style="background:${c}"></i>${k}</span>`).join('') + '<span>● size = priority (High / Med / Low)</span>';

  const pos = {}; const spokes = pages.filter(p => p.id !== 'pillar');
  pos.pillar = [cx, cy];
  spokes.forEach((p, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / spokes.length; pos[p.id] = [cx + Math.cos(a) * 225, cy + Math.sin(a) * 215, a]; });
  let svgs = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Topic cluster keyword map"><g stroke="#2e1d3a" stroke-width="3" stroke-dasharray="6 6">`;
  spokes.forEach(p => svgs += `<line x1="${cx}" y1="${cy}" x2="${pos[p.id][0]}" y2="${pos[p.id][1]}"/>`);
  svgs += '</g><g>';
  const kwNodes = [];
  pages.forEach(p => {
    const ks = keywords.filter(k => k.page === p.id), [px, py, base] = pos[p.id];
    const isP = p.id === 'pillar';
    ks.forEach((k, i) => {
      let a, r;
      if (isP) { a = -Math.PI / 2 + (i + .5) * 2 * Math.PI / ks.length + Math.PI / ks.length; r = 108; }
      else { const spread = 2.4; a = base - spread / 2 + (i + .5) * spread / ks.length; r = 92; }
      const x = px + Math.cos(a) * r, y = py + Math.sin(a) * r;
      kwNodes.push({ k, x, y, px, py, i: keywords.indexOf(k) });
    });
  });
  kwNodes.forEach(n => svgs += `<line x1="${n.px}" y1="${n.py}" x2="${n.x}" y2="${n.y}" stroke="#cdb9a5" stroke-width="2"/>`);
  pages.forEach(p => {
    const [x, y] = pos[p.id], big = p.id === 'pillar';
    svgs += `<a href="articles/${p.slug}.html"><g><circle cx="${x}" cy="${y}" r="${big ? 56 : 44}" fill="${big ? '#5b3a6e' : '#fff'}" stroke="#2e1d3a" stroke-width="4"/>
      <text x="${x}" y="${y + 4}" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="${big ? 15 : 13}" fill="${big ? '#ffe066' : '#5b3a6e'}">${esc(p.short.replace(' (pillar)', ''))
        .split(' ').reduce((acc, w) => { const l = acc[acc.length - 1]; (l && (l + ' ' + w).length < 12) ? acc[acc.length - 1] = l + ' ' + w : acc.push(w); return acc; }, [])
        .map((l, i, all) => `<tspan x="${x}" dy="${i ? 16 : -(all.length - 1) * 8}">${l}</tspan>`).join('')}</text></g></a>`;
  });
  kwNodes.forEach(n => svgs += `<g class="kn" data-i="${n.i}" tabindex="0" role="button" aria-label="${esc(n.k.k)}"><circle cx="${n.x}" cy="${n.y}" r="${R[n.k.priority]}" fill="${COL[n.k.intent]}" stroke="#2e1d3a" stroke-width="2"/>${n.k.role === 'primary' ? `<text x="${n.x}" y="${n.y + 4}" text-anchor="middle" font-size="11" font-weight="800">★</text>` : ''}</g>`);
  svgs += '</g></svg>';
  const map = document.getElementById('kwmap'); map.innerHTML = svgs;
  const info = document.getElementById('kwinfo');
  function show(i) {
    const k = keywords[i], p = pages.find(x => x.id === k.page);
    map.querySelectorAll('.kn').forEach(g => g.classList.toggle('sel', +g.dataset.i === i));
    info.innerHTML = `<div class="kicker">${k.role.toUpperCase()} KEYWORD${k.role === 'primary' ? ' ★' : ''}</div><h3>"${esc(k.k)}"</h3>
      <p><span class="int ${k.intent}">${k.intent}</span> · funnel: <b>${k.funnel}</b> · persona: <b>${k.persona}</b> · priority: <b>${k.priority}</b></p>
      <p><b>Why:</b> ${esc(k.why)}</p><p><b>Owned by:</b> <a href="articles/${p.slug}.html">${esc(p.title)}</a></p>
      <p class="small">One keyword → one page, so our own pages never compete for the same search.</p>`;
  }
  map.addEventListener('click', e => { const g = e.target.closest('.kn'); if (g) show(+g.dataset.i); });
  map.addEventListener('keydown', e => { const g = e.target.closest('.kn'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); show(+g.dataset.i); } });
  show(0);
})();
