'use strict';

const test = require('node:test');
const assert = require('node:assert');
const MarkdownIt = require('markdown-it');
const { embedDiagramFont, parsePrompts, installFenceRule, disclaimerHtml, svgSize, convertAlertTokens, outputPath, versionLabel, formatSize, darkName } = require('./site.cjs');
const { darken } = require('./darken-mermaid.cjs');

function render(source) {
  const md = new MarkdownIt({ html: true });
  const tokens = md.parse(source, {});
  convertAlertTokens(tokens, tokens[0].constructor);
  return md.renderer.render(tokens, md.options, {});
}

test('every alert type becomes a GitHub alert box', () => {
  for (const kind of ['NOTE', 'TIP', 'IMPORTANT', 'WARNING', 'CAUTION']) {
    const html = render(`> [!${kind}]\n> Text here.\n`);
    assert.match(html, new RegExp(`<div class="markdown-alert markdown-alert-${kind.toLowerCase()}">`));
    assert.match(html, /<p class="markdown-alert-title"><svg/);
    assert.match(html, /<p>Text here\.<\/p>/);
    assert.doesNotMatch(html, /\[!/);
  }
});

test('the marker with no space after the quote mark works', () => {
  const html = render('>[!TIP]\n>**BP-X-1:** Do this.\n');
  assert.match(html, /markdown-alert-tip/);
  assert.match(html, /<strong>BP-X-1:<\/strong> Do this\./);
});

test('later paragraphs, lists and nested block quotes stay inside the alert', () => {
  const html = render('> [!WARNING]\n> First.\n>\n> * one\n>\n> * two\n\nAfter.\n');
  assert.match(html, /<div class="markdown-alert markdown-alert-warning">[\s\S]*<li>\n<p>one<\/p>[\s\S]*<\/div>\n<p>After\.<\/p>/);
});

test('an ordinary block quote is not changed', () => {
  const html = render('> Just a quote.\n');
  assert.match(html, /<blockquote>/);
  assert.doesNotMatch(html, /markdown-alert/);
});

test('README files become index pages', () => {
  assert.strictEqual(outputPath('README.md'), 'index.html');
  assert.strictEqual(outputPath('reference/README.md'), 'reference/index.html');
  assert.strictEqual(outputPath('guide/01-getting-started/02-about.md'), 'guide/01-getting-started/02-about.html');
});

test('the version label has the status in brackets, like the PDF footer', () => {
  assert.strictEqual(versionLabel({ version: '2.0', status: 'In review' }), 'v2.0 (in review)');
  assert.strictEqual(versionLabel({ version: '2.1', status: '' }), 'v2.1');
});

test('file sizes and dark diagram names', () => {
  assert.strictEqual(formatSize(236 * 1024), '236 KB');
  assert.strictEqual(formatSize(3.5 * 1048576), '3.5 MB');
  assert.strictEqual(darkName('guide/x/a.mermaid-1.svg'), 'guide/x/a.mermaid-1.dark.svg');
});

test('darken switches the theme and the pastel colors but not the status colors', () => {
  const source = [
    '%%{init: {"theme": "base", "themeVariables": {"fontSize": "14px", "primaryColor": "#f3f4f6", "lineColor": "#6b7280"}}}%%',
    '  classDef top fill:#e5e7eb,stroke:#9ca3af,color:#111827',
    '  classDef ok fill:#2e7d32,stroke:#1b5e20,color:#ffffff',
    '  style B fill:#fff,stroke:#999,stroke-dasharray: 4 3',
  ].join('\n');
  const result = darken(source);
  assert.match(result, /"theme":"dark"/);
  assert.match(result, /"fontSize":"14px"/);
  assert.doesNotMatch(result, /primaryColor|lineColor/);
  assert.match(result, /classDef top fill:#374151,stroke:#9ca3af,color:#f3f4f6/);
  assert.match(result, /classDef ok fill:#2e7d32,stroke:#1b5e20,color:#ffffff/);
  assert.match(result, /style B fill:#111729/);
});

test('the disclaimer has a link to the documentation, on a new line', () => {
  const html = disclaimerHtml({ disclaimer: 'This document is written by us. Read it together with the ITRS Geneos product documentation.' });
  assert.match(html, /us\.<br>Read it together with the <a href="https:\/\/docs\.itrsgroup\.com\/docs\/geneos\/current\/index\.html">ITRS Geneos product documentation<\/a>\.$/);
});

test('svgSize reads the viewBox', () => {
  const fs = require('node:fs');
  const os = require('node:os');
  const file = require('node:path').join(fs.mkdtempSync(require('node:path').join(os.tmpdir(), 'svg-')), 'a.svg');
  fs.writeFileSync(file, '<svg width="100%" viewBox="4 4 364.04 1072.4"></svg>');
  assert.deepStrictEqual(svgSize(file), { width: 364, height: 1072 });
});

test('darken handles an init line with single quotes and spaces', () => {
  const result = darken("%%{ init: { 'theme': 'neutral', 'flowchart': { 'curve': 'basis' } } }%%\nflowchart LR");
  assert.match(result, /"theme":"dark"/);
  assert.match(result, /"curve":"basis"/);
});

test('shell prompts: $ is a user, # is root only in console blocks, output is not a command', () => {
  const parsed = parsePrompts('$ geneos ls\nname  type\n# a comment in the output\n$ geneos start \\\n  gateway\n', 'bash');
  assert.deepStrictEqual(parsed.map((l) => [l.prompt, l.command]), [['$', true], [null, false], [null, false], ['$', true], [null, true]]);
  const root = parsePrompts('# systemctl restart x\n$ geneos ls\n', 'console');
  assert.deepStrictEqual(root.map((l) => l.prompt), ['#', '$']);
  assert.strictEqual(parsePrompts('geneos ls\n# comment\n', 'bash'), null);
});

test('the copy button is only for code, and prompts are not copied', () => {
  const md = new MarkdownIt({ html: true });
  installFenceRule(md);
  const render = (source) => md.render(source);
  assert.match(render('```text\n/opt\n```\n'), /<pre data-copy="no">/);
  assert.match(render('```\n/opt\n```\n'), /<pre data-copy="no">/);
  assert.match(render('```xml\n<a/>\n```\n'), /<pre data-copy="yes">/);
  const html = render('```bash\n$ geneos ls\nname\n```\n');
  assert.match(html, /data-copy-text="geneos ls"/);
  assert.match(html, /<span class="prompt prompt-user"[^>]*>\$ <\/span>geneos ls/);
  assert.match(html, /\nname\n/);
});

test('a diagram that uses Barlow carries the faces it needs, and only those', () => {
  const fs = require('node:fs');
  const os = require('node:os');
  const path = require('node:path');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fonts-'));
  for (const name of ['Barlow-Regular.ttf', 'Barlow-Bold.ttf', 'Barlow-Italic.ttf']) fs.writeFileSync(path.join(dir, name), name);
  const plain = '<svg><style>#a{font-family:"Barlow", Arial;}</style></svg>';
  const out = embedDiagramFont(plain, dir);
  assert.match(out, /@font-face\{font-family:Barlow;font-weight:400/);
  assert.doesNotMatch(out, /font-weight:700/);
  assert.match(embedDiagramFont('<svg><style>#a{font-family:Barlow;}</style><g style="font-weight: bold"></g></svg>', dir), /font-weight:700/);
  // A diagram in another font, or one that already has the font, is not changed.
  const other = '<svg><style>#a{font-family:Arial;}</style></svg>';
  assert.strictEqual(embedDiagramFont(other, dir), other);
  assert.strictEqual(embedDiagramFont(out, dir), out);
  fs.rmSync(dir, { recursive: true });
});
