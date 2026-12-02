// Générateur du site CV & Lettre Express — aucune dépendance (Node 18+).
// Usage : node build.js   -> crée le dossier dist/ prêt à publier.
// Les pages sont publiées progressivement : pagesAtLaunch au départ,
// puis newPagesPerWeek de plus chaque semaine (le robot GitHub reconstruit le site chaque lundi).

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'config.json'), 'utf8'));
const pages = JSON.parse(fs.readFileSync(path.join(ROOT, 'pages.json'), 'utf8'));

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const today = new Date();
const weeks = Math.max(0, Math.floor((today - new Date(cfg.startDate)) / (7 * 864e5)));
const live = pages.slice(0, cfg.pagesAtLaunch + cfg.newPagesPerWeek * weeks);
const ymd = today.toISOString().slice(0, 10);

const CSS = `
*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#1f2937;background:#f7f7fb;line-height:1.6}
a{color:#1e3a8a}header,main,footer{max-width:760px;margin:0 auto;padding:0 20px}
header{padding-top:22px;font-weight:800}header a{text-decoration:none;color:#0e111e}
h1{font-size:1.9rem;line-height:1.25;margin:18px 0 8px}h2{font-size:1.25rem;margin-top:32px}
.lead{color:#4b5563}.card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:18px 20px;margin:16px 0}
.cv h3{margin:0;font-size:1.15rem}.cv .t{color:#1e3a8a;font-weight:600;margin:2px 0 10px}
.cv h4{font-size:.8rem;letter-spacing:.06em;text-transform:uppercase;color:#1e3a8a;border-bottom:1.5px solid #1e3a8a;margin:14px 0 6px;padding-bottom:2px}
.letter p{margin:0 0 12px}.ph{background:#fff7d6;border-radius:4px;padding:0 3px}
.cta{background:#0e111e;color:#fff;border-radius:16px;padding:22px;margin:26px 0}.cta h2{margin:0 0 6px;color:#ffc400}
.cta p{margin:0 0 14px;color:#d1d5db}.btn{display:inline-block;background:#ffc400;color:#0e111e;font-weight:800;padding:12px 20px;border-radius:999px;text-decoration:none}
ul{padding-left:20px}li{margin:4px 0}.bad li::marker{content:"✗  ";color:#dc2626}
.list a{display:block;padding:12px 0;border-bottom:1px solid #e5e7eb;text-decoration:none;font-weight:600}
footer{color:#6b7280;font-size:.85rem;padding-bottom:40px;margin-top:40px}`;

function layout({ title, desc, slug, body }) {
  const url = cfg.siteUrl + '/' + (slug ? slug + '/' : '');
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}"><meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="article">
<style>${CSS}</style></head><body>
<header><a href="${cfg.siteUrl}/">📄 ${esc(cfg.siteName)}</a></header>
<main>${body}</main>
<footer>Exemples gratuits, à adapter à ta situation. Service personnalisé proposé par ${esc(cfg.siteName)}.</footer>
</body></html>`;
}

function cta(variant) {
  const text = variant === 'top'
    ? `Pas le temps d'adapter l'exemple ? On rédige ton CV sur mesure à partir de tes infos, livré en PDF.`
    : `CV seul ${cfg.priceCv}, ou CV + lettre de motivation adaptés à l'offre que tu vises pour ${cfg.priceFull}. Livré en PDF par e-mail, correction gratuite si besoin.`;
  return `<div class="cta"><h2>Ton CV prêt à envoyer</h2><p>${text}</p>
<a class="btn" href="${cfg.gumroadUrl}" rel="nofollow">Je veux mon CV →</a></div>`;
}

const ph = (s) => esc(s).replace(/\[([^\]]+)\]/g, '<span class="ph">[$1]</span>');

function cvPage(p) {
  return `<h1>${esc(p.title)}</h1>
<p class="lead">Un exemple concret pour ${esc(p.target)}, les erreurs à éviter et un conseil de recruteur.</p>
${cta('top')}
<h2>L'exemple de CV</h2>
<div class="card cv"><h3>Prénom NOM</h3><div class="t">${esc(p.headline)}</div>
<div>Ville · 06 xx xx xx xx · prenom.nom@mail.com</div>
<h4>Profil</h4><p>${esc(p.accroche)}</p>
<h4>Expériences et projets</h4><ul>${p.experience.map((e) => `<li>${esc(e)}</li>`).join('')}</ul>
<h4>Compétences</h4><ul>${p.skills.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>
<h2>Les erreurs à éviter</h2><ul class="bad">${p.mistakes.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
<h2>Le conseil qui fait la différence</h2><p>${esc(p.tip)}</p>
${cta('bottom')}${related(p)}`;
}

function letterPage(p) {
  return `<h1>${esc(p.title)}</h1>
<p class="lead">Une structure prête à remplir pour ${esc(p.target)}. Remplace les passages surlignés par tes infos.</p>
${cta('top')}
<h2>L'exemple de lettre</h2>
<div class="card letter"><p>Madame, Monsieur,</p><p>${ph(p.opening)}</p><p>${ph(p.body)}</p><p>${ph(p.closing)}</p>
<p>Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.</p><p>Prénom NOM</p></div>
<h2>Les erreurs à éviter</h2><ul class="bad">${p.mistakes.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
<h2>Le conseil qui fait la différence</h2><p>${esc(p.tip)}</p>
${cta('bottom')}${related(p)}`;
}

function related(p) {
  const others = live.filter((o) => o.slug !== p.slug).slice(0, 5);
  return `<h2>Autres exemples</h2><div class="list">${others
    .map((o) => `<a href="${cfg.siteUrl}/${o.slug}/">${esc(o.title)}</a>`).join('')}</div>`;
}

function desc(p) {
  return p.kind === 'cv'
    ? `${p.title} : modèle gratuit, erreurs à éviter et conseil de recruteur pour ${p.target}.`.slice(0, 158)
    : `${p.title} : structure prête à remplir et erreurs à éviter pour ${p.target}.`.slice(0, 158);
}

// --- Build ---
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

for (const p of live) {
  const dir = path.join(DIST, p.slug);
  fs.mkdirSync(dir, { recursive: true });
  const body = p.kind === 'cv' ? cvPage(p) : letterPage(p);
  fs.writeFileSync(path.join(dir, 'index.html'), layout({ title: p.title, desc: desc(p), slug: p.slug, body }));
}

const home = `<h1>Exemples de CV et lettres de motivation pour étudiants</h1>
<p class="lead">Alternance, stage, job étudiant, premier emploi : des exemples gratuits et concrets, mis à jour chaque semaine.</p>
${cta('top')}<div class="list">${live.map((p) => `<a href="${cfg.siteUrl}/${p.slug}/">${esc(p.title)}</a>`).join('')}</div>`;
fs.writeFileSync(path.join(DIST, 'index.html'), layout({
  title: `${cfg.siteName} — exemples de CV et lettres de motivation pour étudiants`,
  desc: 'Exemples gratuits de CV et lettres de motivation pour alternance, stage, job étudiant et premier emploi.',
  slug: '', body: home,
}));

const urls = ['', ...live.map((p) => p.slug + '/')];
fs.writeFileSync(path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map((u) => `<url><loc>${cfg.siteUrl}/${u}</loc><lastmod>${ymd}</lastmod></url>`).join('\n') + '\n</urlset>\n');
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${cfg.siteUrl}/sitemap.xml\n`);
fs.writeFileSync(path.join(DIST, '.nojekyll'), '');

console.log(`Site généré : ${live.length}/${pages.length} pages publiées (semaine ${weeks}).`);
