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
renderer.blockquote = quote => /Quick answer/.test(quote) ? `<aside class="quick">${quote}</aside>\n` : `<blockquote>${quote}</blockquote>\n`;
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
  const nav = [['index.html', 'Articles', 'home'], ['keywords.html', 'Keyword map', 'kw'], ['tools.html', 'Tools', 'tools'], ['how.html', 'How it was made', 'how']]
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
<script>document.querySelectorAll('.spr[data-s]').forEach(e=>{e.innerHTML=svg(e.dataset.s)})</script>
</body>
</html>`;
}

// ---------- article pages ----------
const reports = [];
for (const a of articles) {
  const bodyHtml = marked.parse(a.md);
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
  <div class="hero" style="--c:${a.color}"><div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">${esc(CFG.site_name)}</a> › <span>${esc(a.type)}</span></nav>
    <div class="herogrid"><div class="spr big" data-s="${a.sprite}" role="img" aria-label="Pixel-art illustration: ${esc(a.sprite)}"></div>
    <div><div class="kicker">${a.id === 'pillar' ? 'PILLAR GUIDE' : 'SUPPORTING ARTICLE'} · ${seo.read} MIN READ · ${seo.words.toLocaleString('en-IN')} WORDS</div>
    <p class="updated">Updated <time datetime="${a.date}">${new Date(a.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</time></p></div></div>
  </div></div>
  <div class="wrap cols">
    <aside class="side"><button class="xbtn" id="xbtn" aria-expanded="false">🔍 SEO X-RAY <b>${seo.score}/${seo.checks.length}</b></button>
      <div class="toc"><div class="kicker">ON THIS PAGE</div><ol>${toc}</ol></div></aside>
    <article class="prose" id="prose">${bodyHtml}
      <section class="faq" id="faq"><h2 id="frequently-asked-questions">Frequently asked questions</h2>
      ${a.faq.map(x => `<details><summary>${esc(x.q)}</summary><p>${esc(x.a)}</p></details>`).join('\n')}</section>
    </article>
  </div>
  <section class="related"><div class="wrap"><div class="kicker">MORE FROM THE CLUSTER</div><div class="cards">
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
const indexBody = `
<main>
<section class="home-hero"><div class="wrap">
  <div class="kicker">A STUDENT-WRITTEN GUIDE TO</div>
  <h1>Cakes, desserts &amp; celebrations in Manipal and Udupi</h1>
  <p class="lead">Honest, practical answers to the questions people actually search: what to order, how much, what it costs, and how to surprise someone in a hostel at midnight. Six articles, three tools, zero invented reviews.</p>
  <div class="stats"><div><b>6</b>articles</div><div><b>${reports.reduce((s, r) => s + r.seo.words, 0).toLocaleString('en-IN')}</b>words</div><div><b>${KW.keywords.length}</b>keywords mapped</div><div><b>3</b>calculators</div></div>
</div></section>
<section class="pillarsec"><div class="wrap">
  <div class="kicker">START HERE · THE PILLAR GUIDE</div>
  <a class="pillarcard" href="articles/${pillar.slug}.html"><span class="spr big" data-s="${pillar.sprite}"></span><span><b>${esc(pillar.title)}</b><span class="cd">${esc(pillar.quick)}</span><span class="go">Read the guide ▶</span></span></a>
</div></section>
<section><div class="wrap">
  <div class="kicker">GO DEEPER · 5 SUPPORTING ARTICLES</div>
  <div class="cards">${articles.filter(a => a.id !== 'pillar').map(a => card(a, 'articles/')).join('')}</div>
</div></section>
<section class="cluster"><div class="wrap">
  <div class="kicker">WHY IT'S BUILT LIKE THIS</div>
  <h2>One pillar, five spokes</h2>
  <p>This blog is a <b>topic cluster</b>. The pillar answers the big question ("how do I order a birthday cake here?") broadly; each supporting article goes deep on one sub-question and links back. Every keyword belongs to exactly one page, so the pages never compete with each other.</p>
  <p><a class="btn" href="keywords.html">Explore the keyword map ▶</a> <a class="btn alt" href="how.html">See the prompt pipeline ▶</a></p>
</div></section>
</main>`;
fs.writeFileSync(path.join(OUT, 'index.html'), shell({ title: `${CFG.site_name}: Cakes & Desserts in Manipal and Udupi`, desc: 'Practical, student-written guides to ordering cakes and desserts in Manipal and Udupi: local prices, size calculator, hostel surprise ideas and exam-week treats.', canonical: CFG.base_url, body: indexBody, active: 'home' }));

// ---------- keyword map page ----------
const kwBody = `
<main><section><div class="wrap">
  <div class="kicker">PROMPTS 01 + 02 · KEYWORD RESEARCH &amp; CLUSTER</div>
  <h1>The keyword map</h1>
  <p class="lead">${KW.keywords.length} keywords, each assigned to exactly one page. Bubble colour = search intent, size = priority. Click any keyword to see why it was chosen.</p>
  <div class="legend" id="legend"></div>
  <div class="kwgrid"><div class="kwmap px" id="kwmap"></div><aside class="kwinfo px" id="kwinfo"><div class="kicker">CLICK A KEYWORD</div><p>Each keyword has an intent, a funnel stage, a persona and a reason, but <b>no invented search volume</b>. An AI model can't see real search data, so priority is a reasoned judgement to verify with Google Keyword Planner and Search Console.</p></aside></div>
  <h2>All keywords</h2>
  <div class="tablewrap"><table class="kwtable"><thead><tr><th>Keyword</th><th>Page</th><th>Role</th><th>Intent</th><th>Funnel</th><th>Priority</th><th>Why</th></tr></thead><tbody>
  ${KW.keywords.map(k => `<tr><td><b>${esc(k.k)}</b></td><td><a href="articles/${byId[k.page].slug}.html">${esc(KW.pages.find(p => p.id === k.page).short)}</a></td><td>${k.role}</td><td><span class="int ${k.intent}">${k.intent}</span></td><td>${k.funnel}</td><td>${k.priority}</td><td>${esc(k.why)}</td></tr>`).join('')}
  </tbody></table></div>
  <h2>Parked keywords (and why)</h2>
  <p>Good keywords we deliberately <b>didn't</b> write for yet, because writing them now would mean guessing facts.</p>
  <ul class="parked">${KW.parked.map(k => `<li><b>${esc(k.k)}</b>: ${esc(k.why)}</li>`).join('')}</ul>
</div></section></main>
<script>window.KW=${JSON.stringify({ pages: KW.pages.map(p => ({ ...p, title: byId[p.id].title, sprite: byId[p.id].sprite })), keywords: KW.keywords }).replace(/</g, '\\u003c')};</script>
<script src="kwmap.js"></script>`;
fs.writeFileSync(path.join(OUT, 'keywords.html'), shell({ title: `Keyword Map · ${CFG.site_name}`, desc: `The ${KW.keywords.length}-keyword topic cluster behind ${CFG.site_name}: intent, funnel stage and priority for every keyword, with no invented search volumes.`, canonical: CFG.base_url + 'keywords.html', body: kwBody, active: 'kw' }));

// ---------- tools page ----------
const toolsBody = `
<main><section><div class="wrap narrow">
  <div class="kicker">FREE TOOLS · USED INSIDE THE ARTICLES</div>
  <h1>Celebration tools</h1>
  <p class="lead">Three small calculators that answer a question better than a paragraph could. They use real local prices (one café's published menu, ${CFG.prices_checked}). Everything runs in your browser; nothing is sent anywhere.</p>
  <h2 id="cake-size">🎂 How much cake do I need?</h2><p>From <a href="articles/${byId.size.slug}.html">the cake size guide</a>.</p><div data-widget="cake-size"></div>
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
  <ol class="pipe">${steps.map(s => `<li><span class="n">${s[0]}</span><div><b>${s[1]}</b><p>${s[2]}</p><a href="${GH}${s[3]}">Prompt</a> · <a href="${GH.replace('/blob/', '/tree/')}${s[4]}">Output</a></div></li>`).join('')}</ol>
  <h2>The honesty rules</h2>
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
