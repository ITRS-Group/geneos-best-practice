#!/usr/bin/env node
'use strict';

// PDF renderer for the Geneos best practice guides.
//
//   render.cjs single SOURCE.md OUTPUT.pdf [--root DIR]
//   render.cjs book   ROOT OUTPUT.pdf
//
// "single" makes one PDF from one Markdown file. Links to other guides point
// to the PDF of that guide, next to this one.
//
// "book" joins the front matter, all the guides in order and the reference
// pages into one PDF. Every link between guides becomes a link inside the
// book, and the PDF has bookmarks and a table of contents with page numbers.
//
// Mermaid diagrams must already be converted (see build-pdfs.sh). For a file
// X.md the renderer reads X.mermaid.md when that file exists.

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const MarkdownIt = require('markdown-it');
const puppeteer = require('puppeteer-core');
const { convertAlerts, convertHtmlEntities } = require('./prepare.cjs');

const MDPDF_DIR = process.env.MDPDF_DIR || '/usr/local/lib/node_modules/mdpdf';
const HERE = __dirname;

const NAVY = '#070032';
const BLUE = '#0055FF';

// ---------------------------------------------------------------- helpers

function escapeHtml(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function cssString(text) {
  return String(text).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, ' ');
}

// GitHub style heading identifier, as the authors use it in their links.
function slugify(text) {
  return text.trim().toLowerCase().replace(/`/g, '').replace(/[^\w\- ]/g, '').replace(/ /g, '-');
}

function inlineText(token) {
  let text = '';
  for (const child of token.children || []) {
    if (child.type === 'text' || child.type === 'code_inline') text += child.content;
  }
  return text;
}

function stripPrefix(title) {
  const parts = title.split(' - ');
  return parts.length > 1 ? parts[parts.length - 1].trim() : title.trim();
}

function readAsset(relative) {
  return fs.readFileSync(path.join(MDPDF_DIR, 'src', 'assets', relative), 'utf8');
}

function logoDataUri(file, width) {
  let svg = fs.readFileSync(path.join(HERE, 'assets', file), 'utf8');
  if (width) {
    const height = Math.round((width * 218) / 600);
    svg = svg.replace('<svg ', `<svg width="${width}" height="${height}" `);
  }
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

let highlighter = null;
try {
  highlighter = require(path.join(MDPDF_DIR, 'node_modules', 'highlight.js'));
} catch {
  highlighter = null;
}

function makeMarkdown() {
  return new MarkdownIt({
    html: true,
    highlight(code, language) {
      if (highlighter && language && highlighter.getLanguage(language)) {
        try {
          return highlighter.highlight(code, { language, ignoreIllegals: true }).value;
        } catch {
          return '';
        }
      }
      return '';
    },
  });
}

// ------------------------------------------------------------ documents

// A document is one Markdown source. "abs" is the original path, used to
// resolve links. "file" is the file to read (the Mermaid converted copy).
function makeDocument(root, abs, kind) {
  const processed = abs.replace(/\.md$/, '.mermaid.md');
  const file = fs.existsSync(processed) ? processed : abs;
  const relative = path.relative(root, abs).split(path.sep).join('/');
  const source = fs.readFileSync(file, 'utf8');
  const first = /^# (.*)$/m.exec(source);
  const explicit = new Set([...source.matchAll(/<a id="([^"]+)"><\/a>/g)].map((match) => match[1]));
  return {
    abs,
    file,
    relative,
    kind,
    key: 'c-' + relative.replace(/^guide\//, '').replace(/\.md$/, '').replace(/[^a-z0-9]+/gi, '-'),
    source,
    h1: first ? first[1].trim() : relative,
    title: first ? stripPrefix(first[1]) : relative,
    explicit,
    headings: [],
    warnings: [],
  };
}

function resolveLink(href, doc, ctx) {
  // Returns { href } for a good link, { drop: reason } to remove the link.
  if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('//')) return { href };
  const hash = href.indexOf('#');
  const target = hash === -1 ? href : href.slice(0, hash);
  const fragment = hash === -1 ? '' : decodeURIComponent(href.slice(hash + 1));

  let targetDoc = doc;
  if (target) {
    const abs = path.resolve(path.dirname(doc.abs), target);
    targetDoc = ctx.byPath.get(abs);
    if (!targetDoc) {
      if (ctx.mode === 'single' && abs.endsWith('.md')) {
        const pdf = target.replace(/\.md$/, '.pdf');
        return { href: pdf };
      }
      return { drop: `not in the book: ${href}` };
    }
    if (ctx.mode === 'single') {
      const pdf = target.replace(/\.md$/, '.pdf');
      return { href: pdf };
    }
  }

  if (ctx.mode === 'single') return { href: fragment ? `#${fragment}` : '' };
  if (!fragment) return { href: `#${targetDoc.key}` };
  if (targetDoc.explicit.has(fragment)) return { href: `#${fragment}` };
  return { href: `#${targetDoc.key}--${fragment}`, check: { doc: targetDoc, fragment } };
}

// Parse one document to HTML. Collects headings and rewrites links.
function renderDocument(doc, ctx) {
  const md = makeMarkdown();
  const prepared = convertHtmlEntities(convertAlerts(doc.source));
  const env = {};
  const tokens = md.parse(prepared, env);
  const seen = new Map();
  const demote = ctx.mode === 'book' ? 1 : 0;
  let firstHeading = true;

  for (let index = 0; index < tokens.length; index++) {
    const token = tokens[index];
    if (token.type === 'heading_open') {
      const text = inlineText(tokens[index + 1]);
      const level = Number(token.tag.slice(1));
      let slug = slugify(text);
      const count = seen.get(slug) || 0;
      seen.set(slug, count + 1);
      if (count > 0) slug = `${slug}-${count}`;
      const id = ctx.mode === 'book' ? (firstHeading && level === 1 ? doc.key : `${doc.key}--${slug}`) : slug;
      token.attrSet('id', id);
      if (firstHeading && level === 1) {
        token.attrJoin('class', 'chapter-head');
        firstHeading = false;
      }
      doc.headings.push({ level, text, id, slug });
      if (demote) token.tag = `h${Math.min(level + demote, 6)}`;
    }
    if (token.type === 'heading_close' && demote) {
      token.tag = `h${Math.min(Number(token.tag.slice(1)) + demote, 6)}`;
    }
    if (token.type !== 'inline') continue;

    const stack = [];
    for (const child of token.children) {
      if (child.type === 'link_open') {
        const result = resolveLink(child.attrGet('href') || '', doc, ctx);
        if (result.drop || result.href === '') {
          child.tag = 'span';
          child.attrs = [['class', 'unresolved-link']];
          stack.push(true);
          if (result.drop) ctx.unresolved.push(`${doc.relative}: ${result.drop}`);
        } else {
          child.attrSet('href', result.href);
          if (result.check) ctx.checks.push({ from: doc.relative, ...result.check });
          stack.push(false);
        }
      } else if (child.type === 'link_close') {
        if (stack.pop()) child.tag = 'span';
      } else if (child.type === 'image') {
        const src = child.attrGet('src') || '';
        if (!/^[a-z][a-z0-9+.-]*:/i.test(src)) {
          child.attrSet('src', pathToFileURL(path.resolve(path.dirname(doc.file), src)).href);
        }
      }
    }
  }
  return md.renderer.render(tokens, md.options, env);
}

function collectDocuments(root, config) {
  const docs = [];
  const parts = [];
  for (const part of config.parts) {
    const dir = path.join(root, part.dir);
    const files = fs
      .readdirSync(dir)
      .filter((name) => name.endsWith('.md') && !name.endsWith('.mermaid.md'))
      .sort();
    const partDocs = files.map((name) => makeDocument(root, path.join(dir, name), 'chapter'));
    parts.push({ title: part.title, docs: partDocs });
    docs.push(...partDocs);
  }
  const appendices = config.appendices.map((relative) => makeDocument(root, path.join(root, relative), 'appendix'));
  docs.push(...appendices);
  return { docs, parts, appendices };
}

// ----------------------------------------------------------- stylesheets

function baseCss() {
  const parts = [
    readAsset('github-markdown-css.css'),
    readAsset('highlight/styles/github.css'),
    fs.readFileSync(path.join(HERE, 'print.css'), 'utf8'),
  ];
  return parts.join('\n');
}

function pageCss(footerLeft, headerRight, coverFirst) {
  const logo = logoDataUri('itrs-logo.svg', 64);
  return `
@page {
  size: A4;
  margin: 24mm 18mm 22mm 18mm;
  @top-left { content: url("${logo}"); vertical-align: middle; }
  @top-right { content: "${cssString(headerRight)}"; font: 9pt Barlow, sans-serif; color: ${NAVY}; vertical-align: middle; }
  @bottom-left { content: "${cssString(footerLeft)}"; font: 9pt Barlow, sans-serif; color: ${NAVY}; }
  @bottom-right { content: counter(page); font: 9pt Barlow, sans-serif; color: ${NAVY}; }
}
${coverFirst ? '' : '/* '}@page :first {
  margin: 0;
  background: #070032;
  @top-left { content: none; }
  @top-right { content: none; }
  @bottom-left { content: none; }
  @bottom-right { content: none; }
}${coverFirst ? '' : ' */'}
`;
}

function bookCss() {
  return fs.readFileSync(path.join(HERE, 'book', 'book.css'), 'utf8');
}

// ----------------------------------------------------------------- PDF

async function printPdf(htmlPath, pdfPath) {
  const browser = await puppeteer.launch({
    executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || '/usr/bin/google-chrome-stable',
    args: ['--no-sandbox', '--allow-file-access-from-files'],
  });
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });
    await page.evaluateHandle('document.fonts.ready');
    await page.pdf({
      path: pdfPath,
      preferCSSPageSize: true,
      printBackground: true,
      outline: true,
      tagged: true,
    });
  } finally {
    await browser.close();
  }
}

function htmlPage(title, css, body) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${escapeHtml(title)}</title>
<style>${css}</style>
</head>
<body class="markdown-body">
${body}
</body>
</html>
`;
}

// Page numbers of the bookmarks, in document order: [{ title, page }].
function readOutline(pdfPath) {
  const result = spawnSync('qpdf', ['--json=2', '--json-key=pages', pdfPath], { encoding: 'utf8', maxBuffer: 1 << 28 });
  if (result.status !== 0) throw new Error(`qpdf failed: ${result.stderr}`);
  const data = JSON.parse(result.stdout);
  const list = [];
  for (const page of data.pages) {
    for (const item of page.outlines || []) list.push({ title: item.title.replace(/\s+/g, ' ').trim(), page: page.pageposfrom1 });
  }
  return list;
}

// -------------------------------------------------------------- single

async function buildSingle(source, output, rootArg) {
  const abs = path.resolve(source);
  const root = path.resolve(rootArg || path.dirname(abs));
  const doc = makeDocument(root, abs, 'single');
  const ctx = { mode: 'single', byPath: new Map(), unresolved: [], checks: [] };
  ctx.byPath.set(abs, doc);
  const body = renderDocument(doc, ctx);
  const css = [baseCss(), pageCss(doc.title, 'ITRS Professional Services'), bookCss()].join('\n');
  const html = htmlPage(doc.title, css, `<main class="single">\n${body}</main>`);
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'bp-single-'));
  const htmlPath = path.join(temp, 'index.html');
  fs.writeFileSync(htmlPath, html);
  try {
    await printPdf(htmlPath, path.resolve(output));
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
  for (const message of ctx.unresolved) console.error(`warning: ${message}`);
}

// ---------------------------------------------------------------- book

function coverHtml(config, date) {
  const white = logoDataUri('itrs-logo-white.svg');
  return `<section class="cover">
  <img class="cover-logo" src="${white}" alt="ITRS">
  <div class="cover-title">
    <p class="cover-tag">${escapeHtml(config.tag)}</p>
    <h1 class="cover-h1">${escapeHtml(config.title)}</h1>
    <p class="cover-subtitle">${escapeHtml(config.subtitle)}</p>
  </div>
  <div class="cover-foot">
    <p>Version ${escapeHtml(config.version)} &middot; ${escapeHtml(date)} &middot; ${escapeHtml(config.status)}</p>
    <p class="cover-disclaimer">${escapeHtml(config.disclaimer)}</p>
  </div>
</section>`;
}

function documentControlHtml(config, date) {
  const rows = config.history
    .map(
      (row) =>
        `<tr><td>${escapeHtml(row.version)}</td><td>${escapeHtml(row.date)}</td><td>${escapeHtml(row.author)}</td><td>${escapeHtml(row.notes)}</td></tr>`,
    )
    .join('\n');
  return `<section class="front">
<h1 class="front-title">Document Control</h1>
<table class="control">
<tr><th>Title</th><td>${escapeHtml(config.title)}</td></tr>
<tr><th>Version</th><td>${escapeHtml(config.version)}</td></tr>
<tr><th>Date</th><td>${escapeHtml(date)}</td></tr>
<tr><th>Status</th><td>${escapeHtml(config.status)}</td></tr>
<tr><th>Authors</th><td>${config.authors.map(escapeHtml).join(', ')}</td></tr>
<tr><th>Team</th><td>${escapeHtml(config.tag)}</td></tr>
<tr><th>Source</th><td>${escapeHtml(config.source)}</td></tr>
</table>
<h2>Document History</h2>
<table class="history">
<thead><tr><th>Version</th><th>Date</th><th>Author</th><th>Notes</th></tr></thead>
<tbody>
${rows}
</tbody>
</table>
<h2>Status of This Document</h2>
<p>${escapeHtml(config.disclaimer)}</p>
<p>The names ITRS and Geneos, and the ITRS logo, belong to ITRS Group. The authors use them to name the products that this book describes. The text is set in the Barlow font, which is available under the SIL Open Font License.</p>
</section>`;
}

function tocHtml(entries, pages) {
  const rows = entries
    .map((entry) => {
      const page = pages ? pages.get(entry) || '' : '000';
      return `<div class="toc-row toc-l${entry.level}"><a href="#${entry.id}"><span class="toc-text">${escapeHtml(entry.label)}</span><span class="toc-dots"></span><span class="toc-page">${page}</span></a></div>`;
    })
    .join('\n');
  return `<section class="toc">\n<h1 class="front-title toc-title">Contents</h1>\n${rows}\n</section>`;
}

async function buildBook(rootArg, output) {
  const root = path.resolve(rootArg);
  const config = JSON.parse(fs.readFileSync(path.join(HERE, 'book', 'book.json'), 'utf8'));
  if (process.env.BOOK_VERSION) config.version = process.env.BOOK_VERSION;
  const date = process.env.BOOK_DATE || new Date().toISOString().slice(0, 10);

  const { docs, parts, appendices } = collectDocuments(root, config);

  // The introduction page is a book document with a virtual path, so that its
  // links resolve like the links of the guides.
  const introPath = path.join(root, 'reference', '_introduction.md');
  const introSource = fs.readFileSync(path.join(HERE, 'book', 'introduction.md'), 'utf8');
  const intro = {
    abs: introPath,
    file: introPath,
    relative: 'introduction.md',
    kind: 'front',
    key: 'c-introduction',
    source: introSource,
    h1: 'About This Book',
    title: 'About This Book',
    explicit: new Set(),
    headings: [],
    warnings: [],
  };

  const ctx = { mode: 'book', byPath: new Map(), unresolved: [], checks: [] };
  for (const doc of [...docs, intro]) ctx.byPath.set(doc.abs, doc);

  // Pass 0: render every document, so that links and headings are known.
  const toc = [];
  let chapterNumber = 0;
  let appendixLetter = 0;
  let partNumber = 0;
  const sections = [];

  const introHtml = renderDocument(intro, ctx);
  sections.push(`<section class="front intro">\n${introHtml}</section>`);

  const addChapter = (doc, label) => {
    const html = renderDocument(doc, ctx);
    const chapterHeading = doc.headings[0];
    toc.push({ level: 2, label: `${label}  ${doc.title}`, id: doc.key, heading: `${label} ${doc.title}`.replace(/\s+/g, ' ') });
    for (const heading of doc.headings.slice(1)) {
      if (heading.level === 2) toc.push({ level: 3, label: heading.text, id: heading.id, heading: heading.text });
    }
    const numbered = html.replace(
      /(<h2 id="[^"]+" class="chapter-head">)([\s\S]*?)(<\/h2>)/,
      (match, open, content, close) => `${open}<span class="chapter-number">${label}</span> ${escapeHtml(doc.title)}${close}`,
    );
    return `<section class="chapter" data-kind="${doc.kind}">\n${numbered}</section>`;
  };

  for (const part of parts) {
    partNumber += 1;
    const id = `part-${partNumber}`;
    const heading = `Part ${partNumber}: ${part.title}`;
    toc.push({ level: 1, label: heading, id, heading: part.title });
    sections.push(
      `<section class="part"><p class="part-number">Part ${partNumber}</p><h1 id="${id}" class="part-title">${escapeHtml(part.title)}</h1></section>`,
    );
    for (const doc of part.docs) {
      chapterNumber += 1;
      sections.push(addChapter(doc, String(chapterNumber)));
    }
  }

  const appendixId = 'part-appendices';
  toc.push({ level: 1, label: 'Appendices', id: appendixId, heading: 'Appendices' });
  sections.push(
    `<section class="part"><p class="part-number">Reference</p><h1 id="${appendixId}" class="part-title">Appendices</h1></section>`,
  );
  for (const doc of appendices) {
    const label = String.fromCharCode(65 + appendixLetter++);
    sections.push(addChapter(doc, label));
  }

  // Fail on links to headings that do not exist in the book.
  const missing = [];
  for (const check of ctx.checks) {
    const ids = new Set(check.doc.headings.map((heading) => heading.slug));
    if (!ids.has(check.fragment)) missing.push(`${check.from}: #${check.fragment} not found in ${check.doc.relative}`);
  }

  const css = [baseCss(), pageCss(config.title, config.tag, true), bookCss()].join('\n');
  const front = [coverHtml(config, date), documentControlHtml(config, date)];
  const buildHtml = (pages) => {
    const body = [front[0], front[1], sections[0], tocHtml(toc, pages), ...sections.slice(1)].join('\n');
    return htmlPage(config.title, css, body);
  };

  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'bp-book-'));
  const htmlPath = path.join(temp, 'book.html');
  const pass1 = path.join(temp, 'pass1.pdf');
  const out = path.resolve(output);
  try {
    fs.writeFileSync(htmlPath, buildHtml(null));
    await printPdf(htmlPath, pass1);

    // Match the table of contents entries to the bookmarks of the first pass.
    const outline = readOutline(pass1);
    const pages = new Map();
    let position = 0;
    for (const entry of toc) {
      const wanted = entry.heading.replace(/\s+/g, ' ').trim();
      let found = -1;
      for (let candidate = position; candidate < outline.length; candidate++) {
        if (outline[candidate].title.replace(/\s+/g, '') === wanted.replace(/\s+/g, '')) { // Chrome drops the space at a line wrap
          found = candidate;
          break;
        }
      }
      if (found === -1) {
        console.error(`warning: no bookmark for "${wanted}"`);
        continue;
      }
      pages.set(entry, outline[found].page);
      position = found + 1;
    }

    fs.writeFileSync(htmlPath, buildHtml(pages));
    if (process.env.BOOK_HTML_OUT) fs.copyFileSync(htmlPath, process.env.BOOK_HTML_OUT);
    await printPdf(htmlPath, out);
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }

  for (const message of ctx.unresolved) console.error(`warning: ${message}`);
  if (missing.length > 0) {
    for (const message of missing) console.error(`error: ${message}`);
    process.exitCode = 1;
  }
}

// ------------------------------------------------------------------ CLI

async function main(argv) {
  const [mode, ...rest] = argv;
  if (mode === 'single' && rest.length >= 2) {
    const rootIndex = rest.indexOf('--root');
    const root = rootIndex === -1 ? undefined : rest[rootIndex + 1];
    return buildSingle(rest[0], rest[1], root);
  }
  if (mode === 'book' && rest.length === 2) return buildBook(rest[0], rest[1]);
  throw new Error('Usage: render.cjs single SOURCE.md OUTPUT.pdf [--root DIR] | render.cjs book ROOT OUTPUT.pdf');
}

if (require.main === module) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error);
    process.exit(1);
  });
}

module.exports = { slugify, stripPrefix, makeMarkdown, inlineText, escapeHtml };
