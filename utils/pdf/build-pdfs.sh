#!/bin/sh
set -eu

# Builds the PDFs of the Geneos best practice guide:
#
#   geneos-best-practice-guide.pdf          the whole guide
#   geneos-best-practice-NN-NAME.pdf        one PDF for each part of the guide
#   geneos-best-practice-reference.pdf      the reference pages
#
# PDF_TARGET is "all" (default), "book" (the whole guide only) or "sections".

work=/work
output=/output
staging=$(mktemp -d /tmp/geneos-best-practice.XXXXXXXX)
sources=$staging/sources
trap 'rm -rf "$staging"' EXIT HUP INT TERM

mkdir -p "$sources"
cp -a "$work"/. "$sources"/
printf '%s\n' '{ "args": ["--no-sandbox"] }' > "$staging/puppeteer.json"
find "$output" -type f -name '*.pdf' -delete
find "$output" -mindepth 1 -type d -empty -delete
rm -f "$output/Barlow-OFL.txt"

# Convert the Mermaid diagrams of every Markdown file that has them, one time.
# The renderer reads the converted copy, X.mermaid.md, beside each X.md.
grep -rl --include='*.md' '^```mermaid' "$sources/guide" "$sources/reference" | LC_ALL=C sort | while IFS= read -r source; do
    mmdc -p "$staging/puppeteer.json" -i "$source" -o "${source%.md}.mermaid.md" > /dev/null
done

# Finish a PDF: make it smaller and make it PDF/A-2b for archives.
finish() {
    /app/pdf/finish-pdf.sh "$1" "$2" "$3"
}

target=${PDF_TARGET:-all}

if [ "$target" = all ] || [ "$target" = sections ]; then
    for section in $(node /app/pdf/render.cjs sections); do
        raw=$staging/raw.pdf
        node /app/pdf/render.cjs section "$sources" "$raw" "$section"
        finish "$raw" "$output/geneos-best-practice-$(basename "$section").pdf" "Geneos Best Practice Guide - $(node /app/pdf/render.cjs title "$section")"
    done
fi

if [ "$target" = all ] || [ "$target" = book ]; then
    raw=$staging/raw.pdf
    node /app/pdf/render.cjs book "$sources" "$raw"
    finish "$raw" "$output/geneos-best-practice-guide.pdf" "Geneos Best Practice Guide"
fi

cp /usr/local/share/fonts/barlow/OFL.txt "$output/Barlow-OFL.txt"
