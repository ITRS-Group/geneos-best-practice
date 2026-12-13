#!/bin/sh
set -eu

# Build the GitHub Pages site. Mounts: the repository at /work (read only) and
# the output folder at /output. If /pdf has PDFs from "make pdf", the site
# includes them and links to them.

work=/work
output=/output
staging=$(mktemp -d /tmp/geneos-best-practice-site.XXXXXXXX)
sources=$staging/sources
trap 'rm -rf "$staging"' EXIT HUP INT TERM

mkdir -p "$sources"
cp -a "$work"/. "$sources"/
printf '%s\n' '{ "args": ["--no-sandbox"] }' > "$staging/puppeteer.json"

# Diagrams are drawn to fit the text in the font that the converter has. This image has
# Barlow, so every diagram uses it, as the rest of the site does. A diagram is an image,
# so the reader's browser cannot use the site font for it. site.cjs puts the Barlow faces
# that a diagram needs inside its SVG, and the text has the same widths as when it was
# drawn. Open Sans is the fallback. mermaid-config.json sets the font for the diagrams that
# set none (and its themeCSS sets it on the text of the diagram types that ignore the
# font setting, such as block diagrams), and the lines below replace the font that
# some diagrams set themselves.
grep -rl --include='*.md' 'fontFamily' "$sources/guide" "$sources/reference" | while IFS= read -r source; do
    sed -i -E 's/"fontFamily": "[^"]*"/"fontFamily": "Barlow, \\"Open Sans\\", sans-serif"/g' "$source"
done
mermaid_config=/app/site/mermaid-config.json
mermaid_config_dark=/app/site/mermaid-config-dark.json

# Convert the Mermaid diagrams. The site builder reads X.mermaid.md beside X.md.
find "$sources/README.md" "$sources/guide" "$sources/reference" -type f -name '*.md' ! -name '*.mermaid.md' | LC_ALL=C sort | while IFS= read -r source; do
    mmdc -p "$staging/puppeteer.json" -c "$mermaid_config" -i "$source" -o "${source%.md}.mermaid.md"
done

# Dark mode diagrams. darken-mermaid.cjs changes the theme and the light colors
# in each diagram, and the copy goes to the same path in $dark.
dark=$staging/dark
mkdir -p "$dark"
grep -rl --include='*.md' '^```mermaid' "$sources/guide" "$sources/reference" | LC_ALL=C sort | while IFS= read -r source; do
    relative=${source#"$sources"/}
    mkdir -p "$dark/$(dirname "$relative")"
    node /app/site/darken-mermaid.cjs < "$source" > "$dark/$relative"
    mmdc -p "$staging/puppeteer.json" -c "$mermaid_config_dark" -b transparent -i "$dark/$relative" -o "$dark/${relative%.md}.mermaid.md" > /dev/null
done

find "$output" -mindepth 1 -delete 2>/dev/null || true
if [ -d /pdf ] && [ -n "$(ls -A /pdf 2>/dev/null)" ]; then
    node /app/site/site.cjs "$sources" "$output" --pdf /pdf --dark "$dark"
else
    node /app/site/site.cjs "$sources" "$output" --dark "$dark"
fi

# Build the search index. Only the pages with data-pagefind-body are indexed.
pagefind --site "$output" --quiet
