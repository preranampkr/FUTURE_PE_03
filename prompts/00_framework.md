# SEO Content Prompt Framework

Same backbone as Tasks 1 and 2, **R-C-T-C-F-Q** (Role, Context, Task, Constraints, Format, Quality check), plus an SEO layer.

## The SEO layer: S-E-A-R-C-H
| Letter | Question every article must answer | Where it shows |
|---|---|---|
| **S**earch intent | What is the searcher trying to *do*: learn, compare, buy, go? | Article type and the first 100 words |
| **E**ntity coverage | Which things must be mentioned for the page to be complete (sizes, flavours, places, prices)? | Outline H2/H3s |
| **A**nswer first | Is the direct answer in the first screen? | Intro + "Quick answer" box |
| **R**eal experience | What does this page know that a generic AI article doesn't (local prices, hostel rules, monsoon, 11 PM)? | Local details, dated prices, tools |
| **C**onnections | Does it link up to the pillar and across to siblings with descriptive anchors? | Internal links |
| **H**ygiene | Title ≤ 60, description ≤ 155, one H1, slug ≤ 5 words, FAQ schema, alt text | Front matter + build checks |

## Why a topic cluster
One **pillar** covers the whole topic ("ordering a cake in Manipal & Udupi") broadly. Five **supporting** articles each go deep on one sub-question and link back. Search engines read this as topical authority; readers get one clear starting point.

## Pipeline
```
01 Keyword Research ─→ 02 Cluster & Content Plan ─→ 03 Article Brief (outline)
                                                       ↓
                       07 Repurpose ←─ 06 QA ←─ 05 On-page SEO ←─ 04 Article Writer
```

## Shared variables
`{{business_brief}}` · `{{cafe}}` (may be empty) · `{{location}}` · `{{persona}}` · `{{primary_keyword}}` · `{{secondary_keywords}}` · `{{intent}}` · `{{word_target}}` · `{{internal_links}}` · `{{facts}}`

## Global rules (in every prompt)
1. Only facts from `{{facts}}`. Anything else becomes advice to *ask* ("ask whether they do eggless"), never a claim.
2. No made-up numbers: no search volumes, statistics, survey results or reviews. Search volume is shown as **intent** and **priority**, not invented figures.
3. Never rank or criticise other businesses.
4. If `{{cafe}}` is empty, refer to "a local dessert café", and write so the name can be dropped in later without rewriting.
5. Write for a person first. Keywords appear where a human would naturally say them; no stuffing (primary keyword ≈ 0.5–1.5%).
