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
vm.runInContext(dataPart + "\nthis.T=T; this.chapterHTML=chapterHTML; this.chaptersHTML=chaptersHTML; this.setLang=function(l){ lang=l; };", ctx);
const { T, chapterHTML, chaptersHTML } = ctx;

const LANGS = {
  pt: {
    dir: "", htmlLang: "pt-BR", ogLocale: "pt_BR",
    title: "Raquel Lemos · Produto e Tecnologia",
    description: "Raquel Lemos, executiva de Produto e Tecnologia (CPTO). Faz negócio e tecnologia falarem a mesma língua: liderou 7 áreas e 140 pessoas, reportando ao CEO. Aberta a posições de CPO, VP de Produto ou CPTO.",
    ogDescription: "Executiva de Produto e Tecnologia (CPTO). Faz negócio e tecnologia falarem a mesma língua, com resultado medido em receita, eficiência e satisfação do cliente.",
    knowsAbout: ["Estratégia de Produto", "Estratégia de Negócio", "Liderança de Produto e Tecnologia", "Product Operations", "Governança de Produto", "Transformação Digital", "Product Discovery", "OKRs", "Liderança de times multidisciplinares", "IA aplicada a produto", "Fusões e aquisições", "Serviços financeiros", "Programas de fidelidade", "Pagamentos", "E-commerce"],
    mba: "MBA em AI, Data Science & Big Data",
    jobTitle: "Executiva de Produto e Tecnologia (CPTO)",
    alt: "Retrato de Raquel Lemos em preto e branco, com o batom vermelho em cor",
    ogAlt: "Raquel Lemos: Complexidade vira clareza. Com retrato em preto e branco.",
    aNav: "Seções", aLang: "Idioma",
  },
  en: {
    dir: "en/", htmlLang: "en", ogLocale: "en_US",
    title: "Raquel Lemos · Product and Technology",
    description: "Raquel Lemos, Product and Technology executive (CPTO). Gets business and technology speaking the same language: led 7 areas and 140 people, reporting to the CEO. Open to CPO, VP of Product or CPTO roles.",
    ogDescription: "Product and Technology executive (CPTO). Gets business and technology speaking the same language, with results measured in revenue, efficiency and customer satisfaction.",
    knowsAbout: ["Product Strategy", "Business Strategy", "Product and Technology Leadership", "Product Operations", "Product Governance", "Digital Transformation", "Product Discovery", "OKRs", "Cross-functional Team Leadership", "AI for Products", "Mergers and Acquisitions", "Financial Services", "Loyalty Programs", "Payments", "E-commerce"],
    mba: "MBA in AI, Data Science & Big Data",
    jobTitle: "Product and Technology Executive (CPTO)",
    alt: "Black and white portrait of Raquel Lemos, with her red lipstick in colour",
    ogAlt: "Raquel Lemos: Complexity into clarity. With a black-and-white portrait.",
    aNav: "Sections", aLang: "Language",
  },
  es: {
    dir: "es/", htmlLang: "es", ogLocale: "es_ES",
    title: "Raquel Lemos · Producto y Tecnología",
    description: "Raquel Lemos, ejecutiva de Producto y Tecnología (CPTO). Hace que negocio y tecnología hablen el mismo idioma: lideró 7 áreas y 140 personas, reportando al CEO. Abierta a posiciones de CPO, VP de Producto o CPTO.",
    ogDescription: "Ejecutiva de Producto y Tecnología (CPTO). Hace que negocio y tecnología hablen el mismo idioma, con resultados medidos en ingresos, eficiencia y satisfacción del cliente.",
    knowsAbout: ["Estrategia de Producto", "Estrategia de Negocio", "Liderazgo de Producto y Tecnología", "Product Operations", "Gobernanza de Producto", "Transformación Digital", "Product Discovery", "OKRs", "Liderazgo de equipos multidisciplinarios", "IA aplicada a producto", "Fusiones y adquisiciones", "Servicios financieros", "Programas de fidelización", "Pagos", "E-commerce"],
    mba: "MBA en AI, Data Science & Big Data",
    jobTitle: "Ejecutiva de Producto y Tecnología (CPTO)",
    alt: "Retrato de Raquel Lemos en blanco y negro, con el labial rojo en color",
    ogAlt: "Raquel Lemos: Complejidad en claridad. Con retrato en blanco y negro.",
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
      knowsAbout: L.knowsAbout,
      hasOccupation: {
        "@type": "Occupation",
        name: L.jobTitle,
        occupationLocation: { "@type": "City", name: "São Paulo" },
        skills: L.knowsAbout.join(", "),
      },
      hasCredential: {
        "@type": "EducationalOccupationalCredential",
        name: L.mba,
        credentialCategory: "degree",
        recognizedBy: { "@type": "CollegeOrUniversity", name: "PUCRS" },
        dateCreated: "2026",
      },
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
<meta property="og:image" content="${SITE}og-${code}.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="627">
<meta property="og:image:alt" content="${esc(L.ogAlt)}">
<meta property="profile:first_name" content="Raquel">
<meta property="profile:last_name" content="Lemos">
<meta name="twitter:card" content="summary_large_image">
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
    chapters: chaptersHTML(d),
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

// llms.txt: plain-text summary of the profile for AI agents and recruiting tools.
// Generated from the same texts as the pages (T in site.js), in English and Portuguese. No e-mail address.
const strip = (s) => String(s).replace(/<li>/g, "\n- ").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/\s+\n/g, "\n").trim();
const LLM_LABELS = {
  en: { summary: "Summary", facts: "Key facts", exp: "Experience", now: "Current projects", edu: "Education and languages", clients: "Clients", contact: "Contact", lesson: "Takeaway", prob: "Challenge", sol: "What I did",
        contactText: "Through LinkedIn or the contact buttons on the site." },
  pt: { summary: "Resumo", facts: "Destaques", exp: "Experiência", now: "Projetos atuais", edu: "Formação e idiomas", clients: "Clientes", contact: "Contato", lesson: "O que ficou", prob: "Desafio", sol: "O que fiz",
        contactText: "Pelo LinkedIn ou pelos botões de contato do site." },
};
function llmsSection(code) {
  const d = T[code], L = LANGS[code], M = LLM_LABELS[code], out = [];
  const nums = (rows) => rows.map((r) => `- ${strip(r[0])} ${strip(r[1])}`).join("\n");
  out.push(`# Raquel Lemos · ${L.jobTitle}`, "", `> ${L.ogDescription}`, "");
  out.push(`- Site: ${url(code)}`, "- LinkedIn: https://www.linkedin.com/in/ofhelia/", `- ${strip(d["contact.note"])}`, "");
  out.push(`## ${M.summary}`, "", strip(d["hero.lede"]), "", strip(d["hero.now"]), "", strip(d["next.summary"]), "", strip(d["about.origin"]), "");
  out.push(`## ${M.facts}`, "", d.creds.map((c) => `- ${strip(c[0])}: ${strip(c[1])}`).join("\n"), "");
  out.push(`## ${M.exp}`, "");
  for (const c of [...d.ch].reverse()) {
    out.push(`### ${strip(c.k[0])} · ${strip(c.k[1])} · ${strip(c.k[2])}`, "", `**${strip(c.t)}.** ${strip(c.s)}`, "",
      `${M.prob}: ${strip(c.p)}`, "", `${M.sol}: ${strip(c.o)}`, "", nums(c.r));
    if (c.sc) out.push(nums(c.sc));
    if (c.ph) { out.push("", `${strip(c.ph.k)}: ${strip(c.ph.t)}. ${strip(c.ph.d)}`); if (c.ph.r) out.push("", nums(c.ph.r)); }
    if (c.l) out.push("", `${M.lesson}: ${strip(c.l)}`);
    out.push("");
  }
  out.push(`## ${M.now}`, "", `### ${strip(d["p1.t"])}`, "", strip(d["p1.k"]), "", strip(d["p1.d"]), "", "https://the-cat.co", "");
  out.push(`### Contra · ${strip(d["p3.k"])}`, "", strip(d["p3.d"]), "");
  out.push(`## ${M.edu}`, "", d.edu.map((e) => `- ${strip(e[0])} (${strip(e[1])})`).join("\n"), "");
  out.push(`## ${M.clients}`, "", d.clients.map((e) => `- ${strip(e[0])}: ${strip(e[1])}`).join("\n"), "");
  out.push(`## ${M.contact}`, "", M.contactText, "");
  return out.join("\n");
}
fs.writeFileSync(path.join(ROOT_DIR, "llms.txt"), llmsSection("en") + "\n---\n\n" + llmsSection("pt"));
console.log("ok llms.txt");
