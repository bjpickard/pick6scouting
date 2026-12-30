// Static site generator for pick6scouting.com — run: node build.mjs
// Reads content/posts/*.md and writes index.html, blog/index.html, post/<slug>/index.html, sitemap.xml
import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://www.pick6scouting.com';
const year = new Date().getFullYear();
const root = path.dirname(new URL(import.meta.url).pathname);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/&lt;br&gt;/g, '<br>');
const escA = s => esc(s).replace(/"/g, '&quot;');

const primary = [
  ['Books', '/#books'],
  ['Gallery', '/#galleries'],
  ['About', '/#about'],
];
const tools = [
  ['Draft History', 'Every NFL Draft pick, by year', 'https://www.pro-football-reference.com/draft/'],
  ['Combine Results', 'NFL Combine measurables and testing', 'https://nflcombineresults.com/nflcombinedata.php'],
  ['Transfer Portal', 'Live college football portal tracker', 'https://www.on3.com/transfer-portal/industry/football/'],
  ['Flag', 'Pick-6 flag football coaching resources', 'https://www.riverfallsgirlsflag.com/coaching-resources/'],
  ['Library', 'BJ Pickard’s Amazon author store', 'https://www.amazon.com/stores/BJ-Pickard/author/B09G3CG1HB'],
];

function layout({ title, desc, canonical, active, body, ogImage, bodyClass = '', noindex = false }) {
  const links = primary.map(([label, href]) =>
    `<a href="${href}"${label === active ? ' class="active" aria-current="page"' : ''}>${label}</a>`).join('');
  const toolLinks = tools.map(([label, , href]) => `<a href="${href}" target="_blank" rel="noopener">${label}<span aria-hidden="true"> &#8599;</span></a>`).join('');
  const foot = [...primary.map(([l, h]) => `<a href="${h}">${l}</a>`), ...tools.map(([l, , h]) => `<a href="${h}" target="_blank" rel="noopener">${l}</a>`)].join('');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${escA(desc)}">
<meta name="theme-color" content="#faf6ec">
${noindex ? '<meta name="robots" content="noindex, nofollow">' : ''}
<link rel="canonical" href="${SITE}${canonical}">
<meta property="og:site_name" content="Pick-6 Scouting">
<meta property="og:title" content="${escA(title)}">
<meta property="og:description" content="${escA(desc)}">
<meta property="og:url" content="${SITE}${canonical}">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
${ogImage ? `<meta property="og:image" content="${SITE}${ogImage}">` : ''}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Barlow:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/style.css">
</head>
<body class="${bodyClass}">
<a class="skip" href="#main">Skip to content</a>
<div class="progress" aria-hidden="true"><i></i></div>
<header class="site-header">
  <div class="wrap bar">
    <a class="brand" href="/" aria-label="Pick-6 Scouting home"><img src="/assets/img/logo-gold.png" alt="Pick-6 Scouting" width="150" height="47"></a>
    <button class="menu-btn" aria-expanded="false" aria-controls="site-nav"><span>Menu</span></button>
    <nav id="site-nav" aria-label="Main">
      ${links}
      <div class="tools">
        <button type="button" class="tools-btn" aria-expanded="false" aria-controls="tools-menu">Scouting Tools <span aria-hidden="true">&#9662;</span></button>
        <div id="tools-menu" class="tools-menu">${toolLinks}</div>
      </div>
    </nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="wrap">
    <img src="/assets/img/logo-footer.png" alt="Pick-6 Scouting" width="130" height="41" loading="lazy">
    <nav aria-label="Footer">${foot}</nav>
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

// category + image + excerpt derived from each post
const catOf = slug => /on-the-road/.test(slug) ? 'On the Road'
  : /mock-draft|big-board/.test(slug) ? 'Mock Drafts & Boards'
  : /transfer|recruit|signing/.test(slug) ? 'Transfers & Recruiting'
  : /small-school/.test(slug) ? 'Small-School Names'
  : 'All-Star & Bowl Games';
const plain = t => t.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[#_*]/g, '').replace(/\s+/g, ' ').trim();
for (const p of posts) {
  p.cat = catOf(p.slug);
  const im = p.body.match(/^!\[[^\]]*\]\(([^)]+)\)/m);
  p.img = im ? im[1] : null;
  const paras = p.body.split(/\r?\n\r?\n/).map(s => s.trim()).filter(s => s && !/^(#|-|_|\d+\.|!\[)/.test(s));
  let ex = plain(paras[0] || p.title);
  if (ex.length > 150) ex = ex.slice(0, 147).replace(/\s+\S*$/, '') + '…';
  p.excerpt = ex;
}
const catSlug = c => c.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const card = (p, cls = '') => `<a class="card ${cls}" href="/post/${p.slug}/" data-cat="${catSlug(p.cat)}" data-text="${escA((p.title + ' ' + p.cat + ' ' + p.excerpt).toLowerCase())}">
  <span class="thumb${p.img ? '' : ' none'}">${p.img ? `<img src="${p.img}" alt="" loading="lazy" decoding="async">` : `<b>${esc(p.cat)}</b>`}</span>
  <span class="chip">${esc(p.cat)}</span>
  <span class="t">${esc(p.title)}</span>
  <span class="x">${esc(p.excerpt)}</span>
  <span class="m">${fmtDate(p.date)} &middot; ${esc(p.readtime)}</span>
</a>`;

for (const p of posts) {
  const idx = posts.indexOf(p);
  const newer = posts[idx - 1], older = posts[idx + 1];
  const more = posts.filter(o => o !== p && o.cat === p.cat).slice(0, 3);
  const body = `<article class="post">
  <header class="post-head">
    <div class="wrap narrow">
      <p class="crumb"><a href="/">&larr; Pick-6 Scouting</a></p>
      <h1>${esc(p.title)}</h1>
      <p class="byline">By BJ Pickard &middot; <time datetime="${p.date}">${fmtDate(p.date)}</time> &middot; ${esc(p.readtime)}</p>
    </div>
  </header>
  <div class="wrap narrow post-body">
${md(p.body)}
  </div>
</article>`;
  write(`post/${p.slug}/index.html`, layout({ title: `${p.title} | Pick-6 Scouting`, desc: p.excerpt, canonical: `/post/${p.slug}/`, active: '', body, ogImage: p.img || '/assets/books/the-pick-is-in.jpg', bodyClass: 'is-post', noindex: true }));
}

const cats = [...new Map(posts.map(p => [catSlug(p.cat), p.cat])).entries()];
write('blog/index.html', layout({
  title: 'Notebook | Pick-6 Scouting', desc: 'The Pick-6 Scouting Notebook: NFL Draft prospects, all-star games, transfers, recruiting and Pick-6 On the Road game notes by BJ Pickard.',
  canonical: '/blog/', active: '', ogImage: '/assets/books/the-pick-is-in.jpg', noindex: true,
  body: `<section class="page-head"><div class="wrap">
  <p class="kicker">The Notebook</p>
  <h1>Scouting notes, <span>straight from the film room.</span></h1>
  <div class="filters">
    <label class="search"><span class="sr">Search the Notebook</span><input id="q" type="search" placeholder="Search players, schools, games&hellip;" autocomplete="off"></label>
    <div class="chips" role="group" aria-label="Filter by topic">
      <button type="button" class="chip-btn on" data-cat="all">All <em>${posts.length}</em></button>
      ${cats.map(([s, c]) => `<button type="button" class="chip-btn" data-cat="${s}">${esc(c)} <em>${posts.filter(p => p.cat === c).length}</em></button>`).join('\n      ')}
    </div>
  </div>
</div></section>
<section class="wrap notebook">
  <p class="count" id="count" aria-live="polite">${posts.length} posts</p>
  <div class="cards" id="cards">
${posts.map(p => card(p)).join('\n')}
  </div>
  <p class="empty" id="empty" hidden>No posts match that search. Try a player, a school or a different topic.</p>
</section>`
}));

// ---- home ----
const books = [
  ['The Pick Is In', 'the-pick-is-in.jpg', 'https://a.co/d/dT8PmKu', 'Buy on Amazon'],
  ['Off the Net', 'off-the-net.jpg', 'https://www.amazon.com/Off-Net-Favorite-Features-Football/dp/B0BCD5813G', 'Buy on Amazon'],
  ['The Holy Grail: Small College Football’s Greatest Rivalry', 'the-holy-grail.jpg', '/assets/pdfs/the-holy-grail.pdf', 'Read the PDF'],
  ['Allen: The Cowboy Rides Away', 'allen-the-cowboy-rides-away.jpg', '/assets/pdfs/allen-the-cowboy-rides-away.pdf', 'Read the PDF'],
  ['Wrestling Rewritten: Reimagining Professional Wrestling’s Greatest Missteps and What-Ifs', 'wrestling-rewritten.jpg', 'https://www.amazon.com/Wrestling-Rewritten-Reimagining-Professional-Wrestlings/dp/B09FS5FVFV', 'Buy on Amazon'],
];
const albums = JSON.parse(fs.readFileSync(path.join(root, 'content/galleries.json'), 'utf8')).filter(a => !a.hidden).sort((a, b) => (b.sortDate || b.date || '').localeCompare(a.sortDate || a.date || '')); // newest game first; hidden albums stay in the JSON but are not published
const fmtAlbumDate = iso => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).replace(/^(Mar|Jun|Jul|Sep)\b/, m => m === 'Sep' ? 'Sept.' : m).replace(/^(Jan|Feb|Aug|Oct|Nov|Dec)\b/, '$1.');

const bookDesc = { 0: 'Ki-Jana to Caleb and the making of the modern NFL Draft.' };
const slides = books.map(([t, img, href, cta], i) => `<article class="slide${i === 0 ? ' on' : ''}" data-slide aria-roledescription="slide" aria-label="${i + 1} of ${books.length}">
    <div class="wrap slide-in">
      <img class="cover" src="/assets/books/${img}" alt="${escA(t)} by BJ Pickard" width="300" height="${i === 0 ? 453 : 400}"${i === 0 ? '' : ' loading="lazy"'}>
      <div class="slide-copy">
        <p class="kicker">${i === 0 ? 'New book' : 'By BJ Pickard'}</p>
        <h2>${esc(t.split(':')[0])}</h2>
        ${i === 0 ? `<p class="lede">${bookDesc[0]}</p>` : t.includes(':') ? `<p class="lede">${esc(t.split(':').slice(1).join(':').trim())}</p>` : ''}
        <p class="actions"><a class="btn" href="${href}" target="_blank" rel="noopener">${cta === 'Buy on Amazon' ? 'Buy Now' : cta}</a></p>
      </div>
    </div>
  </article>`).join('\n  ');

const home = `<section class="hero" data-carousel aria-roledescription="carousel" aria-label="Books by BJ Pickard">
  <div class="slides">
  ${slides}
  </div>
  <div class="hero-ctl wrap">
    <div class="dots" role="tablist" aria-label="Choose book">${books.map((_, i) => `<button type="button" role="tab" aria-label="Book ${i + 1}"${i === 0 ? ' class="on"' : ''}></button>`).join('')}</div>
    <div class="arrows"><button type="button" class="prev" aria-label="Previous book">&#8592;</button><button type="button" class="pause" aria-label="Pause slideshow">&#10074;&#10074;</button><button type="button" class="next" aria-label="Next book">&#8594;</button></div>
  </div>
</section>

<section class="books-sec" id="books"><div class="wrap block">
  <div class="sec-head"><h2 class="sec">Books</h2></div>
  <div class="book-feature">
    <img src="/assets/books/the-pick-is-in.jpg" alt="The Pick Is In: Ki-Jana to Caleb and the Making of the Modern NFL Draft, by BJ Pickard" width="320" height="483" loading="lazy">
    <div>
      <blockquote class="pull"><p>Christmas in April. That’s what the NFL Draft is to millions of football fans every year.</p><cite>The Pick Is In (book description)</cite></blockquote>
      <p>Since 1936, the Draft’s functional purpose has been to fairly allocate incoming talent from college football to professional teams. But over the last 30 years in particular, the NFL Draft has exploded from a clandestine meeting in a hotel ballroom to a multi-day annual touring event attended by hundreds of thousands of passionate football fans all waiting to hear four magical words: <em>The Pick Is In</em>.</p>
      <p>Combining meticulous research, insightful anecdotes, and an occasional bit of humor, award-winning sports writer BJ Pickard tells the story of how the modern NFL Draft was made. The conversations, the contexts, the steals, the busts - from Ki-Jana Carter to Caleb Williams and everything in between - The Pick Is In puts a spotlight on some of the most consequential prospects of the last 30 years to explain how an annual selection meeting became one of the biggest spectacles in sports.</p>
      <p><a class="btn" href="https://www.amazon.com/dp/B0DPR9TZFQ" target="_blank" rel="noopener">Buy Now</a></p>
    </div>
  </div>
  <h3 class="sub">More from BJ Pickard</h3>
  <ul class="shelf">
${books.slice(1).map(([t, img, href, cta]) => `    <li><a href="${href}" target="_blank" rel="noopener"><img src="/assets/books/${img}" alt="${escA(t)}" width="240" height="320" loading="lazy"><span class="bt">${esc(t)}</span><span class="cta">${cta} &rarr;</span></a></li>`).join('\n')}
  </ul>
  <p class="author-link"><a class="btn ghost" href="https://www.amazon.com/stores/BJ-Pickard/author/B09G3CG1HB" target="_blank" rel="noopener">See all books on Amazon</a></p>
</div></section>



<section class="wrap block" id="galleries">
  <div class="sec-head"><h2 class="sec">Galleries</h2><span class="hint">Choose an album to see every photo</span></div>
  <div class="album-cards">
${albums.map(al => `    <a class="album-card" href="/gallery/${al.id}/"><span class="ac-img"><img src="${al.cover || al.photos[0].thumb}" alt="" loading="lazy" decoding="async" width="1000" height="667"></span><span class="ac-t">${esc(al.title)}</span>${al.date ? `<span class="ac-d">${al.dateLabel || fmtAlbumDate(al.date)}</span>` : ''}<span class="ac-n">${al.photos.length} photos &rarr;</span></a>`).join('\n')}
  </div>
</section>

<section class="about-sec" id="about"><div class="wrap block">
  <div class="about">
    <img src="/assets/img/bj-pickard.jpg" alt="BJ Pickard" width="360" height="240" loading="lazy">
    <div>
      <h2 class="sec">About BJ Pickard</h2>
      <p>BJ Pickard is a veteran athletics administrator and executive in the sports industry. A graduate of the University of Wisconsin-Eau Claire (B.A.) and the University of Washington (M.Ed.), his career has included stops with the Philadelphia 76ers, Arena Football League (AFL), and Minnesota Intercollegiate Athletic Conference (MIAC). In 2018, Pickard was recognized by the College Sports Information Directors of America (CoSIDA) as the recipient of the Best in Nation award for Event Coverage at the record-setting Saint John’s University versus University of St. Thomas college football game at Target Field in St. Paul, Minnesota.</p>
      <p>Pickard currently serves as the Associate Commissioner of the MIAC (NCAA Division III), the Assistant Director of the National College Athlete Honor Society (Chi Alpha Sigma), and the Executive Director of Pick-6 Scouting. He also coaches girls' flag football and is a member of the Minnesota Vikings' Advisory Council for Women's Flag Football at the collegiate level.</p>
      <p class="social"><a class="btn ghost" href="https://www.amazon.com/stores/BJ-Pickard/author/B09G3CG1HB" target="_blank" rel="noopener">Amazon Author Page</a> <a class="btn ghost" href="https://www.linkedin.com/in/bjpickard/" target="_blank" rel="noopener">LinkedIn</a></p>
    </div>
  </div>
</div></section>`;
write('index.html', layout({
  title: 'Home | Pick-6 Scouting', desc: 'Pick-6 Scouting: NFL Draft analysis, scouting notes and books by BJ Pickard, including The Pick Is In.',
  canonical: '/', active: 'Home', body: home, ogImage: '/assets/books/the-pick-is-in.jpg', bodyClass: 'is-home'
}));

// ---- gallery album pages ----
for (const al of albums) {
  const body = `<section class="page-head album-head"><div class="wrap">
  <p class="crumb"><a href="/#galleries">&larr; All galleries</a></p>
  <h1>${esc(al.title)}</h1>
  ${al.date ? `<p class="album-date">${al.dateLabel || fmtAlbumDate(al.date)}</p>` : ''}
  <p class="byline">${al.photos.length} photos &middot; click any photo to open the viewer</p>
</div></section>
<section class="wrap album-page">
  <ul class="gallery">
${al.photos.map((ph, i) => { const cap = ph.caption || ''; const alt = cap || `${al.title}, photo ${i + 1}`; return `    <li><button type="button" data-full="${ph.full}" data-cap="${escA(cap)}"><img src="${ph.thumb}" alt="${escA(alt)}" loading="lazy" decoding="async" width="${ph.w}" height="${ph.h}">${cap ? `<span>${esc(cap)}</span>` : ''}</button></li>`; }).join('\n')}
  </ul>
</section>`;
  write(`gallery/${al.id}/index.html`, layout({ title: `${al.title} | Pick-6 Scouting`, desc: `${al.title}: photo gallery from Pick-6 Scouting.`, canonical: `/gallery/${al.id}/`, active: 'Gallery', body, ogImage: al.cover || al.photos[0].full, bodyClass: 'is-album' }));
}

// ---- sitemap / robots / 404 ----
const urls = ['/', ...albums.map(al => `/gallery/${al.id}/`)];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
write('404.html', layout({ title: 'Page not found | Pick-6 Scouting', desc: 'Page not found.', canonical: '/404.html', active: '', body: '<section class="wrap narrow notfound"><h1>Incomplete pass</h1><p>That page is out of bounds. Head back to the <a href="/">home page</a> .</p></section>' }));
console.log(`Built ${posts.length} posts.`);
