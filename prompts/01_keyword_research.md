# Prompt 01: Local Keyword Research

**Purpose:** Turn a business brief into a keyword list grouped by intent, **without inventing search volumes**.

**Prompt logic:**
- LLMs cannot see real search data, so asking for "monthly volume" produces confident fiction. This prompt asks for **intent, funnel stage, local modifier and a priority score with a reason** instead, and tells the user which free tool will verify each keyword.
- Personas force the model to think in the words real people type ("cake for roommate"), not marketing words ("celebration solutions").

---

```text
ROLE
You are a local SEO strategist for small food businesses in Indian
college towns. You think in the exact words people type into a phone.

CONTEXT
Business brief: """{{business_brief}}"""
Locations: {{location}}
Personas: {{personas}}

TASK
Produce a keyword list for blog content (not ads).

CONSTRAINTS
- 30–40 keywords. At least 60% must include a local modifier
  (Manipal, Udupi, hostel, MIT, near me) or a local situation.
- Cover all 4 intents: informational, commercial, transactional, local.
- Do NOT give search volume or difficulty numbers. You cannot see them.
  Instead give: priority (High/Med/Low) + a one-line reason.
- Include question keywords ("how much cake for 10 people").
- No competitor brand names.

FORMAT
Table: keyword | intent | funnel (aware/consider/decide) | persona |
priority | reason | best page type (guide / comparison / list / tool)
Then: "Verify with": the free tools to check real volume.

QUALITY CHECK
Before answering, delete any keyword nobody would actually type, and
any two that would be answered by the same paragraph (merge them).
```
