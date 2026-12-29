import { writeFile } from 'node:fs/promises';

const root = new URL('../public/', import.meta.url);
const months = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
const escapeHTML = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

// Use the published page, including its language, as the citation target.
export async function writeCitedPage(file, html, title, shortName, date) {
  const path = file.href.slice(root.href.length).replace(/index\.html$/, '');
  const url = 'https://takamatsu-hikaru.github.io/' + path;
  const dir = '../'.repeat(path.split('/').length - 1) + 'citations';
  const zh = html.includes('<html lang="zh-CN"');
  const published = date ? date.match(/^(\d{4})-(\d{2})-\d{2}$/) : html.match(/(?:END \/ |HIKARU )(\d{4})\.(\d{2})\.\d{2}/);
  if (!file.href.startsWith(root.href) || !published || !html.includes('</article>') || html.includes('id="bibtex"')) {
    throw Error('Check the article structure and publication date for ' + file.href);
  }
  const [, year, month] = published;
  const key = 'zhu' + year + shortName + (zh ? 'Zh' : 'En');
  const bib = `@misc{${key},
  author = {Zhu, Bofan},
  title  = {{${title}}},
  year   = {${year}},
  month  = ${months[Number(month)-1]},
  url    = {${url}}
}`;
  const section = `
        <section id="bibtex" class="bibtex" aria-label="BibTeX">
          <div class="bibtex-tools">
            <strong>BibTeX</strong>
            <button type="button" hidden>
              <svg width="15" height="15" aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="5.5" y="5.5" width="9" height="9" rx="1.5"/><path d="M10.5 3.5V3A1.5 1.5 0 0 0 9 1.5H3A1.5 1.5 0 0 0 1.5 3v6A1.5 1.5 0 0 0 3 10.5h.5"/></svg>
              <span aria-live="polite">${zh ? '复制' : 'Copy'}</span>
            </button>
            <a href="${dir}/${key}.bib" download="${key}.bib">
              <svg width="15" height="15" aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M8 1v9m-3.5-3L8 10.5 11.5 7M2 10v3.5h12V10"/></svg>
              ${zh ? '下载' : 'Download'} .bib
            </a>
          </div>
          <pre><code>${escapeHTML(bib)}</code></pre>
        </section>
      `;
  const head = `  <link rel="stylesheet" href="${dir}/bibtex.css">
  <script defer src="${dir}/bibtex.js"></script>
</head>`;
  await writeFile(new URL('citations/' + key + '.bib', root), bib + '\n');
  await writeFile(file, html.replace('</head>', head).replace(/[ \t]*<\/article>/, () => section + '</article>'));
}
