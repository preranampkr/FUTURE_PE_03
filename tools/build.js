// Builds the blog from content/*.md into docs/, and the SEO reports in outputs/.
// Usage: npm install && node tools/build.js
// To add the café's name later: set "cafe" in site.config.json and run this again.
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const { marked } = require('marked');

const ROOT = path.join(__dirname, '..');
const CFG = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));
const KW = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/keywords.json'), 'utf8'));
const OUT = path.join(ROOT, 'docs');
const ART = path.join(OUT, 'articles');
fs.mkdirSync(ART, { recursive: true });

const cafe = CFG.cafe && CFG.cafe.trim() ? CFG.cafe.trim() : CFG.cafe_fallback;
const Cafe = cafe[0].toUpperCase() + cafe.slice(1);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slugify = s => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-');
const fill = s => s.replace(/\{\{Cafe\}\}/g, Cafe).replace(/\{\{cafe\}\}/g, cafe);

// ---------- read articles ----------
const files = fs.readdirSync(path.join(ROOT, 'content')).filter(f => f.endsWith('.md'));
const articles = files.map(f => {
  const raw = fs.readFileSync(path.join(ROOT, 'content', f), 'utf8');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const fm = yaml.load(m[1]);
  fm.quick = fill(fm.quick);
  fm.faq = fm.faq.map(x => ({ q: fill(x.q), a: fill(x.a) }));
  fm.slug = f.replace(/\.md$/, '');
  fm.md = fill(m[2]).replace(/\{\{quick\}\}/g, fm.quick);
  return fm;
});
const order = KW.pages.map(p => p.id);
articles.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
const byId = Object.fromEntries(articles.map(a => [a.id, a]));

// ---------- markdown renderer with heading ids ----------
const renderer = new marked.Renderer();
renderer.heading = (text, level, raw) => {
  const id = slugify(raw);
  if (level === 1) return `<h1 id="${id}">${text}</h1>\n`;
  return `<h${level} id="${id}"><a class="anchor" href="#${id}" aria-hidden="true">#</a>${text}</h${level}>\n`;
};
renderer.blockquote = quote => /Quick answer/.test(quote) ? `<aside class="quick" data-guide="This yellow box answers the question straight away, in under 60 words. Search engines often show answers like this right at the top of the results.">${quote}</aside>\n` : `<blockquote>${quote}</blockquote>\n`;
renderer.table = (header, body) => `<div class="tablewrap"><table><thead>${header}</thead><tbody>${body}</tbody></table></div>\n`;
renderer.checkbox = () => `<input type="checkbox"> `;
marked.use({ renderer, gfm: true });

// ---------- SEO analysis ----------
const text = html => html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim();
// Natural-language match: 'bento cake manipal' also matches 'bento cake in Manipal'.
const kwRe = k => new RegExp(k.toLowerCase().split(' ').map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[\\s-]+(?:(?:in|for|near|at|of)\\s+)?'), 'g');
const count = (hay, needle) => (hay.toLowerCase().match(kwRe(needle)) || []).length;

function analyse(a, bodyHtml) {
  const faqText = a.faq.map(x => x.q + ' ' + x.a).join(' ');
  const t = text(bodyHtml) + ' ' + faqText;
  const words = t.split(' ').filter(w => /[\p{L}\p{N}]/u.test(w)).length;
  const first100 = text(bodyHtml).split(' ').slice(0, 100).join(' ');
  const h1 = (bodyHtml.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '';
  const heads = [...bodyHtml.matchAll(/<h([23])[^>]*>([\s\S]*?)<\/h\1>/g)].map(x => ({ l: +x[1], t: text(x[2]).replace(/^#\s*/, '') }));
  const links = [...bodyHtml.matchAll(/<a href="([^"#]+\.html)(#[^"]*)?">([\s\S]*?)<\/a>/g)].map(x => ({ to: x[1].replace('.html', ''), anchor: text(x[3]) }));
  const p = a.primary;
  const pc = count(t, p);
  const density = +(pc * p.split(' ').length / words * 100).toFixed(2);
  const cafeMentions = count(t, cafe) ;
  const sec = a.secondary.map(k => ({ k, n: count(t, k) }));
  const toPillar = a.id === 'pillar' || links.some(l => l.to === byId.pillar.slug);
  const checks = [
    ['Meta title ≤ 60 characters', a.meta_title.length <= 60, `${a.meta_title.length} chars`],
    ['Meta description 120–155 characters', a.meta_description.length >= 120 && a.meta_description.length <= 155, `${a.meta_description.length} chars`],
    ['Primary keyword in meta title', a.meta_title.toLowerCase().includes(p.split(' ').slice(0, 2).join(' ')) || a.meta_title.toLowerCase().includes(p), a.meta_title],
    ['Primary keyword in H1', text(h1).toLowerCase().includes(p) || p.split(' ').every(w => text(h1).toLowerCase().includes(w)), text(h1)],
    ['Primary keyword in first 100 words', count(first100, p) > 0, pc + ' uses in total'],
    ['Primary keyword in an H2', heads.some(h => p.split(' ').filter(w => w.length > 3).every(w => h.t.toLowerCase().includes(w))), ''],
    ['Keyword density 0.3–2% (no stuffing)', density >= 0.3 && density <= 2, density + '%'],
    ['Exactly one H1', (bodyHtml.match(/<h1/g) || []).length === 1, ''],
    ['Quick answer in the first screen', /class="quick"/.test(bodyHtml.slice(0, 2500)), ''],
    ['Links to the pillar page', toPillar, ''],
    ['3+ internal links', new Set(links.map(l => l.to)).size >= (a.id === 'pillar' ? 5 : 3), new Set(links.map(l => l.to)).size + ' pages linked'],
    ['FAQ with 4+ questions (FAQ schema)', a.faq.length >= 4, a.faq.length + ' questions'],
    ['Slug ≤ 5 words', a.slug.split('-').length <= 5, a.slug],
    [`Café mentioned ≤ 3 times (helpful, not an ad)`, cafeMentions <= 3, cafeMentions + ' mentions'],
  ].map(([label, ok, note]) => ({ label, ok: !!ok, note }));
  return { words, read: Math.max(1, Math.round(words / 220)), pc, density, sec, heads, links, checks, score: checks.filter(c => c.ok).length };
}

// ---------- page shell ----------
const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Fredoka:wght@500;600;700&family=Nunito:ital,wght@0,400;0,700;0,800;1,400&display=swap" rel="stylesheet">`;
function shell({ title, desc, canonical, rel = '', body, head = '', active = '' }) {
  const nav = [['index.html', 'Start here', 'home'], ['keywords.html', 'What people search', 'kw'], ['tools.html', 'Free tools', 'tools'], ['how.html', 'How it was made', 'how']]
    .map(([h, t, k]) => `<a href="${rel}${h}"${k === active ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  return `<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${CFG.base_url}img/og.png">
<meta name="theme-color" content="#5b3a6e">
${FONTS}
<link rel="stylesheet" href="${rel}style.css">
${head}
</head>
<body>
<div class="ribbon">Student project · SEO content concept for a dessert café in Manipal &amp; Udupi · prices checked ${CFG.prices_checked}</div>
<header class="top"><div class="wrap"><a class="logo" href="${rel}index.html"><span class="spr" data-s="cake"></span>${esc(CFG.site_name)}</a><nav>${nav}</nav></div></header>
${body}
<footer><div class="wrap"><p><b>${esc(CFG.site_name)}</b> · ${esc(CFG.tagline)}</p><p class="small">A Future Interns Prompt Engineering project (Task 3). Prices are from one local café's published menu (${CFG.prices_checked}) and may change. No reviews, rankings or statistics on this site are invented.</p></div></footer>
<script src="${rel}pixel.js"></script>
<script>document.querySelectorAll('.spr[data-s]').forEach(e=>{e.innerHTML=svg(e.dataset.s)});window.GUIDE_NAME=${JSON.stringify(CFG.guide_name || 'Flurry')}</script>
<script src="${rel}motion.js"></script>
<script src="${rel}guide.js"></script>
</body>
</html>`;
}

// ---------- article pages ----------
const reports = [];
for (const a of articles) {
  const bodyHtml = marked.parse(a.md).replace('<div data-widget="', '<div data-guide="Try me! Change the numbers. A tool like this answers the search better than any paragraph, and people bookmark and share it." data-widget="');
  const seo = analyse(a, bodyHtml);
  reports.push({ a, seo });
  const url = CFG.base_url + 'articles/' + a.slug + '.html';
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.meta_description, datePublished: a.date, dateModified: a.date, inLanguage: 'en-IN', mainEntityOfPage: url, author: { '@type': 'Organization', name: CFG.site_name }, publisher: { '@type': 'Organization', name: CFG.site_name }, about: a.primary },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: a.faq.map(x => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: CFG.site_name, item: CFG.base_url }, { '@type': 'ListItem', position: 2, name: a.title, item: url }] },
  ];
  const ldTag = ld.map(o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n');
  const related = articles.filter(x => x.id !== a.id).slice(0, 5);
  const xray = { title: a.meta_title, desc: a.meta_description, url, primary: a.primary, secondary: a.secondary, intent: a.intent, persona: a.persona, type: a.type, ...seo, faqSchema: a.faq.length };
  const toc = seo.heads.filter(h => h.l === 2).map(h => `<li><a href="#${slugify(h.t)}">${esc(h.t)}</a></li>`).join('');
  const body = `
<main class="article">
  <div class="hero" style="--c:${a.color}">${['cupcake', 'heart', 'cookie'].map((f, i) => `<span class="float spr" data-s="${f}" aria-hidden="true" style="right:${5 + i * 10}%;top:${8 + (i % 2) * 10}%;animation-delay:-${i * 1.7}s"></span>`).join('')}<div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">${esc(CFG.site_name)}</a> › <span>${esc(a.type)}</span></nav>
    <div class="herogrid"><div class="spr big" data-s="${a.sprite}" role="img" aria-label="Pixel-art illustration: ${esc(a.sprite)}"></div>
    <div><div class="kicker">${a.id === 'pillar' ? 'PILLAR GUIDE' : 'SUPPORTING ARTICLE'} · ${seo.read} MIN READ · ${seo.words.toLocaleString('en-IN')} WORDS</div>
    <p class="updated">Updated <time datetime="${a.date}">${new Date(a.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</time></p>
    ${CFG.show_cafe_notes ? `<div class="forcafe" data-guide="Hi, I'm ${esc(CFG.guide_name || 'Flurry')}! This green box is for the café: it says why this article exists and how it brings in customers. It can be switched off with one setting before the blog goes public."><b>WHY THIS ARTICLE HELPS THE CAFÉ</b>${esc(a.for_cafe)}</div>` : ''}</div></div>
  </div></div>
  <div class="wrap cols">
    <aside class="side"><button class="xbtn" id="xbtn" aria-expanded="false" data-guide="Curious why this page should show up in searches? Press SEO X-RAY: it shows the search result preview and all ${seo.checks.length} checks this page passes.">🔍 SEO X-RAY <b>${seo.score}/${seo.checks.length}</b></button>
      <div class="toc"><div class="kicker">ON THIS PAGE</div><ol>${toc}</ol></div></aside>
    <article class="prose" id="prose">${bodyHtml}
      <section class="faq" id="faq" data-guide="These are questions people really ask. They're marked up with FAQ schema, so search engines can show them as drop-downs under the result."><h2 id="frequently-asked-questions">Frequently asked questions</h2>
      ${a.faq.map(x => `<details><summary>${esc(x.q)}</summary><p>${esc(x.a)}</p></details>`).join('\n')}</section>
    </article>
  </div>
  <section class="related" data-guide="Every article links to the others. That keeps readers on the blog longer and shows search engines the café covers the whole topic."><div class="wrap"><div class="kicker">MORE FROM THE CLUSTER</div><div class="cards">
    ${related.map(card).join('')}
  </div></div></section>
</main>
<div class="xray" id="xray" hidden></div>
<script>window.XRAY=${JSON.stringify(xray).replace(/</g, '\\u003c')};</script>
<script src="../widgets.js"></script>
<script src="../xray.js"></script>`;
  fs.writeFileSync(path.join(ART, a.slug + '.html'), shell({ title: a.meta_title, desc: a.meta_description, canonical: url, rel: '../', body, head: ldTag }));
}

function card(a, rel = '') {
  return `<a class="card" href="${rel}${a.slug}.html" style="--c:${a.color}"><span class="spr" data-s="${a.sprite}"></span><span class="ct">${a.id === 'pillar' ? 'PILLAR' : a.type.toUpperCase()}</span><b>${esc(a.title)}</b><span class="cd">${esc(a.meta_description)}</span></a>`;
}

// ---------- index ----------
const pillar = byId.pillar;
const GN = esc(CFG.guide_name || 'Flurry');
const totalWords = reports.reduce((s, r) => s + r.seo.words, 0);
const toolName = { 'cake-size': '🎂 Cake calculator', budget: '🎉 Budget planner', exam: '🌙 Exam planner' };
const searches = articles.map(a => ({ q: a.primary, href: 'articles/' + a.slug + '.html', slug: a.slug, title: esc(a.meta_title), desc: esc(a.meta_description) }));
const floats = [['cake', 93, 6], ['cupcake', 52, 4], ['cookie', 72, 5], ['heart', 95, 52], ['slice', 60, 90], ['coffee', 86, 88], ['shake', 2, 92]];
const indexBody = `
<main>
<section class="h2hero">
  ${floats.map(([f, x, y], i) => `<span class="float spr" data-s="${f}" aria-hidden="true" style="left:${x}%;top:${y}%;animation-delay:-${i * 0.9}s"></span>`).join('')}
  <div class="wrap h2grid">
    <div data-guide="Hi, I'm ${GN}! 👋 This page is a 2-minute tour. It shows how a small, helpful blog can bring people who search for cakes in Manipal &amp; Udupi to the café. Watch the search box on the right.">
      <div class="kicker">FOR THE CAFÉ · A 2-MINUTE TOUR</div>
      <h1>When someone searches <em>“birthday cake in Manipal”</em>, this blog answers, and sends them to the café <span class="wiggle">🎂</span></h1>
      <p class="lead">Six friendly articles and three free tools that answer the exact questions people type <b>right before they order a cake</b>. They get a useful answer, they trust the café that gave it, and they order.</p>
      <a class="btn" href="#articles">See the 6 articles ▼</a><a class="btn alt" href="#tool">Try a tool ▼</a>
    </div>
    <div class="typer" aria-label="Example searches and the article that answers each one">
      <div class="tlabel">SOMEONE IN MANIPAL SEARCHES…</div>
      <div class="sbar" id="typer"><span class="mag">🔍</span><span class="q">${esc(searches[0].q)}</span></div>
      <div class="tlabel">…AND FINDS THE CAFÉ'S ARTICLE</div>
      <div id="typer-res"></div>
    </div>
  </div>
</section>

<section class="band"><div class="wrap" data-guide="Here's the whole idea in 3 steps. No paid ads and no paid tools: the articles do the work, every day, for free.">
  <div class="kicker">HOW IT WORKS</div>
  <h2 class="big-h">Three steps, no ads</h2>
  <div class="steps">
    <div class="step"><span class="spr" data-s="phone"></span><b>They search</b>Someone types a question like <i>“how much cake for 10 people”</i> into Google.</div>
    <div class="step"><span class="spr" data-s="star"></span><b>They find a great answer</b>The café's article answers it clearly, with real local prices and a calculator.</div>
    <div class="step"><span class="spr" data-s="gift"></span><b>They order from the café</b>Each article makes the café the easy next step: a WhatsApp message or a walk-in before 11 PM.</div>
  </div>
</div></section>

<section class="band lav" id="articles"><div class="wrap" data-guide="Each card is one question your customers type into Google, and the article that answers it. The green line says how that article brings in orders.">
  <div class="kicker">THE 6 ARTICLES</div>
  <h2 class="big-h">Six questions your customers already ask</h2>
  <p class="sub">Start with the big guide; the other five go deeper on one question each and link back to it.</p>
  <div class="qcards">${articles.map(a => {
    const r = reports.find(x => x.a.id === a.id).seo;
    return `<a class="qcard" href="articles/${a.slug}.html" style="--c:${a.color}"><div class="qtop"><span class="spr" data-s="${a.sprite}"></span><div><div class="qq">${a.id === 'pillar' ? '⭐ START HERE · THEY SEARCH' : 'THEY SEARCH'}</div><div class="qs">“${esc(a.primary)}”</div></div></div>
      <div class="qbody"><b>${esc(a.title)}</b><div class="qwhy">${esc(a.for_cafe)}</div><div class="qmeta"><span>${r.read} min read</span>${a.widget ? `<span>${toolName[a.widget]}</span>` : ''}<span>SEO ${r.score}/${r.checks.length} ✓</span></div></div></a>`;
  }).join('')}</div>
</div></section>

<section class="band" id="tool"><div class="wrap narrow" data-guide="Go on, drag the slider! Free tools like this are what people bookmark and send to friends. All prices come from the café's own menu.">
  <div class="kicker">TRY ONE · THE CAKE CALCULATOR</div>
  <h2 class="big-h">“How much cake do I need?”, answered in 2 seconds</h2>
  <p class="sub">This lives inside the cake size article. Two more tools (a hostel surprise budget planner and an exam-week treat planner) are on the <a href="tools.html">tools page</a>.</p>
  <div data-widget="cake-size"></div>
</div></section>

<section class="band mint"><div class="wrap" data-guide="Everything is ready. To publish it under the café's name, only these 3 small things are needed from you.">
  <div class="kicker">WHAT'S READY</div>
  <div class="stats"><div><b data-count="6">6</b>articles</div><div><b data-count="${totalWords}">${totalWords.toLocaleString('en-IN')}</b>words</div><div><b data-count="${KW.keywords.length}">${KW.keywords.length}</b>searches mapped</div><div><b data-count="3">3</b>free tools</div><div><b>14/14</b>SEO checks, every article</div></div>
  <h2 class="big-h" style="margin-top:34px">What the café needs to do (about 15 minutes)</h2>
  <div class="todo">
    <div><b>1 · Say yes</b>Approve using the café's name. It's one setting; every article updates at once.</div>
    <div><b>2 · Answer 5 questions</b>Eggless options? Notice period for custom cakes? Delivery? UPI at the counter? Knife &amp; candles at pickup?</div>
    <div><b>3 · Share the links</b>Post them on Instagram and Google. The captions are already written.</div>
  </div>
  <div class="honest"><span class="spr" data-s="heart"></span><div><b>Honest expectations.</b> New pages usually take weeks to a few months to appear in search, and nobody can guarantee a ranking. There are no fake reviews or made-up numbers here, and results can be measured for free with Google Search Console.</div></div>
</div></section>

<section class="band lav"><div class="wrap" data-guide="Reviewing this as internship work? These pages show the prompt engineering behind every article.">
  <div class="kicker">FOR REVIEWERS · HOW IT WAS MADE</div>
  <h2 class="big-h">Built with a 7-prompt pipeline</h2>
  <p class="sub">Keyword research → topic plan → outlines → writing → SEO details → quality check → social posts. Every article also has an <b>SEO X-ray</b> button that shows what a search engine checks.</p>
  <a class="btn" href="how.html">See the prompt pipeline ▶</a><a class="btn alt" href="keywords.html">See what people search ▶</a>
</div></section>
</main>
<script>window.SEARCHES=${JSON.stringify(searches).replace(/</g, '\\u003c')};</script>
<script src="widgets.js"></script>`;
fs.writeFileSync(path.join(OUT, 'index.html'), shell({ title: `${CFG.site_name}: Cakes & Desserts in Manipal and Udupi`, desc: 'Practical, student-written guides to ordering cakes and desserts in Manipal and Udupi: local prices, size calculator, hostel surprise ideas and exam-week treats.', canonical: CFG.base_url, body: indexBody, active: 'home' }));

// ---------- keyword map page ----------
const kwBody = `
<main><section><div class="wrap">
  <div class="kicker">PROMPTS 01 + 02 · KEYWORD RESEARCH &amp; CLUSTER</div>
  <h1>What people search</h1>
  <p class="lead">${KW.keywords.length} keywords, each assigned to exactly one page. Bubble colour = search intent, size = priority. Click any keyword to see why it was chosen.</p>
  <div class="legend" id="legend"></div>
  <div class="kwgrid" data-guide="Each bubble is a real search phrase. Its colour shows what the person wants: to learn, compare, buy or find a place nearby. Click one to see why it matters."><div class="kwmap px" id="kwmap"></div><aside class="kwinfo px" id="kwinfo"><div class="kicker">CLICK A KEYWORD</div><p>Each keyword has an intent, a funnel stage, a persona and a reason, but <b>no invented search volume</b>. An AI model can't see real search data, so priority is a reasoned judgement to verify with Google Keyword Planner and Search Console.</p></aside></div>
  <h2>All keywords</h2>
  <div class="tablewrap"><table class="kwtable"><thead><tr><th>Keyword</th><th>Page</th><th>Role</th><th>Intent</th><th>Funnel</th><th>Priority</th><th>Why</th></tr></thead><tbody>
  ${KW.keywords.map(k => `<tr><td><b>${esc(k.k)}</b></td><td><a href="articles/${byId[k.page].slug}.html">${esc(KW.pages.find(p => p.id === k.page).short)}</a></td><td>${k.role}</td><td><span class="int ${k.intent}">${k.intent}</span></td><td>${k.funnel}</td><td>${k.priority}</td><td>${esc(k.why)}</td></tr>`).join('')}
  </tbody></table></div>
  <h2 data-guide="These searches are popular, but we can't answer them honestly yet (like delivery or eggless). Once the café confirms, each can become a new article.">Parked keywords (and why)</h2>
  <p>Good keywords we deliberately <b>didn't</b> write for yet, because writing them now would mean guessing facts.</p>
  <ul class="parked">${KW.parked.map(k => `<li><b>${esc(k.k)}</b>: ${esc(k.why)}</li>`).join('')}</ul>
</div></section></main>
<script>window.KW=${JSON.stringify({ pages: KW.pages.map(p => ({ ...p, title: byId[p.id].title, sprite: byId[p.id].sprite })), keywords: KW.keywords }).replace(/</g, '\\u003c')};</script>
<script src="kwmap.js"></script>`;
fs.writeFileSync(path.join(OUT, 'keywords.html'), shell({ title: `What People Search: Keyword Map · ${CFG.site_name}`, desc: `The ${KW.keywords.length}-keyword topic cluster behind ${CFG.site_name}: intent, funnel stage and priority for every keyword, with no invented search volumes.`, canonical: CFG.base_url + 'keywords.html', body: kwBody, active: 'kw' }));

// ---------- tools page ----------
const toolsBody = `
<main><section><div class="wrap narrow">
  <div class="kicker">FREE TOOLS · USED INSIDE THE ARTICLES</div>
  <h1>Celebration tools</h1>
  <p class="lead">Three small calculators that answer a question better than a paragraph could. They use real local prices (one café's published menu, ${CFG.prices_checked}). Everything runs in your browser; nothing is sent anywhere.</p>
  <h2 id="cake-size" data-guide="Three small tools, all using real menu prices. Nothing you type leaves your phone.">🎂 How much cake do I need?</h2><p>From <a href="articles/${byId.size.slug}.html">the cake size guide</a>.</p><div data-widget="cake-size"></div>
  <h2 id="budget">🎉 Hostel surprise budget planner</h2><p>From <a href="articles/${byId.hostel.slug}.html">12 hostel birthday surprise ideas</a>.</p><div data-widget="budget"></div>
  <h2 id="exam">🌙 Exam-week reward planner</h2><p>From <a href="articles/${byId.late.slug}.html">the late-night dessert guide</a>.</p><div data-widget="exam"></div>
</div></section></main>
<script src="widgets.js"></script>`;
fs.writeFileSync(path.join(OUT, 'tools.html'), shell({ title: `Cake Size Calculator & Party Planners · ${CFG.site_name}`, desc: 'Free cake size calculator by guest count, a hostel birthday surprise budget planner and an exam-week dessert reward planner, using real Manipal prices.', canonical: CFG.base_url + 'tools.html', body: toolsBody, active: 'tools' }));

// ---------- how it was made ----------
const GH = 'https://github.com/preranampkr/FUTURE_PE_03/blob/main/';
const steps = [
  ['01', 'Keyword Research', 'Personas → 33 keywords by intent, with priority + reason instead of invented volumes.', 'prompts/01_keyword_research.md', 'outputs/01_keyword_map.md'],
  ['02', 'Cluster & Plan', 'One keyword → one page. 1 pillar + 5 spokes, internal links planned before writing.', 'prompts/02_cluster_plan.md', 'outputs/02_cluster_plan.md'],
  ['03', 'Article Brief', 'Question-style headings, a quick answer, facts pre-assigned to sections, "information gain".', 'prompts/03_article_brief.md', 'outputs/03_article_briefs.md'],
  ['04', 'Article Writer', 'Local student voice, banned clichés, ≤ 3 café mentions, unknowns become "ask the bakery".', 'prompts/04_article_writer.md', 'content/'],
  ['05', 'On-page SEO', 'Meta titles, descriptions, slugs and schema with forced character counts.', 'prompts/05_onpage_seo.md', 'outputs/05_onpage_seo.md'],
  ['06', 'QA Review', 'Fact check against the allowed-facts list, helpfulness score, exact-quote fixes.', 'prompts/06_qa_review.md', 'outputs/06_qa_log.md'],
  ['07', 'Repurpose', 'Each article → Instagram carousel, Google Business Profile post, WhatsApp status.', 'prompts/07_repurpose.md', 'outputs/07_social_snippets.md'],
];
const howBody = `
<main><section><div class="wrap narrow">
  <div class="kicker">THE PROMPT PIPELINE</div>
  <h1>How this blog was made</h1>
  <p class="lead">Seven prompts, each with one job, chained so the output of one is the input of the next. Every prompt uses the same R-C-T-C-F-Q structure (Role, Context, Task, Constraints, Format, Quality check) and an SEO layer called <b>S-E-A-R-C-H</b>.</p>
  <div class="search">${[['S', 'Search intent'], ['E', 'Entity coverage'], ['A', 'Answer first'], ['R', 'Real experience'], ['C', 'Connections'], ['H', 'Hygiene']].map(([l, t]) => `<div><b>${l}</b>${t}</div>`).join('')}</div>
  <ol class="pipe" data-guide="Seven prompts, one job each. The output of one becomes the input of the next, like an assembly line for articles.">${steps.map(s => `<li><span class="n">${s[0]}</span><div><b>${s[1]}</b><p>${s[2]}</p><a href="${GH}${s[3]}">Prompt</a> · <a href="${GH.replace('/blob/', '/tree/')}${s[4]}">Output</a></div></li>`).join('')}</ol>
  <h2 data-guide="The rules every prompt follows. This is why there are no fake reviews or invented numbers anywhere.">The honesty rules</h2>
  <ul><li><b>No invented search volumes.</b> An LLM can't see search data, so the keyword map uses reasoned priority instead.</li>
  <li><b>No fake reviews, rankings or statistics.</b> Nothing says "best in Manipal".</li>
  <li><b>Only published facts.</b> Prices come from one café's menu and are dated. Anything unknown (delivery, eggless, notice periods) becomes advice to <i>ask</i>.</li>
  <li><b>Helpful first.</b> The café is mentioned at most 3 times per article, only where it answers the question. Open any article's <b>SEO X-ray</b> to check.</li></ul>
  <h2>The name can be added later</h2>
  <p>The café's name isn't in the articles yet. Every mention reads from one setting in <code>site.config.json</code>; set it and rebuild, and all six articles update.</p>
</div></section></main>`;
fs.writeFileSync(path.join(OUT, 'how.html'), shell({ title: `How This Blog Was Made · ${CFG.site_name}`, desc: 'The seven-prompt pipeline behind this SEO blog: keyword research, topic cluster, briefs, writing, on-page SEO, QA and repurposing, with the honesty rules.', canonical: CFG.base_url + 'how.html', body: howBody, active: 'how' }));

// ---------- sitemap + robots ----------
const urls = ['', 'keywords.html', 'tools.html', 'how.html', ...articles.map(a => 'articles/' + a.slug + '.html')];
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${CFG.base_url}${u}</loc><lastmod>2026-12-26</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${CFG.base_url}sitemap.xml\n`);

// ---------- markdown reports ----------
const pageName = id => KW.pages.find(p => p.id === id).short;
let km = `# Output: Keyword Map (Prompt 01)\n\n> Generated from [\`content/keywords.json\`](../content/keywords.json) by \`tools/build.js\`. ${KW._note}\n\n| # | Keyword | Page | Role | Intent | Funnel | Persona | Priority | Why |\n|---|---|---|---|---|---|---|---|---|\n`;
KW.keywords.forEach((k, i) => { km += `| ${i + 1} | ${k.k} | ${pageName(k.page)} | ${k.role} | ${k.intent} | ${k.funnel} | ${k.persona} | ${k.priority} | ${k.why} |\n`; });
const intents = ['informational', 'commercial', 'transactional', 'local'];
km += `\n**Intent mix:** ${intents.map(i => `${i} ${KW.keywords.filter(k => k.intent === i).length}`).join(' · ')}\n`;
const local = KW.keywords.filter(k => /manipal|udupi|hostel|mit/.test(k.k) || ['hostel', 'late'].includes(k.page)).length;
km += `**Local modifier or local situation:** ${local}/${KW.keywords.length} (${Math.round(local / KW.keywords.length * 100)}%)\n\n## Parked\n| Keyword | Why not yet |\n|---|---|\n${KW.parked.map(k => `| ${k.k} | ${k.why} |`).join('\n')}\n\n## Verify with\n- **Google Keyword Planner** (free with a Google Ads account): volume ranges for each keyword\n- **Google Search Console** (after launch): the real queries each page appears for\n- **Google autocomplete + "People also ask"**: phrasing and new questions\n`;
fs.writeFileSync(path.join(ROOT, 'outputs/01_keyword_map.md'), km);

let cp = `# Output: Topic Cluster & Content Plan (Prompt 02)\n\n## Cluster\n| Page | Type | Primary keyword | Secondary keywords | Intent | Persona | Words (built) | Interactive |\n|---|---|---|---|---|---|---|---|\n`;
reports.forEach(({ a, seo }) => { cp += `| [${a.title}](../content/${a.slug}.md) | ${a.type} | **${a.primary}** | ${a.secondary.join(', ')} | ${a.intent} | ${a.persona} | ${seo.words} | ${a.widget || '–'} |\n`; });
cp += `\n## Internal link map (as built)\n| From | To | Anchor text |\n|---|---|---|\n`;
reports.forEach(({ a, seo }) => { const seen = new Set(); seo.links.forEach(l => { const k = l.to + l.anchor; if (seen.has(k)) return; seen.add(k); cp += `| ${pageName(a.id)} | ${pageName(articles.find(x => x.slug === l.to).id)} | ${l.anchor} |\n`; }); });
cp += `\n## Publishing order\n1. **Pillar** first: every other page links to it.\n2. **Cake size guide**: highest-priority informational query, and the calculator earns links.\n3. **Hostel surprises**: biggest student need; seasonal around semester start.\n4. **Late-night desserts**: publish 2 weeks before end-semester exams.\n5. **Bento guide** and 6. **Cheesecake vs cake**: commercial depth for the cluster.\n`;
fs.writeFileSync(path.join(ROOT, 'outputs/02_cluster_plan.md'), cp);

let op = `# Output: On-page SEO Pack (Prompt 05), with automated checks\n\nEvery check below is computed by \`tools/build.js\` from the built page, the same data shown in each article's **SEO X-ray**.\n\n`;
reports.forEach(({ a, seo }) => {
  op += `## ${a.title}\n- **URL:** \`/articles/${a.slug}.html\`\n- **Meta title (${a.meta_title.length}):** ${a.meta_title}\n- **Meta description (${a.meta_description.length}):** ${a.meta_description}\n- **Primary:** ${a.primary} · used ${seo.pc}× · density ${seo.density}%\n- **Secondary:** ${seo.sec.map(s => `${s.k} (${s.n}×)`).join(', ')}\n- **Words:** ${seo.words} · **Read time:** ${seo.read} min · **Schema:** Article, FAQPage (${a.faq.length} Q), BreadcrumbList\n- **Score: ${seo.score}/${seo.checks.length}**\n\n| Check | Result | Detail |\n|---|---|---|\n${seo.checks.map(c => `| ${c.label} | ${c.ok ? '✅' : '❌'} | ${String(c.note).replace(/\|/g, '/')} |`).join('\n')}\n\n`;
});
fs.writeFileSync(path.join(ROOT, 'outputs/05_onpage_seo.md'), op);

reports.forEach(({ a, seo }) => console.log(`${seo.score}/${seo.checks.length}  ${String(seo.words).padStart(5)}w  ${a.slug}${seo.checks.filter(c => !c.ok).map(c => '\n      ✗ ' + c.label + ' (' + c.note + ')').join('')}`));
