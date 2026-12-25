# Output: QA Log (Prompt 06 + automated build checks)

Two layers of QA:
1. **Prompt 06** (editor review): facts, invented claims, helpfulness and tone, with exact quotes.
2. **`tools/build.js`** (automated): 14 SEO checks per article, recomputed on every build and shown live in each article's **SEO X-ray**. Results are in [`05_onpage_seo.md`](05_onpage_seo.md).

## Layer 1: editor review (Prompt 06)
| # | Article | Check | Exact quote (before) | Problem | Fix |
|---|---|---|---|---|---|
| 1 | Late-night | Invented facts | "your break is a 15-minute walk-and-grab instead of a 40-minute queue" | Made-up times; also implied pre-ordering is accepted | Replaced with "save your nearest café's number and check its hours once at the start of exam week" |
| 2 | Pillar | Placeholder grammar | "{{cafe}} we checked closes at 11 PM" | Reads badly with and without a name | "{{Cafe}}, one of the places we checked, closes at 11 PM" |
| 3 | All | Assumed services | Draft outlines mentioned delivery and eggless | Not confirmed by the café | Every mention became advice to ask ("ask whether they can do it"); "eggless" and "delivery" keywords parked |
| 4 | Pillar | Rankings | Draft title "Best birthday cakes in Manipal" | Implies ranking other businesses | Changed to a how-to guide; "best cake shop" keyword parked |
| 5 | Bento | Facts | Biscoff cheesecake bento | Price check | Confirmed ₹450 (₹350 is the truffle/red velvet price), the same error caught in Task 2 |
| 6 | Cheesecake | Health/safety | Fridge life | Must not overclaim | Phrased as "usually 3–5 days… follow the bakery's advice"; room-temperature limit given as "about 2 hours" |
| 7 | Hostel | Safety & rules | Candles and decorations | Hostel rules vary | Added "check your hostel's rules", "never leave candles unattended", battery fairy lights |
| 8 | Late-night | Health | Sugar and sleep | Avoid medical claims | Kept general ("can make it harder to sleep"), no statistics |
| 9 | All | Privacy | Pickup name + number in templates | Real data must not appear | Example names only, number written as 98xxxxxxxx |
| 10 | All | Tone | Banned-phrase scan | indulge, delectable, look no further, mouth-watering… | 0 found (scan below) |

**Helpfulness scores (Prompt 06, out of 10):** Pillar 9 · Bento 8 · Size 9 (calculator answers the query instantly) · Hostel 9 · Cheesecake 8 · Late-night 8.

## Layer 2: automated build checks (first build → final)
| Article | First build | Failed checks | Fix | Final |
|---|---|---|---|---|
| Pillar | 13/14 | Meta description 157 chars | Trimmed to 150 | **14/14** |
| Bento | 12/14 | Keyword not in first 100 words; density 0% (exact-match only) | Natural phrase "bento cake in Manipal" in the intro; checker now accepts "in/for/near" between keyword words | **14/14** |
| Size | 10/14 | Description 163; keyword not in H1 or any H2; only 2 pages linked | H1 → "How Much Cake for 10 People?…", H2 "How much cake for 10 people, 20 or 40?", +2 contextual links | **14/14** |
| Hostel | 11/14 | Description 157; keyword not in H1/H2 | H1 + list H2 rewritten around the keyword | **14/14** |
| Cheesecake | 10/14 | Keyword not in meta title/H1/H2; density 0.26% | "in Udupi & Manipal" added to title, H1 and flavour-guide H2 | **14/14** |
| Late-night | 12/14 | Description 162; keyword not in an H2 | Description trimmed; H2 "Late-night dessert in Manipal: what's actually open?" | **14/14** |

**Lesson:** the model wrote good articles but consistently missed hard limits (description length) and exact keyword placement in headings. That's why Prompt 05 forces the model to print character counts, and why the build re-checks everything instead of trusting the prompt.

## Banned-phrase scan
`grep -i -E "indulge|delectable|look no further|fast-paced|mouth-watering|elevate|treat yourself|game-changer"` over `content/` → **0 matches**.

## Things to confirm with the café before publishing under its name
1. Eggless options, and which cakes contain gelatine (cheesecake article)
2. Notice period for bento / 600 g / 1 kg / custom designs
3. Delivery (if yes, a parked keyword becomes a new article)
4. Payment methods for remote orders
5. Whether a plastic knife and candles are available at pickup
