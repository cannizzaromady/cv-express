// Générateur du site CV & Lettre Express — aucune dépendance (Node 18+).
// Usage : node build.js   -> crée le dossier dist/ prêt à publier.
// Les pages d'exemples sont publiées progressivement : pagesAtLaunch au départ,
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
const dateFr = today.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
const U = (p) => cfg.siteUrl + '/' + p;
const hasLegal = Boolean(cfg.legalName && cfg.contactEmail);

const FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%231d3fd8'/%3E%3Cpath d='M20 16h18l8 8v24a2 2 0 0 1-2 2H20a2 2 0 0 1-2-2V18a2 2 0 0 1 2-2z' fill='%23fff'/%3E%3Cpath d='M24 30h16M24 36h16M24 42h10' stroke='%231d3fd8' stroke-width='3' stroke-linecap='round'/%3E%3C/svg%3E";

const CSS = `
:root{--ink:#0f172a;--text:#334155;--muted:#64748b;--line:#e2e8f0;--bg:#f8fafc;--brand:#1d3fd8;--brand-d:#1631a8;--soft:#eef2ff;--ok:#047857}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:var(--text);background:#fff;line-height:1.65;-webkit-font-smoothing:antialiased}
a{color:var(--brand)}img{max-width:100%}
.wrap{max-width:1040px;margin:0 auto;padding:0 20px}.narrow{max-width:760px}
h1,h2,h3{color:var(--ink);line-height:1.2;letter-spacing:-.02em}
h1{font-size:clamp(2rem,4.5vw,3rem);margin:0 0 14px}h2{font-size:clamp(1.4rem,2.6vw,1.9rem);margin:0 0 12px}h3{font-size:1.1rem;margin:0 0 6px}
.nav{position:sticky;top:0;z-index:10;background:rgba(255,255,255,.92);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
.nav .wrap{display:flex;align-items:center;justify-content:space-between;height:64px;gap:16px}
.logo{display:flex;align-items:center;gap:10px;font-weight:800;color:var(--ink);text-decoration:none}.logo img{width:30px;height:30px}
.links{display:flex;gap:22px;align-items:center}.links a{color:var(--text);text-decoration:none;font-weight:500;font-size:.95rem}
.links a:hover{color:var(--brand)}@media(max-width:760px){.links .hide-m{display:none}}
.btn{display:inline-flex;align-items:center;gap:8px;background:var(--brand);color:#fff!important;font-weight:700;padding:13px 22px;border-radius:10px;text-decoration:none;border:0;transition:background .15s}
.btn:hover{background:var(--brand-d)}.btn.sm{padding:9px 16px;font-size:.92rem}.btn.ghost{background:#fff;color:var(--brand)!important;border:1.5px solid var(--brand)}
.hero{background:linear-gradient(180deg,var(--soft),#fff);padding:64px 0 56px}
.hero .grid{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}@media(max-width:860px){.hero .grid{grid-template-columns:1fr}}
.eyebrow{display:inline-block;background:#fff;border:1px solid var(--line);color:var(--brand);font-weight:600;font-size:.85rem;padding:5px 12px;border-radius:999px;margin-bottom:16px}
.lead{font-size:1.15rem;color:var(--text);margin:0 0 26px}
.checks{list-style:none;padding:0;margin:22px 0 0;display:grid;gap:8px}.checks li{display:flex;gap:10px;align-items:flex-start}
.checks li:before{content:"";flex:0 0 20px;height:20px;margin-top:3px;border-radius:50%;background:var(--ok) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M5 10.5l3 3 7-7' fill='none' stroke='white' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/14px no-repeat}
.cta-row{display:flex;gap:12px;flex-wrap:wrap;align-items:center}.note{font-size:.9rem;color:var(--muted)}
.paper{background:#fff;border-radius:14px;box-shadow:0 24px 60px -20px rgba(15,23,42,.35),0 0 0 1px var(--line);padding:26px 26px 22px;font-size:.78rem;line-height:1.45;position:relative}
.paper .tag{position:absolute;top:-12px;right:16px;background:var(--ink);color:#fff;font-size:.7rem;font-weight:600;padding:4px 10px;border-radius:999px}
.paper .nm{font-size:1.25rem;font-weight:800;color:var(--ink)}.paper .ti{color:var(--brand);font-weight:700;margin:2px 0 4px}.paper .co{color:var(--muted)}
.paper h4{font-size:.68rem;letter-spacing:.08em;text-transform:uppercase;color:var(--brand);border-bottom:1.5px solid var(--brand);margin:12px 0 5px;padding-bottom:2px}
.paper ul{margin:0;padding-left:16px}.paper p{margin:0}
section{padding:64px 0}.alt{background:var(--bg);border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.center{text-align:center}.sub{color:var(--muted);max-width:620px;margin:0 auto 36px}
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}@media(max-width:760px){.steps{grid-template-columns:1fr}}
.card{background:#fff;border:1px solid var(--line);border-radius:14px;padding:22px}
.num{width:34px;height:34px;border-radius:10px;background:var(--soft);color:var(--brand);font-weight:800;display:flex;align-items:center;justify-content:center;margin-bottom:12px}
.prices{display:grid;grid-template-columns:1fr 1fr;gap:20px;max-width:760px;margin:0 auto}@media(max-width:700px){.prices{grid-template-columns:1fr}}
.price{position:relative}.price.best{border:2px solid var(--brand)}.badge{position:absolute;top:-12px;left:22px;background:var(--brand);color:#fff;font-size:.75rem;font-weight:700;padding:4px 10px;border-radius:999px}
.amount{font-size:2.4rem;font-weight:800;color:var(--ink);margin:6px 0 2px}.price ul{padding-left:0;list-style:none;margin:14px 0 20px}.price li{padding:5px 0;border-bottom:1px dashed var(--line)}
.trust{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}@media(max-width:860px){.trust{grid-template-columns:1fr 1fr}}
.trust .card{padding:18px}.trust strong{display:block;color:var(--ink);margin-bottom:4px}
details{background:#fff;border:1px solid var(--line);border-radius:12px;padding:16px 18px;margin:0 0 10px}summary{cursor:pointer;font-weight:700;color:var(--ink)}details p{margin:10px 0 0}
.examples{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:700px){.examples{grid-template-columns:1fr}}
.examples a{display:block;background:#fff;border:1px solid var(--line);border-radius:12px;padding:14px 16px;text-decoration:none;color:var(--ink);font-weight:600}
.examples a:hover{border-color:var(--brand)}.examples small{display:block;color:var(--muted);font-weight:500}
.crumb{font-size:.88rem;color:var(--muted);margin:28px 0 8px}.crumb a{color:var(--muted)}
.meta{color:var(--muted);font-size:.9rem;margin-bottom:24px}
.doc{background:#fff;border:1px solid var(--line);border-radius:14px;padding:24px 26px;margin:16px 0;box-shadow:0 10px 30px -18px rgba(15,23,42,.25)}
.doc h3{margin:0}.doc .t{color:var(--brand);font-weight:700;margin:2px 0 10px}
.doc h4{font-size:.78rem;letter-spacing:.07em;text-transform:uppercase;color:var(--brand);border-bottom:1.5px solid var(--brand);margin:16px 0 6px;padding-bottom:2px}
.doc p{margin:0 0 12px}.ph{background:#fef3c7;border-radius:4px;padding:0 3px}
.bad{list-style:none;padding:0}.bad li{padding:6px 0 6px 28px;position:relative}.bad li:before{content:"✕";position:absolute;left:4px;color:#dc2626;font-weight:800}
.tip{background:var(--soft);border-left:4px solid var(--brand);border-radius:8px;padding:14px 18px;margin:8px 0 0}
.box{background:var(--ink);color:#cbd5e1;border-radius:16px;padding:26px;margin:36px 0}.box h2{color:#fff;margin-bottom:6px}.box p{margin:0 0 16px}
footer{border-top:1px solid var(--line);padding:36px 0;color:var(--muted);font-size:.9rem;margin-top:40px}
footer .wrap{display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap}footer a{color:var(--muted);margin-right:16px}
.legal h2{font-size:1.2rem;margin-top:28px}`;

function layout({ title, desc, slug, body, jsonld }) {
  const url = U(slug ? slug + '/' : '');
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}"><link rel="icon" href="${FAVICON}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:locale" content="fr_FR">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : ''}
<style>${CSS}</style></head><body>
<header class="nav"><div class="wrap">
<a class="logo" href="${U('')}"><img src="${FAVICON}" alt="">${esc(cfg.siteName)}</a>
<nav class="links"><a class="hide-m" href="${U('')}#fonctionnement">Comment ça marche</a><a class="hide-m" href="${U('')}#tarifs">Tarifs</a><a class="hide-m" href="${U('')}#exemples">Exemples</a><a class="btn sm" href="${cfg.gumroadUrl}" rel="nofollow">Commander</a></nav>
</div></header>
${body}
<footer><div class="wrap"><div>© ${today.getFullYear()} ${esc(cfg.siteName)} · Paiement sécurisé par Gumroad</div>
<div>${hasLegal ? `<a href="${U('mentions-legales/')}">Mentions légales</a><a href="${U('confidentialite/')}">Confidentialité</a><a href="mailto:${esc(cfg.contactEmail)}">Contact</a>` : `<a href="${U('confidentialite/')}">Confidentialité</a>`}</div></div></footer>
</body></html>`;
}

const FAQ = [
  ['Combien de temps pour recevoir mon CV ?', `En général quelques minutes après l'envoi du formulaire, et toujours en moins de 24 h. Tu le reçois en PDF par e-mail.`],
  ['Comment est rédigé mon CV ?', `Il est rédigé avec l'aide d'une intelligence artificielle, uniquement à partir des informations que tu donnes : rien n'est inventé. Le texte est reformulé avec des verbes d'action, adapté à l'offre visée et mis en page sur une page A4.`],
  ['Et si quelque chose ne me convient pas ?', `Réponds simplement à l'e-mail de livraison en indiquant ce qu'il faut changer : la correction est gratuite.`],
  ['Le paiement est-il sécurisé ?', `Oui. Le paiement se fait sur Gumroad, une plateforme de vente en ligne spécialisée : carte bancaire, PayPal, Apple Pay ou Google Pay. Nous ne voyons jamais tes coordonnées bancaires.`],
  ['Que deviennent mes informations ?', `Elles servent uniquement à rédiger ton CV et ta lettre. Elles ne sont ni revendues ni utilisées pour de la publicité.`],
  ['Je n’ai pas d’expérience, ça marche quand même ?', `Oui. Projets scolaires, sport, bénévolat, babysitting : tout est valorisé comme une vraie expérience, sans rien inventer.`],
];

function cvMock() {
  return `<div class="paper" aria-label="Exemple de CV"><span class="tag">Exemple de rendu · profil fictif</span>
<div class="nm">Léa Martin</div><div class="ti">Alternance Assistante Marketing Digital</div><div class="co">Cergy · lea.martin@mail.com · 06 00 00 00 00</div>
<h4>Profil</h4><p>Étudiante en BTS Communication, à l'aise avec les réseaux sociaux et la création de contenu. Je recherche une alternance pour développer la visibilité en ligne d'une marque.</p>
<h4>Expériences</h4><ul><li><b>Community manager bénévole</b> — Club de handball de Cergy · depuis 2024<br>Gestion du compte Instagram (1 200 abonnés), création de visuels et de vidéos</li><li><b>Vendeuse</b> — Zara · été 2025<br>Conseil client, mise en rayon, encaissement</li></ul>
<h4>Compétences</h4><p>Canva · CapCut · Instagram · TikTok · Excel · Travail en équipe</p>
<h4>Formation</h4><p>BTS Communication — Lycée Galilée, Cergy (2025-2027)</p></div>`;
}

function homePage() {
  const jsonld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
  const body = `
<section class="hero"><div class="wrap grid"><div>
<span class="eyebrow">Alternance · Stage · Job étudiant · Premier emploi</span>
<h1>Ton CV et ta lettre de motivation, prêts à envoyer.</h1>
<p class="lead">Tu remplis un court formulaire, on rédige un CV clair d'une page et une lettre adaptée à l'offre que tu vises. Livré en PDF par e-mail.</p>
<div class="cta-row"><a class="btn" href="${cfg.gumroadUrl}" rel="nofollow">Commander mon CV — dès ${esc(cfg.priceCv)}</a><a class="btn ghost" href="#exemples">Voir des exemples</a></div>
<ul class="checks"><li>Livré en quelques minutes, toujours en moins de 24 h</li><li>Adapté aux mots-clés de l'annonce</li><li>Correction gratuite si une info est à changer</li></ul>
</div><div>${cvMock()}</div></div></section>

<section id="fonctionnement"><div class="wrap center"><h2>Comment ça marche</h2><p class="sub">Trois étapes, environ cinq minutes de ton côté.</p>
<div class="steps" style="text-align:left">
<div class="card"><div class="num">1</div><h3>Tu choisis ta formule</h3><p>CV seul ou CV + lettre de motivation. Paiement sécurisé sur Gumroad.</p></div>
<div class="card"><div class="num">2</div><h3>Tu remplis le formulaire</h3><p>Ta formation, tes expériences, le poste visé. Tu peux coller l'annonce pour un document sur mesure.</p></div>
<div class="card"><div class="num">3</div><h3>Tu reçois ton PDF</h3><p>Par e-mail, prêt à envoyer. Une info à changer ? Tu réponds à l'e-mail, on corrige.</p></div>
</div></div></section>

<section id="tarifs" class="alt"><div class="wrap center"><h2>Tarifs simples</h2><p class="sub">Un paiement unique, sans abonnement.</p>
<div class="prices" style="text-align:left">
<div class="card price"><h3>CV seul</h3><div class="amount">${esc(cfg.priceCv)}</div><p class="note">Pour mettre ton CV à niveau</p>
<ul><li>CV d'une page, mise en page moderne</li><li>Expériences reformulées avec des verbes d'action</li><li>Adapté au poste que tu vises</li><li>Correction gratuite</li></ul>
<a class="btn ghost" style="width:100%;justify-content:center" href="${cfg.gumroadUrl}" rel="nofollow">Choisir le CV seul</a></div>
<div class="card price best"><span class="badge">Recommandé</span><h3>CV + lettre de motivation</h3><div class="amount">${esc(cfg.priceFull)}</div><p class="note">Pour une candidature complète</p>
<ul><li>Tout le contenu du CV seul</li><li>Lettre écrite pour l'entreprise visée</li><li>Structure vous / moi / nous, moins de 300 mots</li><li>Correction gratuite</li></ul>
<a class="btn" style="width:100%;justify-content:center" href="${cfg.gumroadUrl}" rel="nofollow">Choisir CV + lettre</a></div>
</div></div></section>

<section><div class="wrap"><div class="trust">
<div class="card"><strong>Rien n'est inventé</strong>Seules tes vraies infos sont utilisées, reformulées pour mieux te présenter.</div>
<div class="card"><strong>Paiement sécurisé</strong>Via Gumroad : carte, PayPal, Apple Pay, Google Pay.</div>
<div class="card"><strong>Correction gratuite</strong>Une erreur ou une info à changer ? On corrige sans frais.</div>
<div class="card"><strong>Données protégées</strong>Utilisées uniquement pour ton CV, jamais revendues.</div>
</div></div></section>

<section id="exemples" class="alt"><div class="wrap"><h2 class="center">Exemples gratuits de CV et de lettres</h2><p class="sub center">Des modèles concrets par situation, avec les erreurs à éviter. Nouveaux exemples chaque semaine.</p>
<div class="examples">${live.map((p) => `<a href="${U(p.slug + '/')}">${esc(p.title)}<small>${p.kind === 'cv' ? 'Exemple de CV' : 'Exemple de lettre'}</small></a>`).join('')}</div></div></section>

<section id="faq"><div class="wrap narrow"><h2 class="center">Questions fréquentes</h2>
${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}
<div class="box center"><h2>Prêt à postuler ?</h2><p>Ton CV et ta lettre adaptés à l'offre, livrés en PDF.</p><a class="btn" href="${cfg.gumroadUrl}" rel="nofollow">Commander — dès ${esc(cfg.priceCv)}</a></div>
</div></section>`;
  return layout({
    title: `${cfg.siteName} — CV et lettre de motivation sur mesure pour étudiants`,
    desc: `CV et lettre de motivation rédigés à partir de tes infos et adaptés à l'offre visée. Alternance, stage, job étudiant. Livré en PDF, dès ${cfg.priceCv}.`,
    slug: '', body, jsonld,
  });
}

const ph = (s) => esc(s).replace(/\[([^\]]+)\]/g, '<span class="ph">[$1]</span>');

function box() {
  return `<div class="box"><h2>Pas le temps d'adapter l'exemple ?</h2><p>On rédige ton CV (${esc(cfg.priceCv)}) ou ton CV + ta lettre (${esc(cfg.priceFull)}) à partir de tes infos, adaptés à l'offre que tu vises. Livré en PDF, correction gratuite.</p>
<a class="btn" href="${cfg.gumroadUrl}" rel="nofollow">Commander mon CV</a></div>`;
}

function related(p) {
  const others = live.filter((o) => o.slug !== p.slug).slice(0, 6);
  return `<h2>Autres exemples</h2><div class="examples">${others.map((o) => `<a href="${U(o.slug + '/')}">${esc(o.title)}</a>`).join('')}</div>`;
}

function articleHead(p) {
  return `<div class="crumb"><a href="${U('')}">Accueil</a> › <a href="${U('')}#exemples">Exemples</a> › ${p.kind === 'cv' ? 'CV' : 'Lettre de motivation'}</div>
<h1>${esc(p.title)}</h1><div class="meta">Mis à jour le ${dateFr} · Lecture 3 min</div>`;
}

function cvPage(p) {
  return `<main class="wrap narrow">${articleHead(p)}
<p class="lead">Un exemple concret pour ${esc(p.target)}, les erreurs à éviter et un conseil pour faire la différence.</p>
<h2>L'exemple de CV</h2>
<div class="doc"><h3>Prénom NOM</h3><div class="t">${esc(p.headline)}</div>
<div class="note">Ville · 06 xx xx xx xx · prenom.nom@mail.com</div>
<h4>Profil</h4><p>${esc(p.accroche)}</p>
<h4>Expériences et projets</h4><ul>${p.experience.map((e) => `<li>${esc(e)}</li>`).join('')}</ul>
<h4>Compétences</h4><ul>${p.skills.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>
<h2>Les erreurs à éviter</h2><ul class="bad">${p.mistakes.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
<h2>Le conseil qui fait la différence</h2><p class="tip">${esc(p.tip)}</p>
${box()}${related(p)}</main>`;
}

function letterPage(p) {
  return `<main class="wrap narrow">${articleHead(p)}
<p class="lead">Une structure prête à remplir pour ${esc(p.target)}. Remplace les passages surlignés par tes infos.</p>
<h2>L'exemple de lettre</h2>
<div class="doc"><p>Madame, Monsieur,</p><p>${ph(p.opening)}</p><p>${ph(p.body)}</p><p>${ph(p.closing)}</p>
<p>Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.</p><p>Prénom NOM</p></div>
<h2>Les erreurs à éviter</h2><ul class="bad">${p.mistakes.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
<h2>Le conseil qui fait la différence</h2><p class="tip">${esc(p.tip)}</p>
${box()}${related(p)}</main>`;
}

function desc(p) {
  return p.kind === 'cv'
    ? `${p.title} : modèle gratuit, erreurs à éviter et conseil pour ${p.target}.`.slice(0, 158)
    : `${p.title} : structure prête à remplir et erreurs à éviter pour ${p.target}.`.slice(0, 158);
}

function privacyPage() {
  return `<main class="wrap narrow legal"><div class="crumb"><a href="${U('')}">Accueil</a> › Confidentialité</div>
<h1>Politique de confidentialité</h1><div class="meta">Mise à jour le ${dateFr}</div>
<h2>Quelles données ?</h2><p>Les informations que tu saisis dans le formulaire de commande (nom, prénom, e-mail, téléphone facultatif, ville, formation, expériences, compétences, poste visé) ainsi que l'e-mail utilisé lors de l'achat.</p>
<h2>Pour quoi faire ?</h2><p>Uniquement pour rédiger et t'envoyer ton CV et ta lettre de motivation, et pour traiter une éventuelle demande de correction. Elles ne sont ni revendues, ni utilisées à des fins publicitaires.</p>
<h2>Qui les traite ?</h2><p>Le paiement est géré par Gumroad. Le formulaire est hébergé par Tally. La rédaction est assistée par un service d'intelligence artificielle (API Claude d'Anthropic), et l'envoi se fait par e-mail via Google. Ces prestataires ne reçoivent que les données nécessaires à leur rôle.</p>
<h2>Combien de temps ?</h2><p>Le temps de traiter ta commande et une éventuelle correction, puis au maximum 12 mois.</p>
<h2>Tes droits</h2><p>Tu peux demander l'accès, la correction ou la suppression de tes données${hasLegal ? ` en écrivant à <a href="mailto:${esc(cfg.contactEmail)}">${esc(cfg.contactEmail)}</a>` : ` en répondant à l'e-mail de livraison`}. Tu peux aussi saisir la CNIL (cnil.fr).</p></main>`;
}

function legalPage() {
  return `<main class="wrap narrow legal"><div class="crumb"><a href="${U('')}">Accueil</a> › Mentions légales</div>
<h1>Mentions légales</h1>
<h2>Éditeur du site</h2><p>${esc(cfg.legalName)}, entrepreneur individuel${cfg.siret ? ` — SIRET ${esc(cfg.siret)}` : ''}.<br>Contact : <a href="mailto:${esc(cfg.contactEmail)}">${esc(cfg.contactEmail)}</a></p>
<h2>Hébergement</h2><p>GitHub Pages — GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis.</p>
<h2>Vente</h2><p>Les commandes et paiements sont traités par Gumroad, Inc., qui agit en tant que vendeur légal (merchant of record) et gère la TVA.</p>
<h2>Propriété</h2><p>Les textes et exemples de ce site sont fournis à titre indicatif. Leur reproduction à des fins commerciales n'est pas autorisée.</p></main>`;
}

// --- Build ---
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
const write = (rel, html) => { const d = path.join(DIST, rel); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'index.html'), html); };

write('', homePage());
for (const p of live) {
  const jsonld = { '@context': 'https://schema.org', '@type': 'Article', headline: p.title, dateModified: ymd, inLanguage: 'fr-FR' };
  write(p.slug, layout({ title: `${p.title} | ${cfg.siteName}`, desc: desc(p), slug: p.slug, body: p.kind === 'cv' ? cvPage(p) : letterPage(p), jsonld }));
}
write('confidentialite', layout({ title: `Confidentialité | ${cfg.siteName}`, desc: 'Politique de confidentialité.', slug: 'confidentialite', body: privacyPage() }));
if (hasLegal) write('mentions-legales', layout({ title: `Mentions légales | ${cfg.siteName}`, desc: 'Mentions légales.', slug: 'mentions-legales', body: legalPage() }));

const urls = ['', ...live.map((p) => p.slug + '/')];
fs.writeFileSync(path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map((u) => `<url><loc>${U(u)}</loc><lastmod>${ymd}</lastmod></url>`).join('\n') + '\n</urlset>\n');
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${U('sitemap.xml')}\n`);
fs.writeFileSync(path.join(DIST, '.nojekyll'), '');

console.log(`Site généré : ${live.length}/${pages.length} pages d'exemples (semaine ${weeks})${hasLegal ? ' + mentions légales' : ''}.`);
