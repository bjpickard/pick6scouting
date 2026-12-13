# Pick-6 Scouting

Static rebuild of https://www.pick6scouting.com (formerly Wix). Plain HTML/CSS/JS served by GitHub Pages.

## Edit content
- Blog posts live in `content/posts/<slug>.md` (front matter: `title`, `date` as YYYY-MM-DD, `readtime`, optional `tags`; body uses `##`/`###` headings, `- ` bullets, blank-line paragraphs).
- Run `node build.mjs` to regenerate `index.html`, `blog/`, `post/`, `sitemap.xml`, `404.html`. Commit the output; Pages serves it as-is.
- Home page text, book list, gallery captions and nav links are at the top of `build.mjs`.
- Post URLs match the old Wix URLs (`/post/<slug>`), and the Notebook stays at `/blog`.

## Images and files to add (not downloadable from the old host in the build session)
| File | What it is |
|---|---|
| `assets/img/logo.png` | P6 horizontal logo (the header falls back to text without it) |
| `assets/img/hero-bg.jpg` | Optional chalkboard background for the book hero |
| `assets/img/bj-pickard.jpg` | Optional author headshot for About |
| `assets/books/the-pick-is-in.jpg` | Book cover (hero and Books) |
| `assets/books/off-the-net.jpg`, `the-holy-grail.png`, `allen-the-cowboy-rides-away.jpg`, `wrestling-rewritten.jpg` | Book covers |
| `assets/pdfs/the-holy-grail.pdf`, `assets/pdfs/allen-the-cowboy-rides-away.pdf` | The two PDFs that were hosted on Wix |
| `assets/gallery/01.jpg` ... `20.jpg` | Gallery photos in the same order as `gallery` in `build.mjs` |

## Publish
1. Repo Settings > Pages > Deploy from branch `main`, folder `/ (root)`.
2. Custom domain `www.pick6scouting.com` (the `CNAME` file is included); tick Enforce HTTPS once the certificate is issued.
3. DNS at the domain registrar: `CNAME` record for `www` pointing to `bjpickard.github.io`. For the bare domain, add `A` records for GitHub Pages (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) so it redirects to `www`. Remove the old Wix records first.
