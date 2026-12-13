# ckhire.github.io

Portfolio, blogs, expressing the thoughts, learning and sharing.

Source for [ckhire.github.io](https://ckhire.github.io): a one-page portfolio with a blog and an enquiry form, built with Jekyll on GitHub Pages.

## Write a new post

Add a file to `_posts/` named `YYYY-MM-DD-your-slug.md`:

```markdown
---
layout: post
title: "Your title"
date: 2026-12-14
topic: "GPU & CUDA"        # one of the topics in _config.yml
summary: "One sentence shown on the blog card."
permalink: /blog/your-slug/
---

Your article in markdown.
```

Push to `main` and GitHub Pages rebuilds the site in a minute or two.

## Topics

Topics are listed under `topics:` in `_config.yml`. Add a new one there, then give it a colour in `assets/css/main.css` (`.chip--your-topic-slug`).

## Enquiry form

The form opens the visitor's email app until a Formspree form is connected. To receive messages straight to your inbox:

1. Create a free form at [formspree.io](https://formspree.io).
2. Copy its ID (the part after `/f/`).
3. Paste it into `formspree_id` in `_config.yml` and push.
