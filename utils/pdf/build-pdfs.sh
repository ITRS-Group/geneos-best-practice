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

LC_ALL=C sort -u "$list" | while IFS= read -r source; do
    relative=${source#"$sources"/}
    destination=$output/${relative%.md}.pdf
    mkdir -p "$(dirname "$destination")"

    mermaid=${source%.md}.mermaid.md
    mmdc -p "$staging/puppeteer.json" -i "$source" -o "$mermaid"
    node /app/pdf/mdpdf.cjs "$mermaid" "$destination" --border=15mm --gh-style
    rm -f "$mermaid"

    compressed=$staging/$(printf '%s' "$relative" | tr '/ ' '__').pdf
    qpdf --object-streams=generate --recompress-flate --compression-level=9 \
        "$destination" "$compressed"
    if [ "$(wc -c < "$compressed")" -lt "$(wc -c < "$destination")" ]; then
        cp "$compressed" "$destination"
    fi
done

cp /usr/local/share/fonts/barlow/OFL.txt "$output/Barlow-OFL.txt"
