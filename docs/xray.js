// SEO X-ray: shows what a search engine sees on this page (search preview, checks, keywords, outline, links).
(function () {
  const X = window.XRAY; if (!X) return;
  const btn = document.getElementById('xbtn'), panel = document.getElementById('xray'), prose = document.getElementById('prose');
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const meter = (n, max) => `<div class="meter ${n > max ? 'over' : ''}"><i style="width:${Math.min(100, n / max * 100)}%"></i></div>`;

  // tag headings so the outline is visible in the page
  prose.querySelectorAll('h1,h2,h3').forEach(h => h.dataset.tag = h.tagName);

  // keyword highlighting (text nodes only, skips widgets, code and links)
  let marked = false;
  function highlight(on) {
    if (!on) { prose.querySelectorAll('mark.kp,mark.ks').forEach(m => m.replaceWith(document.createTextNode(m.textContent))); prose.normalize(); marked = false; return; }
    if (marked) return; marked = true;
    const terms = [[X.primary, 'kp'], ...X.secondary.map(k => [k, 'ks'])].sort((a, b) => b[0].length - a[0].length);
    const re = new RegExp('(' + terms.map(t => t[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
    const cls = Object.fromEntries(terms.map(t => [t[0].toLowerCase(), t[1]]));
    const walk = document.createTreeWalker(prose, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('pre,code,[data-widget],script,mark,summary') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
    nodes.forEach(n => {
      if (!re.test(n.nodeValue)) return; re.lastIndex = 0;
      const f = document.createDocumentFragment(); let last = 0;
      n.nodeValue.replace(re, (m, _, i) => { f.append(n.nodeValue.slice(last, i)); const k = document.createElement('mark'); k.className = cls[m.toLowerCase()]; k.textContent = m; f.append(k); last = i + m.length; });
      f.append(n.nodeValue.slice(last)); n.replaceWith(f);
    });
  }

  const pass = X.checks.filter(c => c.ok).length;
  panel.innerHTML = `<button class="x" id="xclose" aria-label="Close SEO X-ray">✕ CLOSE</button>
    <div class="kicker" style="color:var(--butter)">SEO X-RAY</div>
    <p style="margin:0">What a search engine reads on this page, and why it's built this way.</p>
    <h3>SEARCH RESULT PREVIEW</h3>
    <div class="serp"><div class="u">${esc(X.url.replace('https://', '').replace(/\/$/, '').split('/').join(' › '))}</div><div class="t">${esc(X.title)}</div><div class="d">${esc(X.desc)}</div></div>
    <div style="margin-top:10px">Title ${X.title.length}/60 ${meter(X.title.length, 60)} Description ${X.desc.length}/155 ${meter(X.desc.length, 155)}</div>
    <h3>TARGETING</h3>
    <div><b>Primary keyword:</b> <span class="tag on">${esc(X.primary)}</span> · used ${X.pc}× · density ${X.density}%</div>
    <div style="margin-top:6px"><b>Secondary:</b> ${X.sec.map(s => `<span class="tag ${s.n ? '' : 'off'}">${esc(s.k)} · ${s.n}×</span>`).join('')}</div>
    <div style="margin-top:6px"><b>Search intent:</b> ${X.intent} · <b>Format:</b> ${esc(X.type)}<br><b>Written for:</b> ${esc(X.persona)}</div>
    <label class="tog"><input type="checkbox" id="xhl" checked> Highlight keywords, headings &amp; internal links in the article</label>
    <h3>CHECKS · ${pass}/${X.checks.length}</h3>
    <ul class="chk">${X.checks.map(c => `<li><span>${c.ok ? '✅' : '❌'}</span><span>${esc(c.label)}</span><small>${esc(c.note)}</small></li>`).join('')}</ul>
    <h3>HEADING OUTLINE</h3>
    <ul class="outline">${X.heads.map(h => `<li class="l${h.l}">H${h.l} · ${esc(h.t)}</li>`).join('')}</ul>
    <h3>INTERNAL LINKS · ${X.links.length}</h3>
    <ul class="outline">${X.links.map(l => `<li>→ <a href="${l.to}.html">${esc(l.to)}</a> <span style="color:#bfaed3">"${esc(l.anchor)}"</span></li>`).join('')}</ul>
    <h3>STRUCTURED DATA</h3>
    <div><span class="tag on">Article</span><span class="tag on">FAQPage · ${X.faqSchema} Q</span><span class="tag on">BreadcrumbList</span></div>
    <p style="font-size:13px;color:#bfaed3">No ratings or reviews in the schema: there are none to report truthfully.</p>
    <p><a href="../how.html">How the prompts produced this page ▶</a></p>`;

  function open(on) {
    panel.hidden = !on; btn.setAttribute('aria-expanded', on); document.body.classList.toggle('xr', on);
    highlight(on && document.getElementById('xhl').checked);
  }
  btn.addEventListener('click', () => open(panel.hidden));
  panel.addEventListener('click', e => { if (e.target.id === 'xclose') open(false); });
  panel.addEventListener('change', e => { if (e.target.id === 'xhl') { highlight(e.target.checked); document.body.classList.toggle('xr', e.target.checked); } });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) open(false); });
  if (location.hash === '#xray') open(true);
})();
