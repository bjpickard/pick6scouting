# Pick-6 Scouting

Static rebuild of https://www.pick6scouting.com (formerly Wix). Plain HTML/CSS/JS served by GitHub Pages.

## Edit content
- Blog posts live in `content/posts/<slug>.md` (front matter: `title`, `date` as YYYY-MM-DD, `readtime`, optional `tags`; body uses `##`/`###` headings, `- ` bullets, blank-line paragraphs).
- Run `node build.mjs` to regenerate `index.html`, `blog/`, `post/`, `sitemap.xml`, `404.html`. Commit the output; Pages serves it as-is.
- Home page text, book list, gallery captions and nav links are at the top of `build.mjs`.
- Post URLs match the old Wix URLs (`/post/<slug>`), and the Notebook stays at `/blog`.

## Assets
Images came from the Wix Media Manager (resized for the web): `assets/books`, `assets/gallery` (01-20, same order as `gallery` in `build.mjs`), `assets/img` (logo, headshot, hero background), `assets/posts`.

Still needed: `assets/pdfs/the-holy-grail.pdf` (32 MB original) and `assets/pdfs/allen-the-cowboy-rides-away.pdf` (7 MB). Without them the two book tiles link to missing files.

## Publish
1. Repo Settings > Pages > Deploy from branch `main`, folder `/ (root)`.
2. Custom domain `www.pick6scouting.com` (the `CNAME` file is included); tick Enforce HTTPS once the certificate is issued.
3. DNS at the domain registrar: `CNAME` record for `www` pointing to `bjpickard.github.io`. For the bare domain, add `A` records for GitHub Pages (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) so it redirects to `www`. Remove the old Wix records first.
