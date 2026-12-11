#!/usr/bin/env node
'use strict';

// Rewrite the Mermaid blocks of a Markdown file for a dark page, so that the site
// can show a second set of diagrams in dark mode.
//
//   darken-mermaid.cjs < X.md > dark/X.md
//
// Some diagrams set a light theme and light colors in their own %%{init}%% line
// and classDef or style lines, and those win over the command line theme. This
// switches the theme to dark, removes the light theme colors, and darkens the
// pastel fills. Status colors (green, amber, red and grey with white text) are
// kept, because their meaning does not depend on the page.

const PASTEL_FILLS = new Map([
  ['#e5e7eb', '#374151'],
  ['#dbeafe', '#1e3a5f'],
  ['#dcfce7', '#14532d'],
  ['#fff', '#111729'],
  ['#ffffff', '#111729'],
  ['#f3f4f6', '#1f2937'],
]);
const THEME_COLORS = ['primaryColor', 'primaryBorderColor', 'primaryTextColor', 'secondaryColor', 'tertiaryColor', 'lineColor', 'background'];
const LIGHT_TEXT = '#f3f4f6';
const DARK_TEXT = new Set(['#111827', '#1f2937', '#000', '#000000']);

// The init line is JSON in some diagrams and a JavaScript object with single quotes in others.
function parseInit(text) {
  try {
    return JSON.parse(text);
  } catch {
    return JSON.parse(text.replace(/'/g, '"'));
  }
}

function darkenInit(text) {
  return text.replace(/%%\{\s*init:\s*(\{.*\})\s*\}%%/g, (match, json) => {
    try {
      const options = parseInit(json);
      options.theme = 'dark';
      if (options.themeVariables) {
        for (const key of THEME_COLORS) delete options.themeVariables[key];
      }
      return `%%{init: ${JSON.stringify(options)}}%%`;
    } catch {
      return match;
    }
  });
}

function darkenLine(line) {
  if (!/^\s*(classDef|style)\s/.test(line)) return line;
  const fill = /fill:(#[0-9a-f]{3,6})\b/i.exec(line);
  if (!fill) return line;
  const replacement = PASTEL_FILLS.get(fill[1].toLowerCase());
  if (!replacement) return line;
  return line
    .replace(fill[0], `fill:${replacement}`)
    .replace(/color:(#[0-9a-f]{3,6})\b/i, (m, color) => (DARK_TEXT.has(color.toLowerCase()) ? `color:${LIGHT_TEXT}` : m));
}

function darken(text) {
  return darkenInit(text).split('\n').map(darkenLine).join('\n');
}

if (require.main === module) {
  let input = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk) => (input += chunk));
  process.stdin.on('end', () => process.stdout.write(darken(input)));
}

module.exports = { darken };
