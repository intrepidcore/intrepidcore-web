// Contrôle du site servi (développement ou production) :
// chaque page du plan du site répond, aucun lien vide, chaque lien interne
// et chaque ancre existent, chaque page a un titre, une description et un aperçu.
// Usage : node scripts/verifier-site.mjs http://localhost:3000

const base = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const errors = [];
const pages = new Map();

async function get(path) {
  if (pages.has(path)) return pages.get(path);
  const res = await fetch(base + path, { redirect: "manual" });
  const html = res.status === 200 ? await res.text() : "";
  const page = { status: res.status, html };
  pages.set(path, page);
  return page;
}

const sitemap = await (await fetch(base + "/sitemap.xml")).text();
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
if (urls.length === 0) errors.push("plan du site vide");

for (const path of urls) {
  const { status, html } = await get(path);
  if (status !== 200) {
    errors.push(`${path} répond ${status}`);
    continue;
  }
  if (!/<title>[^<]+<\/title>/.test(html)) errors.push(`${path} sans titre`);
  if (!/<meta name="description"/.test(html)) errors.push(`${path} sans description`);
  if (!/<meta property="og:image"/.test(html)) errors.push(`${path} sans aperçu de partage`);
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) errors.push(`${path} n'a pas exactement un titre de niveau 1`);
  for (const [, href] of html.matchAll(/<a[^>]+href="([^"]*)"/g)) {
    if (href === "" || href === "#") errors.push(`${path} contient un lien vide`);
    else if (href.startsWith("/") && !href.startsWith("//")) {
      const [p, hash] = href.split("#");
      const target = await get(p || path);
      if (target.status >= 400) errors.push(`${path} : lien vers ${p} (${target.status})`);
      if (hash && target.status === 200 && !target.html.includes(`id="${hash}"`)) errors.push(`${path} : ancre #${hash} absente de ${p || path}`);
    } else if (href.startsWith("#") && !html.includes(`id="${href.slice(1)}"`)) {
      errors.push(`${path} : ancre ${href} absente`);
    }
  }
}

const notFound = await fetch(base + "/page-inexistante-controle");
if (notFound.status !== 404) errors.push(`une page inexistante répond ${notFound.status} au lieu de 404`);

console.log(`${urls.length} pages du plan du site, ${pages.size} adresses internes vérifiées.`);
if (errors.length) {
  console.error(errors.map((e) => "ÉCHEC " + e).join("\n"));
  process.exit(1);
}
console.log("Aucun défaut.");
