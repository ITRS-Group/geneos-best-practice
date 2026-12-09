#!/bin/sh
set -eu

work=/work
output=/output
staging=$(mktemp -d /tmp/geneos-best-practice.XXXXXXXX)
sources=$staging/sources
trap 'rm -rf "$staging"' EXIT HUP INT TERM

mkdir -p "$sources"
cp -a "$work"/. "$sources"/
printf '%s\n' '{ "args": ["--no-sandbox"] }' > "$staging/puppeteer.json"
find "$output" -type f -name '*.pdf' -delete
rm -f "$output/Barlow-OFL.txt"

add_sources() {
    root=$1
    if [ "${2:-}" = top-level ]; then
        find "$root" -maxdepth 1 -type f -name '*.md' -print
        return
    fi
    find "$root" -type f -name '*.md' -print
}

list=$staging/list
: > "$list"
add_sources "$sources" top-level >> "$list"
for directory in guide/01-introduction guide/02-installation guide/03-security guide/04-planning guide/05-configuration guide/06-operations reference; do
    add_sources "$sources/$directory" >> "$list"
done

old_ifs=$IFS
IFS=:
for directory in ${PDF_SUBDIRS:-}; do
    [ -n "$directory" ] || continue
    case "$directory" in
        /*|.|..|../*|*/../*|*/..)
            printf 'Invalid PDF subdirectory: %s\n' "$directory" >&2
            exit 1
            ;;
    esac
    if [ ! -d "$sources/$directory" ]; then
        printf 'PDF subdirectory does not exist: %s\n' "$directory" >&2
        exit 1
    fi
    add_sources "$sources/$directory" >> "$list"
done
IFS=$old_ifs

# Convert the Mermaid diagrams of every Markdown file one time. The renderer
# reads the converted copy, X.mermaid.md, beside each X.md.
find "$sources" -type f -name '*.md' ! -name '*.mermaid.md' | LC_ALL=C sort | while IFS= read -r source; do
    mmdc -p "$staging/puppeteer.json" -i "$source" -o "${source%.md}.mermaid.md"
done

compress() {
    pdf=$1
    compressed=$staging/compressed.pdf
    qpdf --object-streams=generate --recompress-flate --compression-level=9 \
        "$pdf" "$compressed"
    if [ "$(wc -c < "$compressed")" -lt "$(wc -c < "$pdf")" ]; then
        cp "$compressed" "$pdf"
    fi
}

target=${PDF_TARGET:-all}

if [ "$target" = all ] || [ "$target" = files ]; then
    LC_ALL=C sort -u "$list" | while IFS= read -r source; do
        relative=${source#"$sources"/}
        destination=$output/${relative%.md}.pdf
        mkdir -p "$(dirname "$destination")"
        node /app/pdf/render.cjs single "$source" "$destination" --root "$sources"
        compress "$destination"
    done
fi

if [ "$target" = all ] || [ "$target" = book ]; then
    book=$output/geneos-best-practice-guide.pdf
    node /app/pdf/render.cjs book "$sources" "$book"
    compress "$book"
fi

cp /usr/local/share/fonts/barlow/OFL.txt "$output/Barlow-OFL.txt"
