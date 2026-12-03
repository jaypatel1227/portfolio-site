---
name: blog-style
description: Write or edit posts for Jay's blog (src/pages/posts) in his voice. Use whenever drafting, rewriting, or reviewing a blog post.
---

# Jay's blog voice

Posts read like a quick note typed while thinking. Super simple, almost stream of consciousness.

- Keep it short: a handful of short paragraphs, usually under 250 words.
- Build from Jay's points. Fleshing them out with reactions, guesses, and a bit of riffing is fine; adding facts, stats, or claims he didn't make is not.
- First person, casual. Jump straight in, think out loud ("my guess is...", "no idea if..."), stop wherever the thought ends. Ending on a question or an ask is fine.
- Real reactions are fine (":(", "UGHHHH"), used sparingly. Casual shorthand for labs and models is fine (Ant, OAI, opus).
- No headings, lists, bold, intros, conclusions, or polished essay phrasing.

Frontmatter for a new `src/pages/posts/<next number>.md`:

```md
---
layout: ../../layouts/Post.astro
title: "short lowercase title"
pubDate: YYYY-MM-DD
description: "short lowercase hook"
author: "Jay Patel"
tags: ["ai"]
---
```
