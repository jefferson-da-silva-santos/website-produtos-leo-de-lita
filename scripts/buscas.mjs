/*
 * Páginas para buscas genéricas ("óculos de grau em Limoeiro"). Roda depois do build e antes do seo.mjs.
 * Os textos e as cores ficam em buscas.json; cada página vira dist/<slug>/index.html, em HTML puro.
 * Para criar outra página, copie um item de "pages" no JSON. Só publique o que a empresa faz de verdade.
 */
import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';

const DIST = 'dist';
const data = JSON.parse(await readFile('buscas.json', 'utf8'));
const SITE = JSON.parse(await readFile('site.json', 'utf8')).url.replace(/\/$/, '');
const { theme: t, business: b, pages } = data;

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

/* Fotos de public/ já estão em dist/; as de src/ são copiadas com nome fixo. */
const asset = async (file) => {
  if (file.startsWith('/')) return file;
  const out = `/fotos/${basename(file)}`;
  await mkdir(join(DIST, 'fotos'), { recursive: true });
  await copyFile(file, join(DIST, out));
  return out;
};

/* As mesmas fontes do site: as que o build gerou ou o endereço do Google Fonts. */
let fontCss = '';
if (t.fontFiles) {
  const css = (await Promise.all((await readdir(join(DIST, 'assets'))).filter((f) => f.endsWith('.css')).map((f) => readFile(join(DIST, 'assets', f), 'utf8')))).join('');
  fontCss = [...new Set(css.match(/@font-face\s*\{[^}]*\}/g) ?? [])]
    .filter((f) => t.fontFiles.some((name) => f.includes(name)) && /-latin-\d|-latin-w/.test(f))
    .map((f) => f.replace(/url\(\.\//g, 'url(/assets/'))
    .join('');
  if (!fontCss) throw new Error('Buscas: fontes do site não encontradas em dist/assets.');
}
const fontLink = t.fontUrl
  ? `<link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin /><link rel="stylesheet" href="${esc(t.fontUrl)}" />`
  : '';

const css = `${fontCss}
*{box-sizing:border-box;margin:0}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
body{background:${t.bg};color:${t.text};font:400 1.0625rem/1.7 ${t.body};-webkit-font-smoothing:antialiased}
img{display:block;max-width:100%;height:auto}
a{color:inherit;text-decoration:none}
:focus-visible{outline:3px solid ${t.accent};outline-offset:3px}
.w{width:min(1120px,100% - 40px);margin-inline:auto}
h1,h2,h3{font-family:${t.head};font-weight:${t.headWeight};line-height:1.12;text-wrap:balance;letter-spacing:${t.tracking ?? '-.01em'}}
h1{font-size:clamp(2.2rem,1.5rem + 3vw,3.6rem)}
h2{font-size:clamp(1.6rem,1.3rem + 1.3vw,2.2rem);margin-bottom:.7em}
p+p{margin-top:.9em}
.top{background:${t.bar};color:${t.barText}}
.top .w{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:76px}
.top img{height:${t.logoHeight ?? 44}px;width:auto}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:.6em 1.5em;border-radius:${t.radiusBtn};background:${t.accent};color:${t.onAccent};font-weight:600;line-height:1.2;text-align:center;transition:transform .2s,filter .2s}
.btn:hover{transform:translateY(-2px);filter:brightness(1.06)}
.top .btn{background:${t.barBtn ?? t.accent};color:${t.barBtnText ?? t.onAccent};min-height:44px;font-size:.95rem;padding-inline:1.2em;white-space:nowrap}
.alt{background:none;color:inherit;box-shadow:inset 0 0 0 1.5px currentColor}
.crumb{font-size:.9rem;color:${t.muted};padding-top:28px}
.crumb a:hover,.foot a:hover{color:${t.link}}
.hero{display:grid;gap:36px;padding-block:28px 72px;align-items:center}
.hero p{font-size:1.18rem;margin-top:1.1em;max-width:52ch}
.acts{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}
.pic{background:${t.soft};border-radius:${t.radius};overflow:hidden}
.pic img{width:100%;aspect-ratio:${t.ratio ?? '4/5'};object-fit:cover}
.pic.whole img{object-fit:contain;padding:28px}
.sec{padding-block:0 60px;display:grid;gap:8px}
.sec ul{padding:0;list-style:none;display:grid;gap:12px;margin-top:1.1em}
.sec li{padding:16px 20px;background:${t.soft};border-radius:calc(${t.radius}*.6)}
.sec li b{display:block;font-weight:600}
.txt{max-width:66ch}
.faq{background:${t.soft};padding-block:64px}
details{border-top:1px solid ${t.line};padding-block:18px}
details:last-child{border-bottom:1px solid ${t.line}}
summary{cursor:pointer;font-weight:600;list-style:none;display:flex;justify-content:space-between;gap:20px}
summary::-webkit-details-marker{display:none}
summary::after{content:"+";font-size:1.5rem;line-height:1;color:${t.link}}
details[open] summary::after{content:"\\2212"}
details p{margin-top:10px;max-width:66ch}
.more{padding-block:64px}
.cards{display:grid;gap:16px}
.card{display:grid;grid-template-columns:96px 1fr;gap:18px;align-items:center;background:${t.soft};border-radius:${t.radius};padding:14px;transition:transform .2s}
.card:hover{transform:translateY(-3px)}
.card img{width:96px;height:96px;object-fit:cover;border-radius:calc(${t.radius}*.6)}
.card b{font-weight:600;line-height:1.35}
.foot{background:${t.bar};color:${t.barText};padding-block:48px}
.foot .w{display:grid;gap:28px}
.foot img{height:${(t.logoHeight ?? 44) + 12}px;width:auto;margin-bottom:14px}
.foot address{font-style:normal;display:grid;gap:4px}
.foot nav{display:grid;gap:8px;align-content:start}
@media(min-width:820px){.hero{grid-template-columns:1.15fr .85fr;gap:64px;padding-block:40px 96px}.pair{grid-template-columns:1fr 1.6fr;gap:48px}.sec{padding-bottom:84px}.sec ul{grid-template-columns:1fr 1fr}.cards{grid-template-columns:repeat(auto-fit,minmax(300px,1fr))}.foot .w{grid-template-columns:1.4fr 1fr 1fr}}
@media(max-width:430px){.top .btn{white-space:normal}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}`;

const logo = await asset(t.logo);
const card = async (p) =>
  `<a class="card" href="/${p.slug}/"><img src="${await asset(p.image.src)}" alt="" width="96" height="96" loading="lazy" /><b>${esc(p.short)}</b></a>`;
const wa = (msg) => (b.whatsapp ? `https://wa.me/${b.whatsapp}?text=${encodeURIComponent(msg)}` : b.fallbackUrl);
const ext = 'target="_blank" rel="noopener noreferrer"';

for (const p of pages) {
  if (p.title.length > 60 || p.description.length > 155) throw new Error(`Buscas: título ou descrição longos em ${p.slug} (${p.title.length}/${p.description.length}).`);
  const url = `${SITE}/${p.slug}/`;
  const image = await asset(p.image.src);
  const others = await Promise.all(pages.filter((x) => x !== p).map(card));
  const cta = esc(p.cta ?? b.cta);
  const href = esc(wa(p.message ?? `Olá! Vi a página "${p.short}" no site.`));
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebPage', '@id': url, url, name: p.title, description: p.description, inLanguage: 'pt-BR', primaryImageOfPage: SITE + image, about: { '@id': `${SITE}/#negocio` } },
      { '@type': b.type, '@id': `${SITE}/#negocio`, name: b.name, url: `${SITE}/`, image: SITE + image, ...(b.telephone && { telephone: b.telephone }), ...(b.address && { address: { '@type': 'PostalAddress', ...b.address, addressCountry: 'BR' } }), ...(b.sameAs && { sameAs: b.sameAs }) },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE}/` }, { '@type': 'ListItem', position: 2, name: p.short, item: url }] },
      { '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    ],
  };
  const sections = p.sections
    .map((s) => `<section class="w sec pair"><h2>${esc(s.h)}</h2><div class="txt">${(s.p ?? []).map((x) => `<p>${esc(x)}</p>`).join('')}${s.list ? `<ul>${s.list.map(([h, x]) => `<li><b>${esc(h)}</b>${esc(x)}</li>`).join('')}</ul>` : ''}</div></section>`)
    .join('\n');
  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}" />
<meta name="robots" content="index, follow, max-image-preview:large" />
<link rel="canonical" href="${url}" />
<meta name="theme-color" content="${t.bar}" />
<meta property="og:type" content="website" />
<meta property="og:locale" content="pt_BR" />
<meta property="og:site_name" content="${esc(b.name)}" />
<meta property="og:title" content="${esc(p.title)}" />
<meta property="og:description" content="${esc(p.description)}" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="${SITE}${image}" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" href="${t.icon}" />
${fontLink}
<style>${css}</style>
${ld(graph)}
</head>
<body>
<header class="top"><div class="w"><a href="/" aria-label="${esc(b.name)}, início"><img src="${logo}" alt="${esc(b.name)}" height="${t.logoHeight ?? 44}" /></a><a class="btn" href="${href}" ${ext}>${esc(b.ctaShort)}</a></div></header>
<main>
<nav class="w crumb" aria-label="Você está em"><a href="/">Início</a> / ${esc(p.short)}</nav>
<div class="w hero"><div><h1>${esc(p.h1)}</h1><p>${esc(p.lead)}</p><div class="acts"><a class="btn" href="${href}" ${ext}>${cta}</a><a class="btn alt" href="/">${esc(b.homeLabel)}</a></div></div><div class="pic${p.image.whole ? ' whole' : ''}"><img src="${image}" alt="${esc(p.image.alt)}" width="${p.image.w}" height="${p.image.h}" fetchpriority="high" /></div></div>
${sections}
<section class="faq"><div class="w"><h2>Dúvidas comuns</h2>${p.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></section>
${others.length ? `<section class="w more"><h2>Veja também</h2><div class="cards">${others.join('')}</div></section>` : ''}
</main>
<footer class="foot"><div class="w"><div><img src="${logo}" alt="" loading="lazy" /><p>${esc(b.tagline)}</p></div><address>${b.lines.map((l) => `<span>${esc(l)}</span>`).join('')}${b.links.map(([label, to]) => `<a href="${esc(to)}" ${ext}>${esc(label)}</a>`).join('')}</address><nav aria-label="Páginas"><a href="/">Página inicial</a>${pages.map((x) => `<a href="/${x.slug}/">${esc(x.short)}</a>`).join('')}</nav></div></footer>
</body>
</html>
`;
  const file = join(DIST, p.slug, 'index.html');
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}
console.log(`Buscas: ${pages.length} páginas prontas.`);
