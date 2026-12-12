# Pillsette website

Jekyll site for GitHub Pages. No build step of your own: push to GitHub and Pages builds it.

## Before launch

1. **Analytics.** In `_config.yml`, set `analytics.ga4_id` (G-…) and `analytics.meta_pixel_id`. Nothing loads while they are empty. With `require_consent: true`, visitors see a small Accept / No thanks banner and the tags load only after Accept.
2. **Waitlist.** In Loops, open Forms, then Settings, and copy the Form Endpoint. Paste only the ID at the end into `loops.form_id`. Turn on double opt-in in Loops. Each signup sends `email`, `firstName` (About page), `userGroup` and `source`. The source is `path:<id>` when the reader came through a path (for example `path:caregivers`), otherwise the page they signed up on (`home`, `events`, `blog`, `survey`, or the page URL).
3. **Event date.** Put the real date for Designing for 2030 in `_data/events.yml` and delete `date_tbc: true`. That turns on the date, the Add to calendar button and Event schema.
4. **Social links.** Fill `social.links` in `_config.yml`. Empty links are hidden, and the Follow column hides when all are empty.
5. **Images.** Home and path photos are Unsplash links in `_data/paths.yml`. Swap in your own files under `/assets/img/` when ready. Add supporter logos (`_data/supporters.yml`), co-founder photos and roles (`_data/team.yml`), and post images (`image:` in a post).
6. **Survey.** Add the age chart and the other gender categories in `_data/survey.yml` (marked TODO).
7. **Privacy page.** `privacy.md` is a draft. Have it reviewed.
8. **Starter stories.** The four posts in `_posts/` use only facts from the survey and the Luma event page. Edit or replace them, and set the real author.

## Publish on GitHub Pages

1. Create a repository and push the contents of this folder to the `main` branch.
2. In the repository, open Settings, then Pages. Set Source to "Deploy from a branch", branch `main`, folder `/ (root)`.
3. Custom domain: rename `CNAME.example` to `CNAME` (it contains `pillsette.com`), and set the domain in Settings, then Pages. Point DNS at GitHub Pages as GitHub describes, then tick Enforce HTTPS.
4. If you publish to `username.github.io/repo` instead, set `url` and `baseurl: "/repo"` in `_config.yml`.

## Preview on your computer

```sh
bundle install
bundle exec jekyll serve
```

Then open http://localhost:4000. If you see an "Invalid US-ASCII character" error, run `export LC_ALL=C.UTF-8` first.

## Where things live

| What | File |
| --- | --- |
| Menu | `_data/navigation.yml` (paths are deliberately not in it) |
| Curated paths | `_data/paths.yml` + one small file per path in `_paths/` |
| Events | `_data/events.yml` |
| Blog categories | `_data/categories.yml` + one page per category in `blog/` |
| Survey charts and summaries | `_data/survey.yml` |
| Supporters | `_data/supporters.yml` |
| Co-founders | `_data/team.yml` |
| Colours, spacing, type | `assets/css/main.css` |
| Menu, consent, waitlist, path progress, event filters | `assets/js/site.js` |

See `CONTENT-GUIDE.md` for how to write a post, add a path and add an event.

## SEO, GEO and AEO

- `jekyll-seo-tag`: titles, descriptions, canonical URLs, Open Graph and X cards, BlogPosting schema on posts.
- `jekyll-sitemap` (`/sitemap.xml`), `jekyll-feed` (`/blog/feed.xml`), `robots.txt`.
- Organization and WebSite schema on every page; FAQPage on paths, the survey and any post with `faq:`; Event schema on dated events; Dataset schema on the survey.
- `llms.txt` summarises the site and key survey numbers for AI answer engines.
- Survey charts include a plain data table for screen readers and crawlers.
