// Static site generator for pick6scouting.com — run: node build.mjs
// Reads content/posts/*.md and writes index.html, blog/index.html, post/<slug>/index.html, sitemap.xml
import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://www.pick6scouting.com';
const year = new Date().getFullYear();
const root = path.dirname(new URL(import.meta.url).pathname);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/&lt;br&gt;/g, '<br>');

const nav = [
  ['Home', '/', false],
  ['Notebook', '/blog/', false],
  ['Library', 'https://www.amazon.com/stores/BJ-Pickard/author/B09G3CG1HB', true],
  ['Draft History', 'https://www.pro-football-reference.com/draft/', true],
  ['Combine Results', 'https://nflcombineresults.com/nflcombinedata.php', true],
  ['Transfer Portal', 'https://www.on3.com/transfer-portal/industry/football/', true],
  ['Flag', 'https://sites.google.com/view/picksixcoaching/home', true],
];

function layout({ title, desc, canonical, active, body, ogImage }) {
  const links = nav.map(([label, href, ext]) =>
    `<a href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''}${label === active ? ' class="active" aria-current="page"' : ''}>${label}</a>`).join('');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${canonical}">
<meta property="og:site_name" content="Pick-6 Scouting">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${canonical}">
<meta property="og:type" content="website">
${ogImage ? `<meta property="og:image" content="${SITE}${ogImage}">` : ''}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Alfa+Slab+One&family=Questrial&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/style.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap bar">
    <a class="brand" href="/" aria-label="Pick-6 Scouting home"><img src="/assets/img/logo.png" alt="Pick-6 Scouting" height="52" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'wordmark',textContent:'PICK-6 SCOUTING'}))"></a>
    <button class="menu-btn" aria-expanded="false" aria-controls="site-nav">Menu</button>
    <nav id="site-nav" aria-label="Main">${links}</nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="wrap">
    <nav aria-label="Footer">${links}</nav>
    <p>&copy; ${year} Pick-6 Scouting | Pick-6 Communications, LLC</p>
  </div>
</footer>
<script src="/assets/js/main.js" defer></script>
</body>
</html>
`;
}

// ---- tiny markdown -> html (headings, lists, paragraphs, _caption_ lines) ----
const inl = t => { let o = '', last = 0, m; const re = /\[([^\]]+)\]\((https?:[^)\s]+)\)/g; while ((m = re.exec(t))) { o += esc(t.slice(last, m.index)) + `<a href="${esc(m[2])}" target="_blank" rel="noopener">${esc(m[1])}</a>`; last = re.lastIndex; } return o + esc(t.slice(last)); };
function md(src) {
  const out = []; let list = null;
  const close = () => { if (list) { out.push(`</${list}>`); list = null; } };
  for (const raw of src.split(/\r?\n/)) {
    const line = raw.trimEnd();
    let m;
    if (!line.trim()) { close(); continue; }
    if ((m = line.match(/^(#{2,3}) (.*)$/))) { close(); out.push(`<h${m[1].length}>${esc(m[2])}</h${m[1].length}>`); }
    else if ((m = line.match(/^- (.*)$/))) { if (list !== 'ul') { close(); out.push('<ul>'); list = 'ul'; } out.push(`<li>${inl(m[1])}</li>`); }
    else if ((m = line.match(/^\d+\. (.*)$/))) { if (list !== 'ol') { close(); out.push('<ol>'); list = 'ol'; } out.push(`<li>${inl(m[1])}</li>`); }
    else if ((m = line.match(/^!\[(.*)\]\((.*)\)$/))) { close(); out.push(`<img class="pimg" src="${m[2]}" alt="${esc(m[1])}" loading="lazy">`); }
    else if ((m = line.match(/^_(.*)_$/))) { close(); out.push(`<p class="caption">${esc(m[1])}</p>`); }
    else { close(); out.push(`<p>${inl(line)}</p>`); }
  }
  close();
  return out.join('\n');
}

// ---- posts ----
const postDir = path.join(root, 'content/posts');
const posts = fs.readdirSync(postDir).filter(f => f.endsWith('.md')).map(f => {
  const text = fs.readFileSync(path.join(postDir, f), 'utf8');
  const [head, ...rest] = text.split(/^---\s*$/m);
  const meta = Object.fromEntries(head.trim().split(/\r?\n/).map(l => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));
  return { slug: f.replace(/\.md$/, ''), ...meta, body: rest.join('---') };
}).sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));

const fmtDate = iso => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const write = (rel, content) => { const p = path.join(root, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, content); };

for (const p of posts) {
  const idx = posts.indexOf(p);
  const newer = posts[idx - 1], older = posts[idx + 1];
  const body = `<article class="wrap post">
  <p class="crumb"><a href="/blog/">&larr; Notebook</a></p>
  <h1>${esc(p.title)}</h1>
  <p class="byline">BJ Pickard &middot; <time datetime="${p.date}">${fmtDate(p.date)}</time> &middot; ${esc(p.readtime)}${p.tags ? ` &middot; <span class="tag">${esc(p.tags)}</span>` : ''}</p>
  <div class="post-body">
${md(p.body)}
  </div>
  <nav class="pager" aria-label="More posts">
    ${older ? `<a class="prev" href="/post/${older.slug}/"><small>Older</small>${esc(older.title)}</a>` : '<span></span>'}
    ${newer ? `<a class="next" href="/post/${newer.slug}/"><small>Newer</small>${esc(newer.title)}</a>` : '<span></span>'}
  </nav>
</article>`;
  const firstPara = (p.body.split(/\r?\n\r?\n/).map(s => s.trim()).find(s => s && !/^[#\-_\d]/.test(s)) || p.title).replace(/\s+/g, ' ');
  write(`post/${p.slug}/index.html`, layout({ title: `${p.title} | Pick-6 Scouting`, desc: firstPara.slice(0, 200), canonical: `/post/${p.slug}/`, active: 'Notebook', body }));
}

write('blog/index.html', layout({
  title: 'Notebook | Pick-6 Scouting', desc: 'The Pick-6 Scouting Notebook: NFL Draft prospects, all-star games, transfers, recruiting and Pick-6 On the Road game notes by BJ Pickard.',
  canonical: '/blog/', active: 'Notebook',
  body: `<section class="wrap notebook">
  <h1 class="slab">Notebook</h1>
  <ul class="post-list">
${posts.map(p => `    <li><a href="/post/${p.slug}/"><span class="t">${esc(p.title)}</span><span class="m">${fmtDate(p.date)} &middot; ${esc(p.readtime)}</span></a></li>`).join('\n')}
  </ul>
</section>`
}));

// ---- home ----
const books = [
  ['The Pick Is In', 'the-pick-is-in.jpg', 'https://a.co/d/dT8PmKu'],
  ['Off the Net', 'off-the-net.jpg', 'https://www.amazon.com/Off-Net-Favorite-Features-Football/dp/B0BCD5813G'],
  ['The Holy Grail: Small College Football’s Greatest Rivalry', 'the-holy-grail.jpg', '/assets/pdfs/the-holy-grail.pdf'],
  ['Allen: The Cowboy Rides Away', 'allen-the-cowboy-rides-away.jpg', '/assets/pdfs/allen-the-cowboy-rides-away.pdf'],
  ['Wrestling Rewritten: Reimagining Professional Wrestling’s Greatest Missteps and What-Ifs', 'wrestling-rewritten.jpg', 'https://www.amazon.com/Wrestling-Rewritten-Reimagining-Professional-Wrestlings/dp/B09FS5FVFV'],
];
const gallery = ['Saint John\'s at UW-River Falls', '2025 East-West Shrine Bowl', 'Saint John\'s at Bethel', 'Hamline at Macalester', 'Wartburg at Gustavus', 'Bethel at Saint John\'s', 'Saint John\'s vs. St. Thomas', 'Carleton at Hamline', 'Bethel at UW-River Falls', 'Saint John\'s at UW-Stout', 'Wartburg at Bethel', 'St. Thomas at Bethel', 'St. Thomas at Saint John\'s', 'Gustavus at Bethel', 'Hamline at St. Thomas', 'Concordia at Augsburg', 'Berry at St. Thomas', 'Eureka at St. Thomas', 'Saint John\'s vs. St. Thomas', 'UW-Eau Claire at St. Thomas'];

const home = `<section class="hero">
  <div class="wrap hero-grid">
    <img class="cover" src="/assets/books/the-pick-is-in.jpg" alt="The Pick Is In: Ki-Jana to Caleb and the Making of the Modern NFL Draft, by BJ Pickard" width="335" height="518">
    <div>
      <h1 class="slab">THE PICK IS IN</h1>
      <p>Christmas in April. That’s what the NFL Draft is to millions of football fans every year.</p>
      <p>Since 1936, the Draft’s functional purpose has been to fairly allocate incoming talent from college football to professional teams. But over the last 30 years in particular, the NFL Draft has exploded from a clandestine meeting in a hotel ballroom to a multi-day annual touring event attended by hundreds of thousands of passionate football fans all waiting to hear four magical words: <em>The Pick Is In</em>.</p>
      <p>Combining meticulous research, insightful anecdotes, and an occasional bit of humor, award-winning sports writer BJ Pickard tells the story of how the modern NFL Draft was made. The conversations, the contexts, the steals, the busts - from Ki-Jana Carter to Caleb Williams and everything in between - The Pick Is In puts a spotlight on some of the most consequential prospects of the last 30 years to explain how an annual selection meeting became one of the biggest spectacles in sports.</p>
      <a class="btn" href="https://www.amazon.com/dp/B0DPR9TZFQ" target="_blank" rel="noopener">Buy Now &rsaquo;</a>
    </div>
  </div>
</section>
<section class="wrap" id="books">
  <h2 class="brush">Books</h2>
  <ul class="books">
${books.map(([t, img, href]) => `    <li><a href="${href}" target="_blank" rel="noopener"><img src="/assets/books/${img}" alt="${esc(t)}" loading="lazy" onerror="this.parentNode.classList.add('noimg')"><span>${esc(t)}</span></a></li>`).join('\n')}
  </ul>
</section>
<section class="wrap" id="galleries">
  <h2 class="brush">Galleries</h2>
  <ul class="gallery">
${gallery.map((c, i) => { const n = String(i + 1).padStart(2, '0'); return `    <li><button type="button" data-full="/assets/gallery/${n}.jpg" data-cap="${esc(c)}"><img src="/assets/gallery/thumb/${n}.jpg" alt="${esc(c)}" loading="lazy" decoding="async" onerror="this.remove()"><span>${esc(c)}</span></button></li>`; }).join('\n')}
  </ul>
  <p class="hint">Click a photo to zoom.</p>
</section>
<section class="wrap" id="about">
  <h2 class="brush">About</h2>
  <div class="about">
    <img src="/assets/img/bj-pickard.jpg" alt="BJ Pickard" width="260" onerror="this.remove()">
    <div>
      <p>BJ Pickard is a veteran athletics administrator and executive in the sports industry. A graduate of the University of Wisconsin-Eau Claire (B.A.) and the University of Washington (M.Ed.), his career has included stops with the Philadelphia 76ers, Arena Football League (AFL), and Minnesota Intercollegiate Athletic Conference (MIAC). In 2018, Pickard was recognized by the College Sports Information Directors of America (CoSIDA) as the recipient of the Best in Nation award for Event Coverage at the record-setting Saint John’s University versus University of St. Thomas college football game at Target Field in St. Paul, Minnesota.</p>
      <p>Pickard currently serves as the Associate Commissioner of the MIAC (NCAA Division III), the Assistant Director of the National College Athlete Honor Society (Chi Alpha Sigma), and the Executive Director of Pick-6 Scouting. He also coaches girls' flag football and is a member of the Minnesota Vikings' Advisory Council for Women's Flag Football at the collegiate level.</p>
      <p class="social"><a href="https://www.amazon.com/stores/BJ-Pickard/author/B09G3CG1HB" target="_blank" rel="noopener">Amazon Author Page</a> &middot; <a href="https://www.linkedin.com/in/bjpickard/" target="_blank" rel="noopener">LinkedIn</a></p>
    </div>
  </div>
</section>`;
write('index.html', layout({
  title: 'Home | Pick-6 Scouting', desc: 'Pick-6 Scouting: NFL Draft analysis, scouting notes and books by BJ Pickard, including The Pick Is In.',
  canonical: '/', active: 'Home', body: home, ogImage: '/assets/books/the-pick-is-in.jpg'
}));

// ---- sitemap / robots / 404 ----
const urls = ['/', '/blog/', ...posts.map(p => `/post/${p.slug}/`)];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
write('404.html', layout({ title: 'Page not found | Pick-6 Scouting', desc: 'Page not found.', canonical: '/404.html', active: '', body: '<section class="wrap notebook"><h1 class="slab">Incomplete pass</h1><p>That page is out of bounds. Head back to the <a href="/">home page</a> or the <a href="/blog/">Notebook</a>.</p></section>' }));
console.log(`Built ${posts.length} posts.`);
