import { readFile } from "node:fs/promises";
import { marked } from "marked";
import { writeCitedPage } from "./bibtex.mjs";

const root = new URL("../", import.meta.url);
const read = path => readFile(new URL(path, root), "utf8");
const journal = JSON.parse(await read("content/blog/articles.json"));
const escape = text => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const fileName = (slug, lang) => slug + (lang === "zh" ? "" : "-en") + ".html";

function formatTitle(title, lang) {
  if (lang !== "zh") return escape(title);
  // Wrap at a clause boundary first, keeping short bilingual phrases together.
  return title.split(/(?<=[，：])/u).map(part => {
    const words = escape(part).replace(/\p{Script=Han}{1,3} [A-Za-z][\w-]*[，：]?/gu, '<span class="phrase">$&</span>');
    return '<span class="phrase">' + words + '</span>';
  }).join("");
}

function renderMarkdown(source) {
  const tokens = marked.lexer(source.replaceAll("\r\n", "\n"));
  const heading = tokens.shift();
  if (heading?.type !== "heading" || heading.depth !== 1) throw Error("Start each post with an H1");
  const blocks = [];
  const toc = [];
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.type === "heading" && token.depth === 2) {
      // Preserve existing inbound links to the Leadership and More Papers essays.
      const anchor = /^(Leadership|Learning|Impact)$/.test(token.text)
        ? token.text.toLowerCase() : "section-" + (toc.length + 1);
      toc.push(`<a href="#${anchor}">${escape(token.text)}</a>`);
      blocks.push(marked.parser([token]).replace("<h2>", `<h2 id="${anchor}">`));
    } else if (token.type === "paragraph" && /^TLDR/.test(token.text)) {
      const items = [];
      while (i + 1 < tokens.length) {
        const next = tokens[i + 1];
        if (next.type === "space") { i++; continue; }
        if (next.type !== "paragraph" || !/^[①②③④]/.test(next.text)) break;
        items.push(marked.parser([next]));
        i++;
      }
      blocks.push(`<aside class="digest">${marked.parser([token])}<div>${items.join("")}</div></aside>`);
    } else {
      const html = marked.parser([token]);
      if (html.trim()) blocks.push(html);
    }
  }
  return { title: heading.text, toc: toc.join(""), body: blocks.join("\n") };
}

for (const post of journal) {
  for (const lang of ["zh","en"]) {
    const { slug, image, width, height, date, citation } = post;
    const { alt, description } = post[lang];
    const { title, toc, body } = renderMarkdown(await read(`content/blog/${slug}.${lang}.md`));
    const zh = lang === "zh";
    const pageName = fileName(slug, lang);
    const url = `https://takamatsu-hikaru.github.io/blog/${pageName}`;
    const other = fileName(slug, zh ? "en" : "zh");
    const home = "../index.html?lang=" + lang;
    const dateLabel = date.replaceAll("-", ".");
    const top = zh ? "回到顶部" : "Back to top";
    const contents = zh ? "目录" : "Contents";
    const name = escape(post.video[lang]);
    const song = post.video.url ? `<a href="${escape(post.video.url)}">${name}</a>` : name;
    const credit = zh ? '封面取自 Yorushika《' + song + '》MV。' : 'Still from Yorushika’s “' + song + '” music video.';
    const html = `<!doctype html>
<html lang="${zh ? "zh-CN" : "en"}" data-preference="theme">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <title>${escape(title)} Bofan Zhu</title>
  <meta name="description" content="${escape(description)}">
  <link rel="canonical" href="${url}">
  <link rel="alternate" hreflang="${zh ? "en" : "zh-CN"}" href="${other}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:image" content="https://takamatsu-hikaru.github.io/blog/${image}">
  <meta property="article:published_time" content="${date}">
  <script src="./article.js"></script>
  <link rel="stylesheet" href="./article.css">
  <link rel="stylesheet" href="./covers.css">
</head>
<body id="top">
  <header class="mast">
    <nav class="frame" aria-label="${zh ? "文章导航" : "Article navigation"}">
      <a class="name" href="${home}#top" data-home>Bofan Zhu</a>
      <span class="divider" aria-hidden="true">/</span>
      <a href="${home}#blog" data-home>${zh ? "个人博客" : "Blog"}</a>
      <details class="contents">
        <summary>${contents}<svg aria-hidden="true" viewBox="0 0 12 8"><path d="m1 1.5 5 5 5-5"/></svg></summary>
        <div>${toc}<a href="#bibtex">BibTeX</a></div>
      </details>
      <a class="translation" lang="${zh ? "en" : "zh-CN"}" href="./${other}">${zh ? "English" : "中文"}</a>
      <button type="button" id="theme" aria-label="${zh ? "切换明暗模式" : "Switch color theme"}">
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path class="moon" d="M21 14.1A9.3 9.3 0 0 1 9.9 3 9.3 9.3 0 1 0 21 14.1Z"/>
          <g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5"/></g>
        </svg>
      </button>
    </nav>
  </header>
  <main>
    <article id="article">
      <header class="opening">
        <figure>
          <img class="mv-still" data-scene="${slug}" src="./${image}" width="${width}" height="${height}" alt="${escape(alt)}" fetchpriority="high">
          <figcaption>
            <span>${credit}</span>
          </figcaption>
        </figure>
        <h1>${formatTitle(title, lang)}</h1>
        <p class="byline">Bofan Zhu <time datetime="${date}">${dateLabel}</time></p>
      </header>
      <div class="prose">${body}</div>
    </article>
  </main>
  <footer class="frame" id="end">
    <a href="${home}#blog" data-home>← ${zh ? "返回个人博客" : "All posts"}</a>
    <a href="#top">${top} ↑</a>
  </footer>
</body>
</html>`;
    await writeCitedPage(new URL("public/blog/" + pageName, root), html, title, citation, date);
  }
}
console.log(`Built ${journal.length} bilingual articles`);
