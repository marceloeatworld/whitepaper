// Generates public/index.html, public/fr/index.html, public/pt/index.html,
// public/404.html and public/sitemap.xml from src/.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { translations } from "./src/translations.js";

const SITE = "https://btcpaper.org";
const LANGS = {
    en: { path: "/", ogLocale: "en_US" },
    fr: { path: "/fr/", ogLocale: "fr_FR" },
    pt: { path: "/pt/", ogLocale: "pt_BR" },
};
const WHITEPAPER_DATE = new Date("2008-10-31");

const escapeAttr = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function render(template, vars) {
    return template.replace(/\{\{([\w.]+)(?:\|(attr|json))?\}\}/g, (_, key, filter) => {
        const value = key.split(".").reduce((o, k) => o?.[k], vars);
        if (value === undefined) throw new Error(`Missing template value: ${key}`);
        if (filter === "attr") return escapeAttr(String(value));
        if (filter === "json") return JSON.stringify(value);
        return String(value);
    });
}

const template = readFileSync("src/template.html", "utf8");
const today = new Date().toISOString().slice(0, 10);
const yearsSince = new Date().getFullYear() - WHITEPAPER_DATE.getFullYear();

for (const [lang, { path, ogLocale }] of Object.entries(LANGS)) {
    const canonical = SITE + path;
    const vars = {
        ...translations[lang],
        lang,
        canonical,
        home: path,
        ogLocale,
        ogLocaleAlternates: Object.entries(LANGS)
            .filter(([l]) => l !== lang)
            .map(([, v]) => `    <meta property="og:locale:alternate" content="${v.ogLocale}">`)
            .join("\n"),
        abstractEn: translations.en.abstractText,
        yearsSince,
    };
    for (const l of Object.keys(LANGS)) {
        const key = l[0].toUpperCase() + l.slice(1);
        vars[`active${key}`] = l === lang ? " active" : "";
        vars[`aria${key}`] = l === lang ? ' aria-current="page"' : "";
    }
    const dir = `public${path}`;
    mkdirSync(dir, { recursive: true });
    writeFileSync(`${dir}index.html`, render(template, vars));
    console.log(`built ${dir}index.html`);
}

writeFileSync("public/404.html", render(readFileSync("src/404.html", "utf8"), translations));
console.log("built public/404.html");

const alternates = Object.entries(LANGS)
    .map(([l, v]) => `        <xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${v.path}"/>`)
    .concat(`        <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/"/>`)
    .join("\n");
const urls = Object.values(LANGS)
    .map(({ path }) => `    <url>
        <loc>${SITE}${path}</loc>
        <lastmod>${today}</lastmod>
${alternates}
    </url>`)
    .join("\n");
writeFileSync(
    "public/sitemap.xml",
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
    <url>
        <loc>${SITE}/bitcoin.pdf</loc>
        <lastmod>2008-10-31</lastmod>
    </url>
</urlset>
`,
);
console.log("built public/sitemap.xml");
