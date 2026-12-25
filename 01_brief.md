# Task 3 Brief: SEO Blog Content Pack

**Business:** a dessert café with two outlets, one beside a university campus in **Manipal** and one in **Udupi** (Karnataka, India).
> The café's name is deliberately left out for now. Every article reads `{{cafe}}` from [`site.config.json`](site.config.json); while it is empty, the text says "a local dessert café". Add the name later in one place and run `node tools/build.js`.

## Goal
Get found by people **searching for cakes and desserts in Manipal & Udupi**, then help them decide. The content should be genuinely useful even to someone who never visits the café, because that is what search engines reward and what readers share.

## Audience (from the café's real customers)
| Persona | Searches like… | Needs |
|---|---|---|
| **Hostel student** (18–23) | "birthday cake Manipal", "surprise for roommate", "late night dessert" | Cheap, fast, small sizes, surprise ideas, open late |
| **Local family** (Udupi) | "cake shop Udupi", "1 kg cake price", "anniversary cake" | Right size for guests, flavour advice, pre-order timing |
| **Parent ordering from far away** | "send cake to Manipal hostel" | How to order remotely, what to ask, what fits a hostel room |

## Facts we may use (from the café's own website, checked Dec 2026)
- Open **10 AM–11 PM** daily · founded **2019** · orders on **WhatsApp**
- Bento cakes **₹350–₹450** · 600 g **₹650–₹800** · 1 kg **₹1,200–₹1,400**, about 10 flavours
- Cheesecake slices **₹140–₹165** (11 kinds) · pastries ₹125–₹140 · cupcakes ₹40–₹65 · cake pops ₹35
- Cookie-dough tins ₹550–₹600 · Sizzling Brownie / Tres-Leches ₹150 · tea/coffee ₹25 (drinks in-store only)

## Facts we may NOT state (unknown → the reader is told to ask)
Delivery, same-day custom cakes, eggless options, notice period, photo cakes, payment methods, exact serving yields.

## Rules
1. Helpful first, sales second: the café appears where it genuinely answers the question, at most 3 times per article.
2. No invented statistics, reviews or rankings ("best in Manipal" ❌). No claims about other businesses.
3. Prices are dated ("Dec 2026") and attributed ("on one local café's menu").
4. Every article: one primary keyword, a clear search intent, FAQ, internal links to the pillar, meta title ≤ 60 chars, meta description ≤ 155 chars.
5. Plain, warm, student voice. Banned: "indulge", "delectable", "look no further", "in today's fast-paced world", "mouth-watering".

## Deliverables
- Keyword map + topic cluster (1 pillar + 5 supporting articles)
- 6 full articles (~2,500-word pillar, ~1,200-word supporting posts) with meta, slugs, schema, FAQ
- 3 interactive tools inside the articles: cake size calculator, hostel surprise budget planner, exam-week dessert planner
- A published blog with an **SEO X-ray** on every article, showing how the SEO works
- The prompt system that produced all of it, plus a QA log
