# Galieee's notebook

This is your personal blog. The home page is a little bookshelf, and every post is a book on it. You don't need to install anything. GitHub builds the site for you each time you save a change.

## Put it online (GitHub Pages)

1. Make a free account at github.com if you don't have one.
2. Click **New repository**. Name it `your-username.github.io` (swap in your real username) to get the address `https://your-username.github.io`. Any other name works too, and the address becomes `https://your-username.github.io/that-name`.
3. Set the repository to **Public** and create it.
4. Click **uploading an existing file**, drag in everything from this folder (keep the folders as they are), and press **Commit changes**. If you're comfortable with git, you can push the folder instead.
5. Open **Settings**, then **Pages**. Under **Build and deployment**, choose **Deploy from a branch**, pick branch `main` and folder `/ (root)`, and press **Save**.
6. Wait a minute or two. Refresh the Pages screen and your link will appear.

**One rule about `baseurl`.** Open `_config.yml`. If your repository is named `your-username.github.io`, leave `baseurl: ""` alone. If it has any other name, set `baseurl: "/that-name"` (with the slash at the front). Without this, the styles won't load.

## Write a new post

1. Open the `_posts` folder and add a file named like this: `2026-12-24-my-title.md`. That's the date as year-month-day, then a few words joined with dashes, then `.md`.
2. Start the file with this block, then write below it:

```
---
title: My title
topic: journal
subtitle: A short line for the cover (optional)
---

Your words go here.
```

3. `topic` picks the book's color. Use one of the keys in `_data/topics.yml` (for example `journal`, `hobbies`, `tech`).
4. Commit the file. Your new book shows up on the shelf after the site rebuilds.

## Add a topic color

Open `_data/topics.yml` and copy one of the entries. Give it a new key, a `label`, a `cloth` color (the book) and an `ink` color (the lettering), written like `"#5f6447"`. Then use that key as `topic:` in a post.

## Fill in the rest

- **Social links:** in `_config.yml`, put your link next to each name under `socials`. Leave a link as `""` and it stays hidden. For email, use `mailto:you@example.com`.
- **Projects page:** edit `_data/hobbies.yml`. Each hobby has a list of `items`, each with a title, year, short note, and an optional link. A hobby with no items shows "Nothing here yet."
- **Now page:** in the same file, fill in each hobby's `now` line (for example `now: "Hollow Knight"` under games shows "Playing — Hollow Knight"). Empty lines stay hidden. Then change `updated:` at the top of `now.md` to today's date.
- **About page:** edit `about.md`.

## Preview on your own computer (optional)

You can skip this. If you want to, install Ruby+Devkit from rubyinstaller.org, then run `bundle install` and `bundle exec jekyll serve` in this folder. Open `http://localhost:4000` in your browser.
