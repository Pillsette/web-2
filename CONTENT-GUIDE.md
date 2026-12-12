# Content guide

## Write a story (blog post)

Create `_posts/YYYY-MM-DD-short-slug.md`. The part after the date is the slug and the URL: `/blog/short-slug/`.

```yaml
---
title: "Phrase the title as the question people ask?"
description: "One or two sentences for search results and link previews."
category: interview-lessons      # interview-lessons | event-recaps | building-pillsette | medication-tips
author: Chuma Asuzu
author_bio: Co-founder of Pillsette.
author_image: /assets/img/team/chuma.jpg   # optional, square
image: /assets/img/blog/short-slug.jpg     # optional, 16:9; also used for link previews
image_alt: Describe the picture
featured: true                   # optional, pins it as the featured story on the blog
path: caregivers                 # optional, which path bar to show if the post is on several paths
summary:                         # the "In short" box, 2 to 3 points. Answer the title first.
  - Direct answer to the title question.
  - Second takeaway.
faq:                             # optional, shown as Quick answers with FAQ schema
  - q: A question people ask?
    a: A short, complete answer.
sources:                         # optional
  - title: Source name
    url: https://example.com
---

About 500 words. Use H2s phrased as questions. Quote people anonymously with a blockquote:

> "What someone told us."
```

Tips for search and AI answers: answer the question in the first paragraph, use real numbers from the survey, and keep one idea per section.

## Put a story on a path

Paths are set by hand in `_data/paths.yml`. Add the post's slug under `steps:` in the order people should read. A post can be on more than one path. Slugs with no post yet show as "Coming soon", so you can plan a path ahead.

Readers who arrive from a path see a bar on each post ("Caregivers path · Step 2 of 4 · Next"). Posts they've read are ticked on the path page (saved only in their browser).

## Add a path

1. Copy a block in `_data/paths.yml` and give it a new `id`.
2. Copy `_paths/caregivers.md` to `_paths/<id>.md` and change `path_id`, `title` and `description`.
3. The home page shows every path in order. "Other paths" shows buttons for up to 5 paths in total and switches to a dropdown at 6 or more.

## Add an event

Copy a block in `_data/events.yml`. Categories: `signature`, `webinar`, `attended`. Events move from "Coming up" to "Past events" after their date. After an event, add `recap:` (a post slug) or `recording:` (a link).

## Add a blog category

Add it to `_data/categories.yml`, then copy `blog/medication-tips.md` to `blog/<slug>.md` and change the slug, title and intro.
