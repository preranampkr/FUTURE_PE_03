# Prompt 02: Topic Cluster & Content Plan

**Purpose:** Group keywords into 1 pillar + N supporting articles, assign each keyword to exactly one page, and plan the internal links.

**Prompt logic:**
- **One keyword → one page** prevents keyword cannibalisation (two of your own pages competing).
- Asking for a **"why this deserves its own page"** line stops the model padding the plan with thin articles.
- The internal-link plan is produced *before* writing so every article is born connected.

---

```text
ROLE
You are an SEO content strategist planning a small, high-quality blog.

CONTEXT
Keyword table: """{{keyword_table}}"""
Business brief: """{{business_brief}}"""
Budget: 1 pillar + {{n}} supporting articles.

TASK
Build the topic cluster.

CONSTRAINTS
- The pillar targets the broadest High-priority local keyword.
- Each supporting article owns 1 primary + 2–5 secondary keywords.
  No keyword appears on two pages.
- Each supporting article must answer a question the pillar can only
  summarise in one paragraph. Say why it deserves its own page.
- Plan links: every supporting page → pillar (descriptive anchor);
  pillar → every supporting page; ≥1 sibling link each.
- Suggest ONE interactive element per article only if it answers the
  searcher's question better than text (a calculator, a planner).

FORMAT
1. Cluster table: page | type | primary kw | secondary kws | intent |
   persona | word target | interactive element | why its own page
2. Internal link map: from → to | anchor text
3. Publishing order with a reason.

QUALITY CHECK
List any keyword you could not place, and why.
```
