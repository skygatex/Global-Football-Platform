import fs from "node:fs";
import path from "node:path";

const baseUrl = process.env.SITE_URL || "https://example.com";
const locales = ["en", "ar", "fr", "de"];
const routes = ["", "live.html", "countries.html", "leagues.html", "history.html"];

const urls = [];
for (const route of routes) {
  for (const lang of locales) {
    const loc = `${baseUrl}/${lang}/${route === "index.html" ? "" : route}`.replace(/\/+$/, "/");
    urls.push(`  <url><loc>${loc}</loc></url>`);
  }
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;

const outPath = path.resolve("sitemap.xml");
fs.writeFileSync(outPath, xml, "utf8");
console.log(`[sitemap] Generated ${urls.length} URLs at ${outPath}`);