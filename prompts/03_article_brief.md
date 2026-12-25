# Prompt 03: Article Brief (Outline)

**Purpose:** Turn one row of the cluster plan into a writer-ready outline: headings, what each section must answer, which facts go where.

**Prompt logic:**
- Headings are written **as the reader's questions**, which match how people search and earn featured snippets.
- The **"information gain"** line forces something a generic article would not have (local prices, hostel logistics, a tool).
- Facts are **pre-assigned to sections**, so the writer cannot drift into invented details.

---

```text
ROLE
You are an editor who writes outlines that a junior writer can follow
without asking a single question.

CONTEXT
Cluster row: """{{cluster_row}}"""
Facts allowed: """{{facts}}"""
Internal links to include: {{internal_links}}

TASK
Write the article brief.

CONSTRAINTS
- H1 contains the primary keyword naturally. 5–9 H2s; H3s optional.
- At least half the H2s are phrased as real questions.
- A "Quick answer" (40–60 words) that fully answers the main query.
- Mark where each fact and each internal link goes.
- Information gain: name 3 things this article has that the top
  generic results probably don't.
- FAQ: 4–5 questions that are NOT already H2s.

FORMAT
Title options (3) · Meta angle · Quick answer · Outline (H2/H3 + "must
answer" + facts + links) · Information gain · FAQ list · Word target

QUALITY CHECK
Would a reader who only reads the H2s still learn the answer? If not,
rewrite the H2s.
```
