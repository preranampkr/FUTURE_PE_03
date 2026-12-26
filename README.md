# FUTURE_PE_03 · SEO Blog Content Pack

**Future Interns · Prompt Engineering · Task 3**

A complete SEO content system for a real dessert café in Manipal & Udupi (India): **keyword research → topic cluster → 6 long-form articles (8,400+ words) → on-page SEO → QA → social repurposing**, all produced with a reusable **7-prompt pipeline** and published as a working blog with **3 interactive tools** and a live **SEO X-ray** on every article.

### ▶ [Read the blog](https://preranampkr.github.io/FUTURE_PE_03/) · [Keyword map](https://preranampkr.github.io/FUTURE_PE_03/keywords.html) · [Tools](https://preranampkr.github.io/FUTURE_PE_03/tools.html) · [How it was made](https://preranampkr.github.io/FUTURE_PE_03/how.html)

![The Sweet Index blog](screenshots/home.png)

> **Concept work.** A student project, not published by the business. The café's name is deliberately left out for now: every mention reads from one setting in [`site.config.json`](site.config.json). Prices come from the café's own published menu (Dec 2026). Nothing unknown is stated as fact.

---

## 1. The brief
[`01_brief.md`](01_brief.md): audience personas (hostel student, local family, parent ordering from another city), the facts we may use, the facts we may **not** state (delivery, eggless, notice periods), and the rules.

## 2. The prompt system
Every prompt uses **R-C-T-C-F-Q** (Role, Context, Task, Constraints, Format, Quality check) plus an SEO layer, **S-E-A-R-C-H**: **S**earch intent · **E**ntity coverage · **A**nswer first · **R**eal experience · **C**onnections · **H**ygiene. See [`prompts/00_framework.md`](prompts/00_framework.md).

| # | Prompt | Job | Output |
|---|---|---|---|
| 01 | [Keyword Research](prompts/01_keyword_research.md) | Personas → 33 keywords by intent, with priority + reason (**no invented search volumes**) | [Keyword map](outputs/01_keyword_map.md) |
| 02 | [Cluster & Plan](prompts/02_cluster_plan.md) | 1 pillar + 5 spokes, one keyword → one page, links planned before writing | [Cluster plan](outputs/02_cluster_plan.md) |
| 03 | [Article Brief](prompts/03_article_brief.md) | Question headings, quick answer, facts pre-assigned, "information gain" | [6 briefs](outputs/03_article_briefs.md) |
| 04 | [Article Writer](prompts/04_article_writer.md) | Local student voice, banned clichés, ≤ 3 café mentions | [6 articles](content/) |
| 05 | [On-page SEO](prompts/05_onpage_seo.md) | Titles, descriptions, slugs, FAQ, JSON-LD with forced character counts | [SEO pack + checks](outputs/05_onpage_seo.md) |
| 06 | [QA Review](prompts/06_qa_review.md) | Facts vs allowed list, invented claims, helpfulness score | [QA log](outputs/06_qa_log.md) |
| 07 | [Repurpose](prompts/07_repurpose.md) | Instagram carousel, Google Business Profile post, WhatsApp status | [Snippets](outputs/07_social_snippets.md) |

## 3. The content
| Article | Primary keyword | Intent | Words | Tool | SEO checks |
|---|---|---|---|---|---|
| ⭐ [How to Order a Birthday Cake in Manipal & Udupi](https://preranampkr.github.io/FUTURE_PE_03/articles/birthday-cake-manipal-udupi.html) (pillar) | birthday cake in manipal | transactional | 2,463 | order template | 14/14 |
| [What Is a Bento Cake?](https://preranampkr.github.io/FUTURE_PE_03/articles/bento-cake-guide.html) | bento cake manipal | commercial | 1,264 | | 14/14 |
| [How Much Cake for 10 People?](https://preranampkr.github.io/FUTURE_PE_03/articles/cake-size-guide.html) | how much cake for 10 people | informational | 1,196 | 🎂 size calculator | 14/14 |
| [12 Birthday Surprise Ideas for Hostel Friends](https://preranampkr.github.io/FUTURE_PE_03/articles/hostel-birthday-surprise-ideas.html) | birthday surprise ideas for hostel friends | informational | 1,283 | 🎉 budget planner | 14/14 |
| [Cheesecake vs Regular Cake](https://preranampkr.github.io/FUTURE_PE_03/articles/cheesecake-vs-cake.html) | cheesecake in udupi | commercial | 1,141 | | 14/14 |
| [Late-Night Desserts in Manipal](https://preranampkr.github.io/FUTURE_PE_03/articles/late-night-desserts-manipal.html) | late night dessert in manipal | local | 1,131 | 🌙 exam reward planner | 14/14 |

Every article has a quick-answer box, question-style headings, real dated prices, an FAQ, internal links to the pillar and its siblings, and **Article + FAQPage + BreadcrumbList** schema. The site also ships a `sitemap.xml`, `robots.txt`, canonical URLs and Open Graph tags.

## 4. What makes it different
- ☁️ **Flurry, a live guide.** The café's pixel mascot sits in the corner of every page, hops and blinks, and explains each section as you scroll ("this yellow box answers the question straight away…"). On phones it waits for a tap. Its name is one setting in `site.config.json`.
- 🧭 **A 2-minute tour for the café owner.** The home page explains the whole idea in plain words: a live search box types real searches and shows which article answers each one, then *how it works in 3 steps*, the 6 articles as "questions your customers already ask", a working calculator, and exactly what the café needs to do. Each article also has a green **"why this helps the café"** note (can be switched off before going public).
- ✨ **Movement:** floating pixel desserts, sections that slide in as you scroll, counting numbers, and a reading bar that a tiny Flurry runs along. All of it is turned off for anyone whose device asks for reduced motion.
- 🔍 **SEO X-ray on every article.** One click shows the search-result preview, title and description length meters, keyword use and density, all 14 checks, the heading outline, internal links and schema, and highlights keywords and links inside the text. It turns the SEO work into something you can *see*.
- 🗺 **Interactive keyword map.** The topic cluster as a clickable diagram: every keyword's intent, funnel stage, persona and the reason it was chosen. [Open it](https://preranampkr.github.io/FUTURE_PE_03/keywords.html)
- 🧮 **Tools that answer the search better than text:** a cake size calculator that finds the cheapest combination of real sizes, a hostel surprise budget planner, and an exam-week reward planner that works around your exam days and bedtime.
- 🧪 **Automated QA.** `tools/build.js` re-checks every article on each build. The first build failed 16 checks across 6 articles; all were fixed and logged in the [QA log](outputs/06_qa_log.md).
- 🤝 **Honest by design.** No invented search volumes, statistics, reviews or "best in town" rankings. Keywords we couldn't answer truthfully yet (delivery, eggless) are **parked**, not faked.

## 5. Rebuild or add the café's name
```bash
npm install
node tools/build.js
```
To publish under the café's name, set `"cafe"` in `site.config.json` and rebuild; all six articles update.

## 6. Repo structure
```
01_brief.md            business brief, personas, allowed facts, rules
site.config.json       café name (empty for now), site settings
prompts/               00 framework + 7 prompts
content/               6 articles (Markdown + front matter) + keywords.json
outputs/               keyword map, cluster plan, briefs, SEO pack, QA log, social snippets
tools/build.js         Markdown → blog, SEO checks, schema, sitemap, reports
docs/                  the published blog (GitHub Pages)
screenshots/           images for this README and the LinkedIn post
```

## 7. Tools
Claude (prompt design and generation) · Node.js with `marked` and `js-yaml` (static site builder and SEO checker) · HTML/CSS/JS (blog, widgets, X-ray, keyword map; pixel sprites from Task 1) · Playwright (testing and screenshots) · GitHub Pages.

---
Continues the brand world from [Task 1 (website)](https://github.com/preranampkr/FUTURE_PE_01) and [Task 2 (UGC ads)](https://github.com/preranampkr/FUTURE_PE_02).

Made by **Prerana** · Future Interns Prompt Engineering internship · #futureinterns
