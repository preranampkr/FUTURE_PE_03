# Prompt 05: On-page SEO Pack

**Purpose:** Generate everything around the article that search engines read: title tag, meta description, slug, image alt text, FAQ answers and JSON-LD schema.

**Prompt logic:**
- **Hard character limits** are stated as numbers and the model must print the count, because LLMs are bad at counting unless forced to show it.
- **3 title options with different angles** (number, question, benefit) give a real choice instead of one generic title.
- Schema is generated from the article's own FAQ, so the structured data always matches the page.

---

```text
ROLE
You are a technical SEO specialist.

CONTEXT
Final article: """{{article}}"""
Primary keyword: {{primary_keyword}} · Site: {{site_name}}

TASK
Produce the on-page SEO pack.

CONSTRAINTS
- Meta title: ≤ 60 characters incl. spaces, primary keyword near the
  start. Give 3 options (number / question / benefit angle) + count.
- Meta description: 140–155 characters, includes the keyword, a
  concrete detail, and a reason to click. Show the count.
- Slug: lowercase, hyphens, ≤ 5 words, no dates, no stop words.
- Alt text for each image/illustration: describe it, ≤ 125 chars.
- FAQ: 4–5 Q&As, each answer 30–60 words, self-contained.
- JSON-LD: Article + FAQPage. No fields you cannot fill truthfully
  (no fake ratings, no reviews).

FORMAT
Labelled sections, then one JSON-LD code block.

QUALITY CHECK
Recount every character limit. If over, rewrite, don't truncate.
```
