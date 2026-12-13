#!/usr/bin/env node
'use strict';

// Static site builder for GitHub Pages.
//
//   site.cjs ROOT OUTPUT_DIR [--pdf PDF_DIR] [--dark DARK_DIR]
//
// Every Markdown file in README.md, guide/ (the parts in utils/pdf/book/book.json)
// and reference/ becomes an HTML page at the same path. README.md becomes
// index.html. Links use relative paths, so the site works under any base path.
// GitHub alerts (NOTE, TIP, IMPORTANT, WARNING, CAUTION) are rendered as
// GitHub renders them. Mermaid diagrams must already be converted to SVG
// (see build-site.sh); the builder reads X.mermaid.md when it exists.
// Links to files that are not in the site go to the repository on GitHub.
// DARK_DIR holds a second set of diagrams for dark mode, in the same layout
// (see darken-mermaid.cjs). Each page has a contents drawer, breadcrumbs, a
// Site menu (theme, font, downloads), search (Pagefind runs afterwards,
// see build-site.sh), copy buttons on code blocks and a footer with the
// version. README.md is not a page: index.html is the landing page.

const fs = require('node:fs');
const path = require('node:path');
const { loadConfig, sectionPdfName, slugify, stripPrefix, makeMarkdown, inlineText, escapeHtml } = require('../pdf/render.cjs');
const { convertHtmlEntities } = require('../pdf/prepare.cjs');

const HERE = __dirname;
const PDF_ASSETS = path.join(HERE, '..', 'pdf', 'assets');
const REPO_URL = (process.env.SITE_REPO_URL || 'https://github.com/ITRS-Group/geneos-best-practice').replace(/\/$/, '');
const BRANCH = process.env.SITE_BRANCH || 'main';
const FONT_DIR = process.env.SITE_FONT_DIR || '/usr/local/share/fonts/barlow';

// A diagram is an image, so the reader's browser cannot use the site font for its text.
// A diagram that uses Barlow carries the font inside the SVG (only the faces it needs,
// as data URLs), and the text then has the same widths as when the diagram was drawn.
const DIAGRAM_FACES = [
  { file: 'Barlow-Regular.ttf', weight: 400, style: 'normal', needed: () => true },
  { file: 'Barlow-Bold.ttf', weight: 700, style: 'normal', needed: (svg) => /font-weight:\s*(bold|[6-9]00)|<strong|<b>/i.test(svg) },
  { file: 'Barlow-Italic.ttf', weight: 400, style: 'italic', needed: (svg) => /font-style:\s*italic|<em|<i>/i.test(svg) },
];

function embedDiagramFont(svg, fontDir = FONT_DIR) {
  if (!/font-family:[^;}]*Barlow/i.test(svg) || /@font-face/.test(svg)) return svg;
  const rules = DIAGRAM_FACES.filter((face) => face.needed(svg) && fs.existsSync(path.join(fontDir, face.file))).map((face) => {
    const data = fs.readFileSync(path.join(fontDir, face.file)).toString('base64');
    return `@font-face{font-family:Barlow;font-weight:${face.weight};font-style:${face.style};src:url(data:font/ttf;base64,${data}) format("truetype");}`;
  });
  if (!rules.length) return svg;
  return svg.replace('<style>', `<style>${rules.join('')}`);
}

function copyDiagram(from, to) {
  fs.writeFileSync(to, embedDiagramFont(fs.readFileSync(from, 'utf8')));
}

const ALERTS = {
  note: ['Note', 'M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8Zm8-6.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM6.5 7.75A.75.75 0 0 1 7.25 7h1a.75.75 0 0 1 .75.75v2.75h.25a.75.75 0 0 1 0 1.5h-2a.75.75 0 0 1 0-1.5h.25v-2h-.25a.75.75 0 0 1-.75-.75ZM8 6a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z'],
  tip: ['Tip', 'M8 1.5c-2.363 0-4 1.69-4 3.75 0 .984.424 1.625.984 2.304l.214.253c.223.264.47.556.673.848.284.411.537.896.621 1.49a.75.75 0 0 1-1.484.211c-.04-.282-.163-.547-.37-.847a8.456 8.456 0 0 0-.542-.68c-.084-.1-.173-.205-.268-.32C3.201 7.75 2.5 6.766 2.5 5.25 2.5 2.31 4.863 0 8 0s5.5 2.31 5.5 5.25c0 1.516-.701 2.5-1.328 3.259-.095.115-.184.22-.268.319-.207.245-.383.453-.541.681-.208.3-.33.565-.37.847a.751.751 0 0 1-1.485-.212c.084-.593.337-1.078.621-1.489.203-.292.45-.584.673-.848.075-.088.147-.173.213-.253.561-.679.985-1.32.985-2.304 0-2.06-1.637-3.75-4-3.75ZM5.75 12h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1 0-1.5ZM6 15.25a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 0 1.5h-2.5a.75.75 0 0 1-.75-.75Z'],
  important: ['Important', 'M0 1.75C0 .784.784 0 1.75 0h12.5C15.216 0 16 .784 16 1.75v9.5A1.75 1.75 0 0 1 14.25 13H8.06l-2.573 2.573A1.458 1.458 0 0 1 3 14.543V13H1.75A1.75 1.75 0 0 1 0 11.25Zm1.75-.25a.25.25 0 0 0-.25.25v9.5c0 .138.112.25.25.25h2a.75.75 0 0 1 .75.75v2.19l2.72-2.72a.749.749 0 0 1 .53-.22h6.5a.25.25 0 0 0 .25-.25v-9.5a.25.25 0 0 0-.25-.25Zm7 2.25v2.5a.75.75 0 0 1-1.5 0v-2.5a.75.75 0 0 1 1.5 0ZM9 9a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z'],
  warning: ['Warning', 'M6.457 1.047c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0 1 14.082 15H1.918a1.75 1.75 0 0 1-1.543-2.575Zm1.763.707a.25.25 0 0 0-.44 0L1.698 13.132a.25.25 0 0 0 .22.368h12.164a.25.25 0 0 0 .22-.368Zm.53 3.996v2.5a.75.75 0 0 1-1.5 0v-2.5a.75.75 0 0 1 1.5 0ZM9 11a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z'],
  caution: ['Caution', 'M4.47.22A.749.749 0 0 1 5 0h6c.199 0 .389.079.53.22l4.25 4.25c.141.14.22.331.22.53v6a.749.749 0 0 1-.22.53l-4.25 4.25A.749.749 0 0 1 11 16H5a.749.749 0 0 1-.53-.22L.22 11.53A.749.749 0 0 1 0 11V5c0-.199.079-.389.22-.53Zm.84 1.28L1.5 5.31v5.38l3.81 3.81h5.38l3.81-3.81V5.31L10.69 1.5ZM8 4a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 8 4Zm0 8a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z'],
};

// ---------------------------------------------------------------- helpers

const toPosix = (p) => p.split(path.sep).join('/');

function outputPath(relative) {
  // README.md becomes index.html in its own directory.
  const dir = path.posix.dirname(relative);
  const base = path.posix.basename(relative, '.md');
  const name = base === 'README' ? 'index' : base;
  return (dir === '.' ? '' : dir + '/') + name + '.html';
}

function relativeUrl(fromFile, toFile) {
  const rel = path.posix.relative(path.posix.dirname(fromFile), toFile);
  return rel === '' ? path.posix.basename(toFile) : rel;
}

// ----------------------------------------------------------------- alerts

// Turn "> [!TIP]" block quotes into GitHub style alert boxes.
function convertAlertTokens(tokens, Token) {
  for (let i = 0; i < tokens.length - 2; i++) {
    const open = tokens[i];
    if (open.type !== 'blockquote_open' || tokens[i + 1].type !== 'paragraph_open' || tokens[i + 2].type !== 'inline') continue;
    const inline = tokens[i + 2];
    const match = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*(?:\n|$)/i.exec(inline.content);
    if (!match) continue;
    const kind = match[1].toLowerCase();

    let close = -1;
    for (let j = i + 1; j < tokens.length; j++) {
      if (tokens[j].type === 'blockquote_close' && tokens[j].level === open.level) {
        close = j;
        break;
      }
    }
    if (close === -1) continue;

    open.tag = 'div';
    open.attrSet('class', `markdown-alert markdown-alert-${kind}`);
    tokens[close].tag = 'div';

    // Drop the marker line. If it was alone in its paragraph, drop the paragraph.
    const breakAt = inline.children.findIndex((child) => child.type === 'softbreak');
    if (breakAt === -1) {
      tokens.splice(i + 1, 3);
      close -= 3;
    } else {
      inline.children.splice(0, breakAt + 1);
      inline.content = inline.content.slice(match[0].length);
    }

    const [title, icon] = ALERTS[kind];
    const html = new Token('html_block', '', 0);
    html.content = `<p class="markdown-alert-title"><svg class="octicon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="${icon}"></path></svg>${title}</p>\n`;
    tokens.splice(i + 1, 0, html);
  }
}

// ------------------------------------------------------------------ pages

function readSource(root, relative) {
  const abs = path.join(root, relative);
  const processed = abs.replace(/\.md$/, '.mermaid.md');
  const file = fs.existsSync(processed) ? processed : abs;
  const source = fs.readFileSync(file, 'utf8');
  const first = /^# (.*)$/m.exec(source);
  return {
    relative,
    abs,
    file,
    source,
    out: outputPath(relative),
    h1: first ? first[1].trim() : relative,
    title: first ? stripPrefix(first[1]) : relative,
    explicit: new Set([...source.matchAll(/<a id="([^"]+)"><\/a>/g)].map((m) => m[1])),
    headings: [],
  };
}

function listDocs(root, config) {
  const nav = [];
  const docs = [];
  const add = (relative) => {
    const doc = readSource(root, relative);
    docs.push(doc);
    return doc;
  };
  // README.md is the repository page. Links to it go to the landing page.
  const home = add('README.md');
  home.landing = true;
  const list = (dir) =>
    fs
      .readdirSync(path.join(root, dir))
      .filter((n) => n.endsWith('.md') && !n.endsWith('.mermaid.md'))
      .sort();
  for (const part of config.parts) {
    const group = { key: part.dir, title: part.title, summary: part.summary || '', docs: [] };
    group.docs = list(part.dir).map((n) => add(`${part.dir}/${n}`));
    group.docs.forEach((d) => (d.group = group));
    nav.push(group);
  }
  const reference = { key: 'reference', title: 'Reference', summary: 'The index of best practice statements, the glossary and the roles.', docs: [] };
  reference.docs = list('reference').map((n) => add(`reference/${n}`));
  reference.docs.forEach((d) => (d.group = reference));
  nav.push(reference);

  // The pages about the guide itself: the document control page is made from
  // document-control.json, and the upcoming changes page is TODO.md.
  const about = { key: 'about', title: 'About', summary: 'The version history and the upcoming changes.', docs: [] };
  const control = {
    relative: 'document-control.md',
    abs: path.join(root, 'document-control.md'),
    file: path.join(root, 'document-control.md'),
    source: controlMarkdown(config),
    out: 'document-control.html',
    h1: 'Document Control',
    title: 'Document Control',
    explicit: new Set(),
    headings: [],
    virtual: true,
  };
  docs.push(control);
  const todo = add('TODO.md');
  todo.out = 'todo.html';
  about.docs = [control, todo];
  about.docs.forEach((d) => (d.group = about));
  nav.push(about);
  return { docs, nav, home };
}

// The text of the Document Control page, like the Document Control page of the PDFs: the same
// fields, the history and the release notes, from document-control.json.
function controlMarkdown(config) {
  const cell = (text) => String(text ?? '').replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ');
  const rows = [
    ['Title', config.title],
    ['Version', versionLabel(config)],
    ['Date', config.date],
    ['Status', config.status || 'Released'],
    ['Copyright', config.copyright],
    ['Authors', (config.authors || []).join(', ')],
  ];
  const history = [...(config.history || [])];
  return [
    '# Document Control',
    '',
    'This page is the web version of the Document Control page in the PDF files. Both come from the same record, so they always agree.',
    '',
    '| | |',
    '|---|---|',
    ...rows.map(([name, value]) => `| **${name}** | ${cell(value)} |`),
    '',
    '## Document History',
    '',
    'The newest version is first. The notes are the release notes of each version.',
    '',
    '| Version | Date | Author | Notes |',
    '|---|---|---|---|',
    ...history.map((row) => `| ${cell(row.version)} | ${cell(row.date)} | ${cell(row.author)} | ${cell(row.notes)} |`),
    '',
    '## Upcoming Changes',
    '',
    'The page [Upcoming Changes](TODO.md) lists the work planned for the next releases.',
    '',
    '## Archived Guides',
    '',
    'The guides before version 2.0 (version 1.x) are kept in the [Archived Guides](archived-guides/README.md) area of the repository.',
    '',
    '## Status of This Document',
    '',
    cell(config.disclaimer).replace('ITRS Geneos product documentation', `[ITRS Geneos product documentation](${GENEOS_DOCS_URL})`),
    '',
  ].join('\n');
}

function resolveHref(href, doc, ctx) {
  if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('//')) return { href };
  const hash = href.indexOf('#');
  const target = hash === -1 ? href : href.slice(0, hash);
  const fragment = hash === -1 ? '' : decodeURIComponent(href.slice(hash + 1));
  if (!target) return { href: fragment ? `#${fragment}` : '' };

  const abs = path.resolve(path.dirname(doc.abs), target);
  const targetDoc = ctx.byPath.get(abs);
  if (targetDoc) {
    const url = relativeUrl(doc.out, targetDoc.out) + (fragment ? `#${fragment}` : '');
    return { href: url, check: fragment ? { doc: targetDoc, fragment } : null };
  }
  const relative = toPosix(path.relative(ctx.root, abs));
  if (relative.startsWith('..') || !fs.existsSync(abs)) return { drop: `broken link ${href}` };
  const kind = fs.statSync(abs).isDirectory() ? 'tree' : 'blob';
  return { href: `${REPO_URL}/${kind}/${BRANCH}/${relative}${fragment ? '#' + fragment : ''}`, external: true };
}

// The size of an SVG file in pixels, from its viewBox.
function svgSize(file) {
  if (!file.endsWith('.svg') || !fs.existsSync(file)) return null;
  const match = /viewBox="[-\d.]+ [-\d.]+ ([\d.]+) ([\d.]+)"/.exec(fs.readFileSync(file, 'utf8').slice(0, 2000));
  return match ? { width: Math.round(Number(match[1])), height: Math.round(Number(match[2])) } : null;
}

// Code blocks. A copy button is only for code and configuration, not for text such as
// directory trees, so the language decides. In a shell block, a line that starts with "$ "
// is a command that a user types and, in a "console" block, "# " is a command that root
// types. The prompt is shown, but it is not selectable and it is not copied, and neither are
// the lines of output that follow a command.
const COPY_LANGUAGES = new Set(['bash', 'sh', 'shell', 'zsh', 'console', 'shell-session', 'powershell', 'bat', 'cron', 'rule', 'xml', 'yaml', 'yml', 'json', 'ini', 'toml', 'properties', 'sql', 'python', 'javascript', 'js', 'diff', 'dockerfile', 'html', 'css']);
const SHELL_LANGUAGES = new Set(['bash', 'sh', 'shell', 'zsh', 'console', 'shell-session']);
const ROOT_PROMPT_LANGUAGES = new Set(['console', 'shell-session']);

// Split the lines of a shell block into prompts, commands and output. Returns null when
// the block has no prompt, and then the whole block is copied.
function parsePrompts(content, language) {
  const root = ROOT_PROMPT_LANGUAGES.has(language);
  const lines = content.replace(/\n$/, '').split('\n');
  const parsed = [];
  let continued = false;
  let any = false;
  for (const line of lines) {
    let prompt = null;
    let text = line;
    if (line.startsWith('$ ')) prompt = '$';
    else if (root && line.startsWith('# ')) prompt = '#';
    if (prompt) {
      text = line.slice(2);
      any = true;
      parsed.push({ prompt, text, command: true });
      continued = /\\\s*$/.test(text);
    } else if (continued) {
      parsed.push({ prompt: null, text: line, command: true });
      continued = /\\\s*$/.test(line);
    } else {
      parsed.push({ prompt: null, text: line, command: false });
    }
  }
  return any ? parsed : null;
}

function installFenceRule(md) {
  const defaultFence = md.renderer.rules.fence;
  md.renderer.rules.fence = (toks, idx, options, environment, self) => {
    const token = toks[idx];
    const language = (token.info || '').trim().split(/\s+/)[0].toLowerCase();
    const copy = COPY_LANGUAGES.has(language);
    const prompts = SHELL_LANGUAGES.has(language) ? parsePrompts(token.content, language) : null;
    let html;
    let attributes = ` data-copy="${copy ? 'yes' : 'no'}"`;
    if (prompts) {
      // Highlight the commands and output without the prompts, then put the prompts back.
      const body = prompts.map((l) => l.text).join('\n');
      const highlighted = options.highlight ? options.highlight(body, language, '') : '';
      const lines = (highlighted || escapeHtml(body)).split('\n');
      const out = lines.map((line, i) => {
        const p = prompts[i] && prompts[i].prompt;
        if (!p) return line;
        const kind = p === '#' ? 'root' : 'user';
        const title = p === '#' ? 'Run as root' : 'Run as a user';
        return `<span class="prompt prompt-${kind}" title="${title}" aria-hidden="true">${p} </span>${line}`;
      });
      html = `<pre><code class="language-${escapeHtml(language)}">${out.join('\n')}\n</code></pre>\n`;
      attributes += ` data-copy-text="${escapeHtml(prompts.filter((l) => l.command).map((l) => l.text).join('\n'))}"`;
    } else {
      html = defaultFence(toks, idx, options, environment, self);
    }
    return html.replace('<pre>', `<pre${attributes}>`);
  };
}

// The dark copy of a diagram sits beside the light one: X.svg and X.dark.svg.
function darkName(image) {
  return image.replace(/\.svg$/, '.dark.svg');
}

function renderBody(doc, ctx) {
  const md = makeMarkdown();
  const env = {};
  const tokens = md.parse(convertHtmlEntities(doc.source), env);
  convertAlertTokens(tokens, tokens[0].constructor);
  const seen = new Map();
  let first = true;

  for (let index = 0; index < tokens.length; index++) {
    const token = tokens[index];
    if (token.type === 'heading_open') {
      const text = inlineText(tokens[index + 1]);
      const level = Number(token.tag.slice(1));
      let slug = slugify(text);
      const count = seen.get(slug) || 0;
      seen.set(slug, count + 1);
      if (count > 0) slug = `${slug}-${count}`;
      token.attrSet('id', slug);
      doc.headings.push({ level, text, slug });
      if (first && level === 1) {
        first = false;
        token.attrJoin('class', 'page-title');
        // The header names the guide, so the page title drops the prefix.
        const textToken = tokens[index + 1].children.find((c) => c.type === 'text');
        if (textToken) textToken.content = stripPrefix(textToken.content);
      } else {
        // Appended after the heading text by the renderer rule below.
        token.meta = { anchor: slug };
      }
    }
    if (token.type !== 'inline') continue;
    const stack = [];
    for (const child of token.children) {
      if (child.type === 'link_open') {
        const result = resolveHref(child.attrGet('href') || '', doc, ctx);
        if (result.drop || result.href === '') {
          child.tag = 'span';
          child.attrs = [['class', 'unresolved-link']];
          stack.push(true);
          if (result.drop) ctx.warnings.push(`${doc.relative}: ${result.drop}`);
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
          const imageAbs = path.resolve(path.dirname(doc.file), src);
          const imageRel = toPosix(path.relative(ctx.root, imageAbs));
          ctx.images.add(imageRel);
          child.attrSet('src', relativeUrl(doc.out, imageRel));
          if (!child.attrGet('loading')) child.attrSet('loading', 'lazy');
          // A diagram is shown at its own size, or smaller when the page is narrower. Without
          // a size the browser stretches an SVG with a relative width to the whole column.
          const size = svgSize(imageAbs);
          if (size) {
            child.attrSet('width', String(size.width));
            child.attrSet('height', String(size.height));
          }
          // A diagram with a dark version is shown as one of two images.
          if (ctx.darkDir && fs.existsSync(path.join(ctx.darkDir, imageRel))) {
            ctx.darkImages.add(imageRel);
            child.meta = { dark: relativeUrl(doc.out, darkName(imageRel)) };
          }
        }
      }
    }
  }

  // Heading anchor links, as GitHub shows them.
  const defaultRule = md.renderer.rules.heading_close;
  md.renderer.rules.heading_close = (toks, idx, options, environment, self) => {
    const openIdx = (() => {
      for (let k = idx - 1; k >= 0; k--) if (toks[k].type === 'heading_open') return k;
      return -1;
    })();
    const meta = toks[openIdx]?.meta;
    const link = meta?.anchor ? `<a class="anchor" href="#${meta.anchor}" aria-label="Link to this section">${icon('link', 18)}</a>` : '';
    const closing = defaultRule ? defaultRule(toks, idx, options, environment, self) : self.renderToken(toks, idx, options);
    return link + closing;
  };
  installFenceRule(md);
  const imageRule = md.renderer.rules.image || ((toks, idx, options, environment, self) => self.renderToken(toks, idx, options));
  md.renderer.rules.image = (toks, idx, options, environment, self) => {
    const token = toks[idx];
    if (!token.meta || !token.meta.dark) return imageRule(toks, idx, options, environment, self);
    const lightSrc = token.attrGet('src');
    token.attrJoin('class', 'img-light');
    const light = imageRule(toks, idx, options, environment, self);
    token.attrs = token.attrs.filter(([name, value]) => !(name === 'class' && value === 'img-light'));
    token.attrSet('src', token.meta.dark);
    token.attrJoin('class', 'img-dark');
    const dark = imageRule(toks, idx, options, environment, self);
    token.attrSet('src', lightSrc);
    return light + dark;
  };
  md.renderer.rules.table_open = () => '<div class="table-wrap"><table>\n';
  md.renderer.rules.table_close = () => '</table></div>\n';
  return md.renderer.render(tokens, md.options, env);
}

// --------------------------------------------------------------- template

const ICONS = {
  search: '<path d="M11.5 7a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Zm-.9 4.6a6 6 0 1 1 1-1l3.4 3.4-1 1-3.4-3.4Z"/>',
  gear: '<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M1.5 4.5H5M9 4.5h5.5M1.5 11.5H8M12 11.5h2.5"/><circle cx="7" cy="4.5" r="2"/><circle cx="10" cy="11.5" r="2"/></g>',
  chevron: '<path d="M9.8 2.7 4.5 8l5.3 5.3 1.1-1.1L6.7 8l4.2-4.2-1.1-1.1Z"/>',
  download: '<path d="M7.25 1h1.5v6.9l2.2-2.2 1.1 1.1L8 10.6 3.95 6.8l1.1-1.1 2.2 2.2V1ZM2 13h12v1.5H2V13Z"/>',
  copy: '<path d="M0 6.75C0 5.78.78 5 1.75 5h1.5v1.5h-1.5a.25.25 0 0 0-.25.25v7.5c0 .14.11.25.25.25h7.5a.25.25 0 0 0 .25-.25v-1.5H11v1.5A1.75 1.75 0 0 1 9.25 16h-7.5A1.75 1.75 0 0 1 0 14.25v-7.5ZM5 1.75C5 .78 5.78 0 6.75 0h7.5C15.22 0 16 .78 16 1.75v7.5A1.75 1.75 0 0 1 14.25 11h-7.5A1.75 1.75 0 0 1 5 9.25v-7.5Zm1.75-.25a.25.25 0 0 0-.25.25v7.5c0 .14.11.25.25.25h7.5a.25.25 0 0 0 .25-.25v-7.5a.25.25 0 0 0-.25-.25h-7.5Z"/>',
  check: '<path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.75.75 0 0 1 1.06-1.06L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z"/>',
  // The chain used for heading links on docs.itrsgroup.com (24 x 24, see VIEWBOXES).
  link: '<path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/>',
  file: '<path d="M2 1.75C2 .78 2.78 0 3.75 0h6.59c.46 0 .9.18 1.23.51l2.92 2.92c.33.33.51.77.51 1.23v9.59A1.75 1.75 0 0 1 13.25 16h-9.5A1.75 1.75 0 0 1 2 14.25V1.75Zm1.75-.25a.25.25 0 0 0-.25.25v12.5c0 .14.11.25.25.25h9.5a.25.25 0 0 0 .25-.25V6h-2.75A1.75 1.75 0 0 1 9 4.25V1.5H3.75Zm6.75.06v2.69c0 .14.11.25.25.25h2.69L10.5 1.56Z"/>',
};

const VIEWBOXES = { link: '0 0 24 24' };

function icon(name, size = 16) {
  return `<svg class="icon" viewBox="${VIEWBOXES[name] || '0 0 16 16'}" width="${size}" height="${size}" aria-hidden="true" fill="currentColor">${ICONS[name]}</svg>`;
}

const GENEOS_DOCS_URL = 'https://docs.itrsgroup.com/docs/geneos/current/index.html';

// The disclaimer of the document control, for the web: "Read it together with the ITRS
// Geneos product documentation." goes on a new line, and the name of the documentation
// links to the home page of the Geneos documentation.
function disclaimerHtml(config, { inline = false } = {}) {
  return escapeHtml(config.disclaimer || '')
    .replace(/\s+(Read it together with)/, inline ? ' $1' : '<br>$1')
    .replace('ITRS Geneos product documentation', `<a href="${GENEOS_DOCS_URL}">ITRS Geneos product documentation</a>`);
}

// "v2.0 (in review)": the version and the status, as in the footer of the PDF.
function versionLabel(config) {
  return `v${config.version}` + (config.status ? ` (${String(config.status).toLowerCase()})` : '');
}

function formatSize(bytes) {
  return bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

// Runs before the page is drawn, so that the saved theme, font and drawer
// state are in place without a flash. The defaults are in the style sheet, so
// the page also works without JavaScript.
const HEAD_SCRIPT = `(function(){var r=document.documentElement;r.classList.remove('no-js');r.classList.add('js');try{var s=localStorage;var t=s.getItem('gbp-theme')||'system';r.dataset.themePref=t;r.dataset.theme=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light';r.dataset.font=s.getItem('gbp-font')||'barlow';var z=parseInt(s.getItem('gbp-zoom'),10);var f=1,m=1;if(z>=80&&z<=140){m=z/100;f=1+(m-1)/2;r.style.setProperty('--zoom',z/100);r.style.setProperty('--zoom-chrome',f);}var w=matchMedia('(min-width: 1000px)').matches;if(w){var d=s.getItem('gbp-drawer'),o=s.getItem('gbp-on-page'),l=d?d==='open':innerWidth-300*f>=780*m,q=o?o==='open':innerWidth-540*f>=960*m;if(l&&q&&innerWidth-540*f<860*m){if(!d&&o)l=false;else if(d&&!o)q=false;}if(l)r.classList.add('drawer-open');if(q)r.classList.add('on-page-open');if(d)r.classList.add('drawer-saved');if(o)r.classList.add('on-page-saved');}else if(sessionStorage.getItem('gbp-keep')==='1'){sessionStorage.removeItem('gbp-keep');r.classList.add('drawer-shown');}}catch(e){r.dataset.theme='light';}})();`;

function headHtml({ doc, up, title, description, rootUrl }) {
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<meta name="site-root" content="${escapeHtml(rootUrl)}">
<meta name="color-scheme" content="light dark">
<link rel="icon" href="${up('assets/itrs-logo.svg')}">
<script>${HEAD_SCRIPT}</script>
<link rel="stylesheet" href="${up('assets/site.css')}">
<script src="${up('assets/site.js')}" defer></script>`;
}

// The links that offer the PDFs and the Markdown of the page.
function downloadLinks({ doc, ctx, up, config }) {
  const links = [];
  const group = doc.group;
  if (group && ctx.pdfs.has(group.key)) {
    links.push({ href: up('pdf/' + sectionPdfName(group.key)), label: `${group.title} (PDF)`, hint: 'This section', size: ctx.pdfSizes.get(group.key) });
  }
  if (ctx.pdfs.has('book')) {
    links.push({ href: up('pdf/geneos-best-practice-guide.pdf'), label: `${config.title} (PDF)`, hint: 'The whole guide', size: ctx.pdfSizes.get('book') });
  }
  if (group && !doc.virtual) {
    links.push({ href: up(doc.relative), label: `${doc.title} (Markdown)`, hint: 'This chapter', md: true });
  }
  return links;
}

function headerHtml({ doc, up, config, ctx }) {
  const links = downloadLinks({ doc, ctx, up, config });
  const menuLinks = links
    .map(
      (l) =>
        `<li><a href="${l.href}" download>${icon(l.md ? 'file' : 'download')}<span><strong>${escapeHtml(l.hint)}</strong><em>${escapeHtml(l.label)}${l.size ? ' - ' + l.size : ''}</em></span></a></li>`,
    )
    .join('\n');
  const all = ctx.pdfs.size ? `<li><a href="${up('index.html')}#downloads">${icon('download')}<span><strong>All downloads</strong><em>Every part, as PDF</em></span></a></li>` : '';
  return `<header class="top">
  <a class="brand" href="${up('index.html')}"><img src="${up('assets/itrs-logo-white.svg')}" alt="ITRS"><span class="brand-tag">${escapeHtml(config.tag)}</span></a>
  <a class="brand-title" href="${up('index.html')}">${escapeHtml(config.title)}</a>
  <a class="version-pill" href="${up('document-control.html')}" title="Version and status of this guide. Open the document control page.">${escapeHtml(versionLabel(config))}</a>
  <span class="top-actions">
    <button class="top-btn" id="search-open" type="button" aria-label="Search the guide" title="Search ( / )">${icon('search')}<span class="top-btn-text">Search</span><kbd>/</kbd></button>
    <button class="top-btn" id="settings-open" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="settings" aria-label="Site settings and downloads" title="Site settings and downloads">${icon('gear')}<span class="top-btn-text">Site</span></button>
  </span>
  <div class="menu" id="settings" role="dialog" aria-label="Site settings and downloads" hidden>
    <div class="seg" role="group" aria-label="Theme" data-setting="theme"><span class="seg-label">Theme</span>
      <button type="button" data-value="system">System</button><button type="button" data-value="light">Light</button><button type="button" data-value="dark">Dark</button>
    </div>
    <div class="seg" role="group" aria-label="Font" data-setting="font"><span class="seg-label">Font</span>
      <button type="button" data-value="barlow">Barlow</button><button type="button" data-value="system">System</button>
    </div>
    <div class="seg seg-range" role="group" aria-label="Text size"><label class="seg-label" for="zoom-range">Text size</label>
      <input type="range" id="zoom-range" min="80" max="140" step="5" value="100" title="Make the text of the page smaller or larger. You can also pinch the text, or hold Ctrl and use the mouse wheel."><output id="zoom-out" for="zoom-range">100%</output>
    </div>
    <p class="menu-reset"><button type="button" id="settings-reset" title="Forget the saved theme, font, text size and drawer choices">Reset to defaults</button></p>
    <p class="menu-title">Download</p>
    <ul class="menu-links">
${menuLinks}
${all}
    </ul>
  </div>
</header>
<dialog id="search-dialog" aria-label="Search"><button class="dialog-close" id="search-close" type="button" aria-label="Close search">&times;</button><div id="search"></div></dialog>`;
}

function footerHtml({ config, up, downloads = false }) {
  const note = downloads ? ' To download the PDFs or the Markdown source of a chapter, use the Site button at the top of the page.' : '';
  return `<footer class="site-foot">
  <p class="foot-title"><a href="${up('index.html')}">${escapeHtml(config.title)}</a> <a class="foot-version" href="${up('document-control.html')}">${escapeHtml(versionLabel(config))}</a> <span class="foot-date">${escapeHtml(config.date)}</span></p>
  <p class="foot-text">${escapeHtml(config.copyright)} ${disclaimerHtml(config, { inline: true })}${note}</p>
</footer>`;
}

function drawerHtml({ doc, nav, up }) {
  const items = nav
    .map((group) => {
      if (group !== doc.group) {
        return `<li class="sec"><a class="sec-link" href="${up(group.docs[0].out)}">${escapeHtml(group.title)}</a></li>`;
      }
      const chapters = group.docs
        .map((d) => `<li><a href="${up(d.out)}"${d === doc ? ' aria-current="page"' : ''}>${escapeHtml(d.title)}</a></li>`)
        .join('\n');
      return `<li class="sec current"><span class="sec-name">${escapeHtml(group.title)}</span><ul>\n${chapters}\n</ul></li>`;
    })
    .join('\n');
  return `<aside class="drawer" id="drawer" aria-label="Contents">
  <nav class="drawer-inner" aria-label="Contents">
    <p class="drawer-title"><a href="${up('index.html')}">Contents</a></p>
    <ol class="drawer-list">
${items}
    </ol>
  </nav>
  <div class="ribbon-wrap">
    <button class="ribbon" id="drawer-toggle" type="button" aria-controls="drawer" aria-expanded="true" title="Show or hide the contents">${icon('chevron', 14)}<span>Contents</span></button>
    <button class="ribbon-x" id="drawer-reset" type="button" aria-label="Use the default for Contents" title="Forget your choice and use the default for Contents">&times;</button>
  </div>
</aside>
<div class="scrim" id="scrim" hidden></div>`;
}

function breadcrumbsHtml({ doc, up, config }) {
  const crumbs = [`<li><a href="${up('index.html')}">Guide</a></li>`];
  if (doc.group) crumbs.push(`<li><a href="${up(doc.group.docs[0].out)}">${escapeHtml(doc.group.title)}</a></li>`);
  crumbs.push(`<li aria-current="page">${escapeHtml(doc.title)}</li>`);
  return `<nav class="crumbs" aria-label="Breadcrumb"><ol>${crumbs.join('')}</ol></nav>`;
}

function pageHtml({ doc, body, nav, config, ctx, prev, next, rootUrl }) {
  const up = (file) => relativeUrl(doc.out, file);
  const root = rootUrl || (path.posix.relative(path.posix.dirname(doc.out), '.') || '.') + '/';
  const pageTitle = `${doc.title} - ${config.title}`;

  const toc = doc.headings.filter((h) => h.level === 2 || h.level === 3);
  const tocHtml =
    toc.length > 1
      ? `<aside class="on-page" id="on-page" aria-label="On this page">
  <nav class="on-page-inner" aria-label="On this page"><p>On this page</p><ul>${toc
    .map((h) => `<li class="l${h.level}"><a href="#${h.slug}">${escapeHtml(h.text)}</a></li>`)
    .join('')}</ul></nav>
  <div class="ribbon-wrap ribbon-wrap-right">
    <button class="ribbon ribbon-right" id="on-page-toggle" type="button" aria-controls="on-page" aria-expanded="false" title="Show or hide the headings of this page">${icon('chevron', 14)}<span>On this page</span></button>
    <button class="ribbon-x" id="on-page-reset" type="button" aria-label="Use the default for On this page" title="Forget your choice and use the default for On this page">&times;</button>
  </div>
</aside>`
      : '';

  const links = downloadLinks({ doc, ctx, up, config });
  const section = links.find((l) => !l.md && l.hint === 'This section');
  const printNote = `<p class="print-note">This is the web version of the guide. For a printed copy, use the PDF of ${
    section ? `this section (${escapeHtml(sectionPdfName(doc.group.key))})` : 'the guide'
  } or the whole guide (geneos-best-practice-guide.pdf), from ${escapeHtml(ctx.siteUrl)}/#downloads</p>`;

  const pagerLink = (target, kind) =>
    `<a class="${kind}" href="${up(target.out)}" rel="${kind === 'prev' ? 'prev' : 'next'}" title="${escapeHtml(target.title)}"><span class="dir">${kind === 'prev' ? 'Previous' : 'Next'}</span><strong>${escapeHtml(target.title)}</strong><small>${
      target.group ? escapeHtml(target.group.title) : '&nbsp;'
    }</small></a>`;
  const pager =
    prev || next
      ? `<nav class="pager" aria-label="Previous and next chapter">${prev ? pagerLink(prev, 'prev') : ''}${next ? pagerLink(next, 'next') : ''}</nav>`
      : '';

  return `<!DOCTYPE html>
<html lang="en" class="no-js">
<head>
${headHtml({ doc, up, title: pageTitle, description: config.subtitle, rootUrl: root })}
</head>
<body class="has-drawer${tocHtml ? ' has-on-page' : ''}">
${headerHtml({ doc, up, config, ctx })}
${doc.group ? drawerHtml({ doc, nav, up }) : ''}
<div class="layout">
  <div class="page">
    <main id="content">
      ${doc.group ? breadcrumbsHtml({ doc, up, config }) : ''}
      ${printNote}
      <article class="markdown-body"${doc.group ? ' data-pagefind-body' : ''}>
${body}
      </article>
      ${pager}
      ${footerHtml({ config, up, downloads: true })}
    </main>
  </div>
</div>
${tocHtml}
</body>
</html>
`;
}

// The landing page: a light version of the cover of the PDF, the downloads,
// the parts of the guide and the introduction.
function landingHtml({ doc, body, nav, config, ctx }) {
  const up = (file) => relativeUrl(doc.out, file);
  const first = nav[0].docs[0];
  const bookPdf = ctx.pdfs.has('book');

  const partCards = nav
    .filter((group) => group.key !== 'about')
    .map((group, index) => {
      const pdf = ctx.pdfs.has(group.key)
        ? `<a class="btn small" href="${up('pdf/' + sectionPdfName(group.key))}" download>${icon('download')}PDF <span class="size">${ctx.pdfSizes.get(group.key)}</span></a>`
        : '';
      const label = group.key === 'reference' ? 'Reference' : `Part ${index + 1}`;
      return `<li class="card">
  <p class="card-kicker">${label}</p>
  <h3><a href="${up(group.docs[0].out)}">${escapeHtml(group.title)}</a></h3>
  <p>${escapeHtml(group.summary)}</p>
  <p class="card-meta">${group.docs.length} ${group.docs.length === 1 ? 'chapter' : 'chapters'}</p>
  ${pdf ? `<p class="card-actions">${pdf}</p>` : ''}
</li>`;
    })
    .join('\n');

  const bookCard = bookPdf
    ? `<div class="book-card">
  <div>
    <p class="card-kicker">The whole guide</p>
    <h3>${escapeHtml(config.title)}</h3>
    <p>One PDF with every part and the reference, with a contents page, numbered figures and the best practice index. ${escapeHtml(versionLabel(config))}, ${escapeHtml(config.date)}.</p>
  </div>
  <a class="btn primary" href="${up('pdf/geneos-best-practice-guide.pdf')}" download>${icon('download')}Download the PDF <span class="size">${ctx.pdfSizes.get('book')}</span></a>
</div>`
    : '';

  const downloads = ctx.pdfs.size
    ? `<section class="downloads" id="downloads">
  <h2>Download the guide</h2>
  <p>Prefer to read offline or to print? Every part is also a PDF, built from the same text as this site. Each chapter page also offers its Markdown source from the Site menu.</p>
  ${bookCard}
</section>`
    : '';

  return `<!DOCTYPE html>
<html lang="en" class="no-js">
<head>
${headHtml({ doc, up, title: config.title, description: config.subtitle, rootUrl: './' })}
</head>
<body class="landing">
${headerHtml({ doc, up, config, ctx })}
<div class="layout">
<main id="content" class="landing-main">
  <section class="hero">
    <img class="hero-logo img-light" src="${up('assets/itrs-logo.svg')}" alt="ITRS">
    <img class="hero-logo img-dark" src="${up('assets/itrs-logo-white.svg')}" alt="ITRS">
    <p class="hero-tag">${escapeHtml(config.tag)}</p>
    <div class="hero-title">
      <h1>${escapeHtml(config.title)}</h1>
      <p class="hero-subtitle">${escapeHtml(config.subtitle)}</p>
    </div>
    <p class="hero-version"><a class="version-pill" href="${up('document-control.html')}">${escapeHtml(versionLabel(config))}</a> <span>${escapeHtml(config.date)}</span> <span>${escapeHtml(config.copyright)}</span></p>
    <p class="hero-actions">
      <a class="btn primary big" href="${up(first.out)}">Start reading</a>
      ${bookPdf ? `<a class="btn big" href="${up('pdf/geneos-best-practice-guide.pdf')}" download>${icon('download')}Download the PDF <span class="size">${ctx.pdfSizes.get('book')}</span></a>` : ''}
    </p>
    <p class="hero-note disclaimer">${disclaimerHtml(config)}</p>
  </section>
${downloads}
  <section class="parts" id="parts" data-pagefind-body>
    <h2>The guide at a glance</h2>
    <ul class="cards">
${partCards}
    </ul>
    <p class="about-links"><a href="${up('document-control.html')}">Document control and release notes</a> <a href="${up('todo.html')}">Upcoming changes</a> <a href="${REPO_URL}/tree/${BRANCH}/archived-guides">Archived guides (version 1.x)</a></p>
  </section>
  <section class="about">
    <article class="markdown-body">
${body}
    </article>
  </section>
  ${footerHtml({ config, up })}
</main>
</div>
</body>
</html>
`;
}

// ------------------------------------------------------------------ build

function main(argv) {
  const [rootArg, outArg, ...rest] = argv;
  if (!rootArg || !outArg) throw new Error('Usage: site.cjs ROOT OUTPUT_DIR [--pdf PDF_DIR] [--dark DARK_DIR]');
  const root = path.resolve(rootArg);
  const out = path.resolve(outArg);
  const option = (name) => (rest.indexOf(name) === -1 ? null : path.resolve(rest[rest.indexOf(name) + 1]));
  const pdfDir = option('--pdf');
  const darkDir = option('--dark');
  const config = loadConfig();

  const { docs, nav, home } = listDocs(root, config);
  const flat = nav.flatMap((group) => group.docs);
  const ctx = {
    root,
    byPath: new Map(docs.map((d) => [d.abs, d])),
    warnings: [],
    checks: [],
    images: new Set(),
    darkImages: new Set(),
    darkDir: darkDir && fs.existsSync(darkDir) ? darkDir : null,
    pdfs: new Set(),
    pdfSizes: new Map(),
    siteUrl: (process.env.SITE_URL || 'https://itrs-group.github.io/geneos-best-practice').replace(/\/$/, ''),
  };

  if (pdfDir && fs.existsSync(pdfDir)) {
    const addPdf = (key, name) => {
      const file = path.join(pdfDir, name);
      if (!fs.existsSync(file)) return;
      ctx.pdfs.add(key);
      ctx.pdfSizes.set(key, formatSize(fs.statSync(file).size));
    };
    for (const section of [...config.parts.map((part) => part.dir), 'reference']) addPdf(section, sectionPdfName(section));
    addPdf('book', 'geneos-best-practice-guide.pdf');
  }

  // The landing page text is Markdown, with links relative to the repository root.
  const landingSource = fs.readFileSync(path.join(HERE, 'landing.md'), 'utf8');
  const landing = {
    relative: 'README.md',
    abs: home.abs,
    file: home.abs,
    source: landingSource,
    out: 'index.html',
    title: config.title,
    explicit: new Set(),
    headings: [],
  };

  const bodies = new Map(docs.filter((d) => !d.landing).map((doc) => [doc, renderBody(doc, ctx)]));
  const landingBody = renderBody(landing, ctx);

  // Check the fragments of internal links.
  let failed = false;
  for (const check of ctx.checks) {
    const ids = new Set(check.doc.headings.map((h) => h.slug));
    if (check.doc.landing) continue;
    if (!ids.has(check.fragment) && !check.doc.explicit.has(check.fragment)) {
      console.error(`error: ${check.from}: no heading or anchor "${check.fragment}" in ${check.doc.relative}`);
      failed = true;
    }
  }
  for (const message of ctx.warnings) console.error(`warning: ${message}`);

  fs.mkdirSync(path.join(out, 'assets', 'fonts'), { recursive: true });
  const homeStub = { out: 'index.html', title: 'Guide home', group: null };
  for (const doc of flat) {
    const index = flat.indexOf(doc);
    const html = pageHtml({
      doc,
      body: bodies.get(doc),
      nav,
      config,
      ctx,
      prev: index > 0 ? flat[index - 1] : homeStub,
      next: index < flat.length - 1 ? flat[index + 1] : null,
    });
    const target = path.join(out, doc.out);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, html);
    // The Markdown source, to download beside the page.
    if (!doc.virtual) fs.copyFileSync(doc.abs, path.join(out, doc.relative));
  }
  fs.writeFileSync(path.join(out, 'index.html'), landingHtml({ doc: landing, body: landingBody, nav, config, ctx }));

  for (const image of ctx.images) {
    const target = path.join(out, image);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    if (image.endsWith('.svg')) copyDiagram(path.join(root, image), target);
    else fs.copyFileSync(path.join(root, image), target);
  }
  for (const image of ctx.darkImages) {
    copyDiagram(path.join(ctx.darkDir, image), path.join(out, darkName(image)));
  }

  fs.copyFileSync(path.join(PDF_ASSETS, 'itrs-logo.svg'), path.join(out, 'assets', 'itrs-logo.svg'));
  fs.copyFileSync(path.join(PDF_ASSETS, 'itrs-logo-white.svg'), path.join(out, 'assets', 'itrs-logo-white.svg'));
  fs.copyFileSync(path.join(HERE, 'site.css'), path.join(out, 'assets', 'site.css'));
  fs.copyFileSync(path.join(HERE, 'site.js'), path.join(out, 'assets', 'site.js'));
  if (fs.existsSync(FONT_DIR)) {
    for (const name of fs.readdirSync(FONT_DIR)) {
      if (name.endsWith('.ttf') || name === 'OFL.txt') fs.copyFileSync(path.join(FONT_DIR, name), path.join(out, 'assets', 'fonts', name));
    }
  }
  if (pdfDir && fs.existsSync(pdfDir)) fs.cpSync(pdfDir, path.join(out, 'pdf'), { recursive: true });

  fs.writeFileSync(path.join(out, '.nojekyll'), '');
  // The 404 page is served from any path, so its links must not be relative.
  const base = (process.env.SITE_BASE ?? '/geneos-best-practice').replace(/\/$/, '');
  fs.writeFileSync(
    path.join(out, '404.html'),
    pageHtml({
      doc: { relative: '404.md', out: '404.html', title: 'Page not found', headings: [], group: null },
      body: '<h1 class="page-title">Page not found</h1>\n<p>This page does not exist. Use the search, or go to the <a href="index.html">home page</a>.</p>',
      nav,
      config,
      ctx,
      prev: null,
      next: null,
      rootUrl: `${base}/`,
    }).replace(/(href|src)="(?![a-z][a-z0-9+.-]*:|#|\/)([^"]*)"/gi, (m, attr, value) => `${attr}="${base}/${value}"`),
  );

  console.log(`Wrote ${docs.length - 1} pages and the landing page to ${out}`);
  if (failed) process.exitCode = 1;
}

if (require.main === module) main(process.argv.slice(2));

module.exports = { embedDiagramFont, parsePrompts, installFenceRule, disclaimerHtml, svgSize, convertAlertTokens, resolveHref, outputPath, versionLabel, formatSize, darkName };
