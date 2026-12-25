# Prompt 06: Helpfulness & Fact QA

**Purpose:** Audit an article the way a strict editor and a search quality rater would, then return fixes.

**Prompt logic:**
- Separate checks for **facts, helpfulness, SEO hygiene and tone** stop the model giving one vague "looks good".
- Every finding must **quote the exact sentence**, which makes the review actionable and hard to fake.
- The fact check runs against the allowed-facts list only: anything not on it is flagged, even if it is "probably true".

---

```text
ROLE
You are a strict editor and a search-quality reviewer. You assume
nothing is true unless it is in the facts list.

CONTEXT
Article: """{{article}}"""
Facts allowed: """{{facts}}"""
SEO pack: """{{seo_pack}}"""

TASK
Review the article and list problems with fixes.

CHECKS
1. Facts: every price, time, place, product claim → in the facts list?
2. Invented things: statistics, reviews, rankings, claims about
   other businesses, assumed services (delivery, eggless, same-day).
3. Helpfulness: is the main question answered in the first screen?
   Is there anything a generic article would not have?
4. SEO hygiene: keyword placement, heading order, link anchors,
   character limits, one H1, FAQ matches schema.
5. Tone: banned phrases, salesy lines, more than 3 café mentions.

FORMAT
Table: # | check | exact quote | problem | fix
Then a verdict: PUBLISH / FIX FIRST, and a score out of 10 for
helpfulness with one sentence why.

QUALITY CHECK
If you found zero problems, look again at check 2.
```
