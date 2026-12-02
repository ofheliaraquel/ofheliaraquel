#!/usr/bin/env node
/*
 * Gera as páginas estáticas do site, uma por idioma, com todo o texto já no HTML.
 * Assim qualquer buscador (Google, Bing, DuckDuckGo, crawlers de IA) e as prévias
 * de LinkedIn/WhatsApp leem o conteúdo sem precisar rodar JavaScript.
 *
 * Fonte dos textos: o objeto T em site.js. Fonte do layout: _build/template.html.
 * Uso, na raiz do repositório:  node _build/build.js
 * Saída: index.html (pt), en/index.html, es/index.html, sitemap.xml
 * Sem dependências: só Node.js.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT_DIR = path.join(__dirname, "..");
const SITE = "https://ofhs.com.br/";
const TODAY = new Date().toISOString().slice(0, 10);

// Load the text data and the HTML helpers from site.js (everything before render(), which needs a browser)
const siteJs = fs.readFileSync(path.join(ROOT_DIR, "site.js"), "utf8");
const dataPart = siteJs.slice(0, siteJs.indexOf("function render(){"));
const ctx = {};
vm.createContext(ctx);
vm.runInContext(dataPart + "\nthis.T=T; this.chapterHTML=chapterHTML; this.setLang=function(l){ lang=l; };", ctx);
const { T, chapterHTML } = ctx;

const LANGS = {
  pt: {
    dir: "", htmlLang: "pt-BR", ogLocale: "pt_BR",
    title: "Raquel Lemos · Produto e Tecnologia",
    description: "Raquel Lemos, executiva de Produto e Tecnologia (CPTO e CPO). Estratégia de produto, engenharia, design e IA aplicada: liderou 140 pessoas e 7 áreas, reportando ao CEO, e passou por duas aquisições.",
    ogDescription: "Executiva de Produto e Tecnologia (CPTO e CPO). Estratégia de produto, engenharia, design e IA aplicada.",
    jobTitle: "Executiva de Produto e Tecnologia (CPTO)",
    alt: "Retrato de Raquel Lemos em preto e branco, com o batom vermelho em cor",
    ogAlt: "Retrato de Raquel Lemos",
    aNav: "Seções", aLang: "Idioma",
  },
  en: {
    dir: "en/", htmlLang: "en", ogLocale: "en_US",
    title: "Raquel Lemos · Product and Technology",
    description: "Raquel Lemos, Product and Technology executive (CPTO and CPO). Product strategy, engineering, design and applied AI: led 140 people across 7 areas, reporting to the CEO, through two acquisitions.",
    ogDescription: "Product and Technology executive (CPTO and CPO). Product strategy, engineering, design and applied AI.",
    jobTitle: "Product and Technology Executive (CPTO)",
    alt: "Black and white portrait of Raquel Lemos, with her red lipstick in colour",
    ogAlt: "Portrait of Raquel Lemos",
    aNav: "Sections", aLang: "Language",
  },
  es: {
    dir: "es/", htmlLang: "es", ogLocale: "es_ES",
    title: "Raquel Lemos · Producto y Tecnología",
    description: "Raquel Lemos, ejecutiva de Producto y Tecnología (CPTO y CPO). Estrategia de producto, ingeniería, diseño e IA aplicada: lideró a 140 personas y 7 áreas, reportando al CEO, y pasó por dos adquisiciones.",
    ogDescription: "Ejecutiva de Producto y Tecnología (CPTO y CPO). Estrategia de producto, ingeniería, diseño e IA aplicada.",
    jobTitle: "Ejecutiva de Producto y Tecnología (CPTO)",
    alt: "Retrato de Raquel Lemos en blanco y negro, con el labial rojo en color",
    ogAlt: "Retrato de Raquel Lemos",
    aNav: "Secciones", aLang: "Idioma",
  },
};

const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
  "font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; " +
  "base-uri 'none'; form-action 'none'; object-src 'none'; upgrade-insecure-requests";
const FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%23F1ECE3'/%3E%3Ccircle cx='16' cy='16' r='7' fill='%23C8321F'/%3E%3C/svg%3E";
const FONTS = "https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@300;400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,300;0,6..72,400;1,6..72,300&family=IBM+Plex+Mono:wght@400;500&display=swap";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const url = (code) => SITE + LANGS[code].dir;

function head(code) {
  const L = LANGS[code];
  const alternates = Object.keys(LANGS).map((c) =>
    `<link rel="alternate" hreflang="${LANGS[c].htmlLang}" href="${url(c)}">`).join("\n") +
    `\n<link rel="alternate" hreflang="x-default" href="${url("pt")}">`;
  const ogAlt = Object.keys(LANGS).filter((c) => c !== code).map((c) =>
    `<meta property="og:locale:alternate" content="${LANGS[c].ogLocale}">`).join("\n");
  const jsonld = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: url(code),
    inLanguage: L.htmlLang,
    mainEntity: {
      "@type": "Person",
      name: "Raquel Lemos",
      url: SITE,
      image: SITE + "og-retrato.jpg",
      jobTitle: L.jobTitle,
      description: L.ogDescription,
      address: { "@type": "PostalAddress", addressLocality: "São Paulo", addressCountry: "BR" },
      knowsLanguage: ["pt-BR", "en", "es"],
      alumniOf: [
        { "@type": "CollegeOrUniversity", name: "PUCRS" },
        { "@type": "CollegeOrUniversity", name: "Universidade de São Paulo (USP)" },
        { "@type": "CollegeOrUniversity", name: "Universidade Federal do Espírito Santo (UFES)" },
      ],
      sameAs: ["https://www.linkedin.com/in/ofhelia/"],
    },
  };
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(L.title)}</title>
<meta name="description" content="${esc(L.description)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="${url(code)}">
${alternates}
<meta name="theme-color" content="#F1ECE3">
<meta property="og:type" content="profile">
<meta property="og:url" content="${url(code)}">
<meta property="og:site_name" content="Raquel Lemos">
<meta property="og:title" content="${esc(L.title)}">
<meta property="og:description" content="${esc(L.ogDescription)}">
<meta property="og:locale" content="${L.ogLocale}">
${ogAlt}
<meta property="og:image" content="${SITE}og-retrato.jpg">
<meta property="og:image:width" content="720">
<meta property="og:image:height" content="960">
<meta property="og:image:alt" content="${esc(L.ogAlt)}">
<meta property="profile:first_name" content="Raquel">
<meta property="profile:last_name" content="Lemos">
<meta name="twitter:card" content="summary">
<link rel="icon" href="${FAVICON}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
<script type="application/ld+json">
${JSON.stringify(jsonld, null, 2).replace(/</g, "\\u003c")}
</script>`;
}

// Same output as render() in site.js, produced at build time
function body(html, code) {
  ctx.setLang(code);
  const d = T[code];
  const row = (r) => `<div><div class="v">${r[0]}</div><div class="l">${r[1]}</div></div>`;
  const li = (a) => a.map((x) => `<li>${x[0]}<span>${x[1]}</span></li>`).join("");
  const fill = {
    principles: d.pr.map((x, i) => `<li><span class="n">0${i + 1}</span><div><h3>${x[0]}</h3><p>${x[1]}</p></div></li>`).join(""),
    creds: d.creds.map((x) => `<li><b>${x[0]}</b><span>${x[1]}</span></li>`).join(""),
    chapters: d.ch.map((c, i) => chapterHTML(d, c, i)).join(""),
    edu: li(d.edu),
    clients: li(d.clients),
    catnums: d.catn.map(row).join(""),
    roles: d.roles.map((r) => `<span>${r}</span>`).join(""),
  };
  html = html.replace(/<([a-z0-9]+)(\s[^>]*?\sdata-i="([^"]+)"[^>]*|\sdata-i="([^"]+)"[^>]*)><\/\1>/g, (m, tag, attrs, k1, k2) => {
    const v = d[k1 || k2];
    if (typeof v !== "string") throw new Error(`Texto ausente para "${k1 || k2}" em ${code}`);
    return `<${tag}${attrs}>${v}</${tag}>`;
  });
  for (const [id, content] of Object.entries(fill)) {
    const re = new RegExp(`(<([a-z0-9]+)[^>]*\\sid="${id}"[^>]*>)(</\\2>)`);
    if (!re.test(html)) throw new Error(`Elemento #${id} não encontrado no template`);
    // Function replacer: texts contain "$" (e.g. "R$ 11 mi"), which a string replacement would treat as a pattern
    html = html.replace(re, (m, open, tag, close) => open + content + close);
  }
  return html;
}

const template = fs.readFileSync(path.join(__dirname, "template.html"), "utf8");
for (const code of Object.keys(LANGS)) {
  const L = LANGS[code];
  const root = L.dir ? "../" : "";
  const href = (c) => (LANGS[c].dir ? root + LANGS[c].dir : root || "./");
  const tokens = {
    HTML_LANG: L.htmlLang, HEAD: head(code), ROOT: root,
    A_NAV: L.aNav, A_LANG: L.aLang, ALT_PORTRAIT: esc(L.alt),
    HREF_PT: href("pt"), HREF_EN: href("en"), HREF_ES: href("es"),
    CUR_PT: code === "pt" ? ' aria-current="page"' : "",
    CUR_EN: code === "en" ? ' aria-current="page"' : "",
    CUR_ES: code === "es" ? ' aria-current="page"' : "",
  };
  let html = template.replace(/\{\{([A-Z_]+)\}\}/g, (m, k) => {
    if (!(k in tokens)) throw new Error(`Marcador desconhecido ${m}`);
    return tokens[k];
  });
  html = body(html, code);
  const out = path.join(ROOT_DIR, L.dir, "index.html");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log("ok", path.relative(ROOT_DIR, out));
}

const links = Object.keys(LANGS).map((c) => `    <xhtml:link rel="alternate" hreflang="${LANGS[c].htmlLang}" href="${url(c)}"/>`).join("\n");
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${Object.keys(LANGS).map((c) => `  <url>
    <loc>${url(c)}</loc>
    <lastmod>${TODAY}</lastmod>
${links}
    <xhtml:link rel="alternate" hreflang="x-default" href="${url("pt")}"/>
  </url>`).join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(ROOT_DIR, "sitemap.xml"), sitemap);
console.log("ok sitemap.xml");
