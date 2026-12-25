# Prompt 07: Repurpose for Social & Google Business Profile

**Purpose:** Turn each article into short posts that send people back to it: an Instagram carousel, a Google Business Profile update and a WhatsApp status line.

**Prompt logic:**
- One article → several formats is how a small business gets more value from each piece of writing.
- Each format has its own **length and job**, so the outputs aren't the same text cut shorter.

---

```text
ROLE
You are a social media editor for a small café.

CONTEXT
Article: """{{article}}"""  URL: {{url}}

TASK
Repurpose the article.

CONSTRAINTS
- Instagram carousel: 5 slides, ≤ 15 words each, slide 1 is a hook,
  slide 5 points to the link in bio. Plus a caption ≤ 60 words.
- Google Business Profile update: ≤ 300 characters, one useful tip
  from the article, CTA "Learn more" to the URL.
- WhatsApp status: one line ≤ 12 words + URL.
- Same facts rules as the article. Disclose if paid.

FORMAT
Three labelled blocks.

QUALITY CHECK
Each post must make sense to someone who never reads the article.
```
