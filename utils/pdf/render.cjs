#!/usr/bin/env node
'use strict';

// PDF renderer for the Geneos best practice guides.
//
//   render.cjs book    ROOT OUTPUT.pdf
//   render.cjs section ROOT OUTPUT.pdf SECTION
//
// "book" joins the front matter, all the guides in order and the reference
// pages into one PDF. Every link between guides becomes a link inside the
// book, and the PDF has bookmarks and a table of contents with page numbers.
//
// "section" makes the PDF of one part of the book (for example
// guide/02-installation, or "reference"). It has the same chapter numbers as
// the book. A link to a chapter in another part points to the PDF of that part,
// next to this one.
//
// The version, date, author and history come from book/document-control.json.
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

function loadConfig() {
  const read = (name) => JSON.parse(fs.readFileSync(path.join(HERE, 'book', name), 'utf8'));
  const config = { ...read('book.json'), ...read('document-control.json') };
  if (process.env.BOOK_VERSION) config.version = process.env.BOOK_VERSION;
  config.date = process.env.BOOK_DATE || config.date || new Date().toISOString().slice(0, 10);
  return config;
}

// The file name of the PDF of one section: "guide/02-installation" or "reference".
function sectionPdfName(section) {
  return `geneos-best-practice-${path.basename(section)}.pdf`;
}

// Size of a diagram on the page. Sizes are in millimetres. A diagram is never
// split between pages, so a diagram that is about a third of a page high at
// most leaves about a third of a page empty at worst. A diagram that would
// need to be too small to read goes on its own landscape page.
const MM_PER_PX = 25.4 / 96;
const PORTRAIT = { width: 174, tall: 84, max: 230 };
const LANDSCAPE = { width: 261, max: 145, grow: 1.5 };
const MIN_SCALE = 0.62;

function diagramSize(widthPx, heightPx) {
  const w = widthPx * MM_PER_PX;
  const h = heightPx * MM_PER_PX;
  const preferred = Math.min(1, PORTRAIT.width / w, PORTRAIT.tall / h);
  if (preferred >= MIN_SCALE) return { width: w * preferred, height: h * preferred, landscape: false };
  const relaxed = Math.min(1, PORTRAIT.width / w, PORTRAIT.max / h);
  const wide = Math.min(LANDSCAPE.grow, LANDSCAPE.width / w, LANDSCAPE.max / h);
  if (wide >= relaxed * 1.3) return { width: w * wide, height: h * wide, landscape: true };
  const scale = Math.max(preferred, Math.min(MIN_SCALE, relaxed));
  return { width: w * scale, height: h * scale, landscape: false };
}

// Natural size in pixels of an SVG file, from its viewBox.
function svgSize(file) {
  try {
    const head = fs.readFileSync(file, 'utf8').slice(0, 2000);
    const box = /viewBox="\s*[-\d.]+[ ,]+[-\d.]+[ ,]+([\d.]+)[ ,]+([\d.]+)\s*"/.exec(head);
    return box ? { width: Number(box[1]), height: Number(box[2]) } : null;
  } catch {
    return null;
  }
}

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

// The four Geneos severities. In the first cell of a table row, a code span that
// holds only one of them is drawn as a colored label (the sev classes in the
// style sheets).
const SEVERITIES = new Set(['undefined', 'ok', 'warning', 'critical']);

function severityLabels(md) {
  md.core.ruler.push('severity_labels', (state) => {
    const tokens = state.tokens;
    for (let i = 1; i < tokens.length - 1; i += 1) {
      if (tokens[i].type !== 'td_open' || tokens[i - 1].type !== 'tr_open') continue;
      const inline = tokens[i + 1];
      if (inline.type !== 'inline' || !inline.children) continue;
      for (const child of inline.children) {
        if (child.type === 'code_inline' && SEVERITIES.has(child.content)) child.attrJoin('class', `sev sev-${child.content}`);
      }
    }
  });
  return md;
}

function makeMarkdown() {
  return severityLabels(new MarkdownIt({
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
  }));
}

// ------------------------------------------------------------ documents

// A document is one Markdown source. "abs" is the original path, used to
// resolve links. "file" is the file to read (the Mermaid converted copy).
function makeDocument(root, abs, kind, section) {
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
    section,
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
    if (!targetDoc) return { drop: `not in the guide: ${href}` };
  }

  // In the PDF of one section, a chapter of another section is another file.
  if (ctx.section && targetDoc.section !== ctx.section && targetDoc.section !== 'front') {
    const unknown = fragment && !targetDoc.explicit.has(fragment);
    // A glossary term is common, so it gets no note: the glossary is appendix B of the guide and of the Reference.
    const note = targetDoc.relative === 'reference/glossary.md' ? '' : ` (${targetDoc.where})`;
    return { plain: true, note, check: unknown ? { doc: targetDoc, fragment } : undefined };
  }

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
  const demote = 1;
  let firstHeading = true;
  let lastLandscape = false;

  for (let index = 0; index < tokens.length; index++) {
    const token = tokens[index];
    if (token.type === 'heading_open') {
      const text = inlineText(tokens[index + 1]);
      const level = Number(token.tag.slice(1));
      let slug = slugify(text);
      const count = seen.get(slug) || 0;
      seen.set(slug, count + 1);
      if (count > 0) slug = `${slug}-${count}`;
      const id = firstHeading && level === 1 ? doc.key : `${doc.key}--${slug}`;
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
    if (token.type === 'paragraph_open' && tokens[index + 1] && tokens[index + 1].type === 'inline') {
      const first = tokens[index + 1].children.slice(0, 2).map((child) => child.content).join('');
      const caption = /^<a id="figure-(\d+)"><\/a>$/.exec(first);
      if (caption) {
        const number = Number(caption[1]);
        token.attrJoin('class', 'figure-caption');
        if (lastLandscape) token.attrJoin('class', 'landscape-caption');
        ctx.figures += 1;
        if (number !== ctx.figures) ctx.errors.push(`${doc.relative}: Figure ${number} is out of order, expected Figure ${ctx.figures}`);
      }
      lastLandscape = false;
    }
    if (token.type === 'table_open') fitTable(tokens, index);
    if (token.type !== 'inline') continue;

    const stack = [];
    for (let position = 0; position < token.children.length; position++) {
      const child = token.children[position];
      if (child.type === 'link_open') {
        const result = resolveLink(child.attrGet('href') || '', doc, ctx);
        if (result.plain) {
          // A link into another PDF does not work in every viewer. Show the place instead.
          child.tag = 'span';
          child.attrs = [['class', 'cross-ref']];
          if (result.check) ctx.checks.push({ from: doc.relative, ...result.check });
          stack.push({ note: result.note });
        } else if (result.drop || result.href === '') {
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
        const entry = stack.pop();
        if (entry) child.tag = 'span';
        if (entry && entry.note) {
          const note = new child.constructor('text', '', 0);
          note.content = entry.note;
          token.children.splice(position + 1, 0, note);
          position += 1;
        }
      } else if (child.type === 'image') {
        const src = child.attrGet('src') || '';
        if (!/^[a-z][a-z0-9+.-]*:/i.test(src)) {
          const file = path.resolve(path.dirname(doc.file), src);
          child.attrSet('src', pathToFileURL(file).href);
          const natural = file.endsWith('.svg') ? svgSize(file) : null;
          if (natural) {
            const size = diagramSize(natural.width, natural.height);
            child.attrSet('style', `width:${size.width.toFixed(1)}mm;height:${size.height.toFixed(1)}mm`);
            child.attrJoin('class', 'diagram');
            if (size.landscape && tokens[index - 1] && tokens[index - 1].type === 'paragraph_open' && token.children.length === 1) {
              tokens[index - 1].attrJoin('class', 'landscape-page');
              lastLandscape = true;
              ctx.landscape.push(`${doc.relative}: ${path.basename(file)}`);
            }
          }
        }
      }
    }
  }
  return md.renderer.render(tokens, md.options, env);
}

// Keep narrow table columns, and especially the first one, on one line. A column
// that has only short text does not wrap, as long as the columns together leave
// room for the rest of the table.
const NOWRAP_COLUMN = 34; // characters
const NOWRAP_TOTAL = 62;
const WHOLE_WORDS = 16; // a column with no longer word never breaks a word

function cellWidth(inline) {
  let width = 0;
  for (const child of (inline && inline.children) || []) {
    if (child.type === 'code_inline') width += child.content.length * 1.25;
    else if (child.type === 'text') width += child.content.length;
    else if (child.type === 'softbreak' || child.type === 'hardbreak' || (child.type === 'html_inline' && /^<br/i.test(child.content))) return Infinity;
  }
  return width;
}

// The length of the longest word in a cell.
function longestWord(inline) {
  let longest = 0;
  for (const child of (inline && inline.children) || []) {
    if (child.type === 'text' || child.type === 'code_inline') {
      for (const word of child.content.split(/\s+/)) longest = Math.max(longest, word.length);
    }
  }
  return longest;
}

function fitTable(tokens, start) {
  const cells = []; // { token, column }
  const widths = [];
  const words = [];
  let column = 0;
  let columns = 0;
  let header = false;
  for (let index = start + 1; index < tokens.length && tokens[index].type !== 'table_close'; index++) {
    const token = tokens[index];
    if (token.type === 'thead_open') header = true;
    if (token.type === 'thead_close') header = false;
    if (token.type === 'tr_open') column = 0;
    if (token.type === 'th_open' || token.type === 'td_open') {
      const width = cellWidth(tokens[index + 1]);
      // A heading wraps between words, so only the body cells decide the width.
      widths[column] = Math.max(widths[column] || 0, header ? 0 : width);
      words[column] = Math.max(words[column] || 0, longestWord(tokens[index + 1]));
      cells.push({ token, column, header });
      column += 1;
      columns = Math.max(columns, column);
    }
  }
  const fixed = new Set();
  let total = 0;
  for (let c = 0; c < columns - 1; c++) { // the last column takes the rest
    if (widths[c] <= NOWRAP_COLUMN && total + widths[c] <= NOWRAP_TOTAL) {
      fixed.add(c);
      total += widths[c];
    }
  }
  for (const cell of cells) {
    if (fixed.has(cell.column) && !cell.header) cell.token.attrJoin('class', 'nowrap');
    else if (words[cell.column] <= WHOLE_WORDS) cell.token.attrJoin('class', 'whole'); // wrap between words, not inside them
  }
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
    const partDocs = files.map((name) => makeDocument(root, path.join(dir, name), 'chapter', part.dir));
    partDocs.forEach((doc, number) => {
      doc.where = `Part ${parts.length + 1} - ${part.title}, chapter ${number + 1}`;
    });
    parts.push({ title: part.title, dir: part.dir, docs: partDocs });
    docs.push(...partDocs);
  }
  const appendices = config.appendices.map((relative) => makeDocument(root, path.join(root, relative), 'appendix', 'reference'));
  appendices.forEach((doc, number) => {
    doc.where = `Reference, appendix ${String.fromCharCode(65 + number)}`;
  });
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

function pageCss(footerLeft, headerRight) {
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
@page :first {
  margin: 0;
  background: #070032;
  @top-left { content: none; }
  @top-right { content: none; }
  @bottom-left { content: none; }
  @bottom-right { content: none; }
}
@page landscape {
  size: A4 landscape;
}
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

// ---------------------------------------------------------------- book

function coverHtml(config, date, sectionTitle) {
  const white = logoDataUri('itrs-logo-white.svg');
  return `<section class="cover">
  <img class="cover-logo" src="${white}" alt="ITRS">
  <div class="cover-title">
    <p class="cover-tag">${escapeHtml(config.tag)}</p>
    <h1 class="cover-h1">${escapeHtml(config.title)}</h1>
    <p class="cover-subtitle">${escapeHtml(sectionTitle || config.subtitle)}</p>
  </div>
  <div class="cover-foot">
    <p>Version ${escapeHtml(config.version)}${config.status ? ` (${escapeHtml(config.status.toLowerCase())})` : ''} &middot; ${escapeHtml(date)}</p>
    <p class="cover-disclaimer">${escapeHtml(config.copyright)} ${escapeHtml(config.confidentiality)}</p>
    <p class="cover-disclaimer">${escapeHtml(config.disclaimer)}</p>
  </div>
</section>`;
}

function documentControlHtml(config, date, sectionTitle) {
  const rows = config.history
    .map(
      (row) =>
        `<tr><td>${escapeHtml(row.version)}</td><td>${escapeHtml(row.date)}</td><td>${escapeHtml(row.author)}</td><td>${escapeHtml(row.notes)}</td></tr>`,
    )
    .join('\n');
  return `<section class="front">
<h1 class="front-title">Document Control</h1>
<table class="control">
<tr><th>Title</th><td>${escapeHtml(config.title)}${sectionTitle ? ' - ' + escapeHtml(sectionTitle) : ''}</td></tr>
<tr><th>Version</th><td>${escapeHtml(config.version)}${config.status ? ` (${escapeHtml(config.status.toLowerCase())})` : ''}</td></tr>
<tr><th>Date</th><td>${escapeHtml(date)}</td></tr>
<tr><th>Status</th><td>${escapeHtml(config.status)}</td></tr>
<tr><th>Copyright</th><td>${escapeHtml(config.copyright)}</td></tr>
<tr><th>Confidentiality</th><td>${escapeHtml(config.confidentiality)}</td></tr>
<tr><th>Authors</th><td>${config.authors.map(escapeHtml).join(', ')}</td></tr>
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
<p>The text is set in the Barlow font, which is available under the SIL Open Font License.</p>
</section>`;
}

// The Upcoming Changes page of the web site, from TODO.md, for the front of the PDF.
function upcomingChangesHtml(root) {
  const file = path.join(root, 'TODO.md');
  if (!fs.existsSync(file)) return '';
  const text = fs.readFileSync(file, 'utf8')
    .replace(/^# .*\n/, '')
    .split('\n')
    .filter((line) => !line.startsWith('>'))
    .join('\n');
  const body = new MarkdownIt({ html: false, linkify: false }).render(text)
    .replace(/<table>/g, '<table class="history">')
    .replace(/<h2>/g, '<h2>');
  return `<section class="front">\n<h1 class="front-title">Upcoming Changes</h1>\n${body}</section>`;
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

async function buildBook(rootArg, output, selected) {
  const root = path.resolve(rootArg);
  const config = loadConfig();
  const date = config.date;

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
    h1: 'About This Guide',
    title: 'About This Guide',
    explicit: new Set(),
    headings: [],
    warnings: [],
  };

  const ctx = { section: selected || null, byPath: new Map(), unresolved: [], checks: [], landscape: [], errors: [], figures: 0 };
  for (const doc of [...docs, intro]) ctx.byPath.set(doc.abs, doc);

  // Pass 0: render every document, so that links and headings are known.
  const toc = [];
  let chapterNumber = 0;
  let appendixLetter = 0;
  let partNumber = 0;
  const sections = []; // { section, html }
  let current = 'front';
  const addSection = (html) => sections.push({ section: current, html });

  const introHtml = renderDocument(intro, ctx);
  addSection(`<section class="front intro">\n${introHtml}</section>`);

  const addChapter = (doc, label) => {
    const html = renderDocument(doc, ctx);
    const chapterHeading = doc.headings[0];
    toc.push({ section: current, level: 2, label: `${label}  ${doc.title}`, id: doc.key, heading: `${label} ${doc.title}`.replace(/\s+/g, ' ') });
    for (const heading of doc.headings.slice(1)) {
      if (heading.level === 2) toc.push({ section: current, level: 3, label: heading.text, id: heading.id, heading: heading.text });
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
    current = part.dir;
    toc.push({ section: part.dir, level: 1, label: heading, id, heading: part.title });
    addSection(
      `<section class="part"><p class="part-number">Part ${partNumber}</p><h1 id="${id}" class="part-title">${escapeHtml(part.title)}</h1></section>`,
    );
    if (selected) chapterNumber = 0; // a part PDF numbers its chapters from 1
    for (const doc of part.docs) {
      chapterNumber += 1;
      addSection(addChapter(doc, String(chapterNumber)));
    }
  }

  const appendixId = 'part-appendices';
  current = 'reference';
  toc.push({ section: 'reference', level: 1, label: 'Appendices', id: appendixId, heading: 'Appendices' });
  addSection(
    `<section class="part"><p class="part-number">Reference</p><h1 id="${appendixId}" class="part-title">Appendices</h1></section>`,
  );
  for (const doc of appendices) {
    const label = String.fromCharCode(65 + appendixLetter++);
    addSection(addChapter(doc, label));
  }

  // Fail on links to headings that do not exist in the guide.
  const missing = [];
  for (const check of ctx.checks) {
    const ids = new Set(check.doc.headings.map((heading) => heading.slug));
    if (!ids.has(check.fragment)) missing.push(`${check.from}: #${check.fragment} not found in ${check.doc.relative}`);
  }

  // The footer has the title and the version. The PDF of a section also has the section.
  let sectionTitle = null;
  if (selected) {
    const part = parts.find((candidate) => candidate.dir === selected);
    sectionTitle = part ? `Part ${parts.indexOf(part) + 1}: ${part.title}` : 'Reference';
    if (selected !== 'reference' && !part) throw new Error(`Unknown section: ${selected}`);
  }
  const stage = config.status ? ` (${config.status.toLowerCase()})` : '';
  const footer = `${config.title} v${config.version}${stage}${sectionTitle ? ' - ' + sectionTitle : ''}`;
  const css = [baseCss(), pageCss(footer, config.tag), bookCss()].join('\n');
  const cover = coverHtml(config, date, sectionTitle);
  const buildHtml = (pages) => {
    let body;
    if (selected) {
      const chosen = sections.filter((item) => item.section === selected).map((item) => item.html);
      body = [cover, documentControlHtml(config, date, sectionTitle), upcomingChangesHtml(root), tocHtml(toc.filter((entry) => entry.section === selected), pages), ...chosen].join('\n');
    } else {
      const html = sections.map((item) => item.html);
      body = [cover, documentControlHtml(config, date), upcomingChangesHtml(root), html[0], tocHtml(toc, pages), ...html.slice(1)].join('\n');
    }
    return htmlPage(selected ? `${config.title} - ${sectionTitle}` : config.title, css, body);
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
    for (const entry of toc.filter((candidate) => !selected || candidate.section === selected)) {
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
    if (process.env.BOOK_VERBOSE) for (const message of ctx.landscape) console.error(`landscape page: ${message}`);
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }

  for (const message of ctx.unresolved) console.error(`warning: ${message}`);
  missing.push(...ctx.errors);
  if (missing.length > 0) {
    for (const message of missing) console.error(`error: ${message}`);
    process.exitCode = 1;
  }
}

// ------------------------------------------------------------------ CLI

async function main(argv) {
  const [mode, ...rest] = argv;
  if (mode === 'sections') {
    for (const part of loadConfig().parts) console.log(part.dir);
    console.log('reference');
    return undefined;
  }
  if (mode === 'title' && rest.length === 1) {
    const part = loadConfig().parts.find((candidate) => candidate.dir === rest[0]);
    console.log(part ? part.title : 'Reference');
    return undefined;
  }
  if (mode === 'book' && rest.length === 2) return buildBook(rest[0], rest[1], null);
  if (mode === 'section' && rest.length === 3) return buildBook(rest[0], rest[1], rest[2]);
  throw new Error('Usage: render.cjs book ROOT OUTPUT.pdf | render.cjs section ROOT OUTPUT.pdf SECTION');
}

if (require.main === module) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error);
    process.exit(1);
  });
}

module.exports = { loadConfig, sectionPdfName, slugify, stripPrefix, makeMarkdown, inlineText, escapeHtml };
