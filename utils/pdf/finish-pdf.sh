#!/bin/sh
set -eu

# finish-pdf.sh IN.pdf OUT.pdf TITLE
#
# Makes the PDF from Chrome smaller and converts it to PDF/A-2b for archives.
# Ghostscript embeds the fonts again, so the type faces do not change. It
# keeps the bookmarks and the links. The colors are sRGB, as in the source.

in=$1
out=$2
title=${3:-Geneos Best Practice Guide}
author=${PDF_AUTHOR:-ITRS Professional Services}
copyright=${PDF_COPYRIGHT:-Copyright 2026 ITRS Group. All Rights Reserved.}

gsdir=$(dirname "$(find /usr/share/ghostscript -name PDFA_def.ps | head -1)")
icc=/usr/share/color/icc/ghostscript/srgb.icc
work=$(mktemp -d /tmp/finish.XXXXXXXX)
trap 'rm -rf "$work"' EXIT HUP INT TERM

escape() { printf '%s' "$1" | sed -e 's/\\/\\\\/g' -e 's/(/\\(/g' -e 's/)/\\)/g'; }

# The PDF/A definition: the output intent and the document information.
cat > "$work/PDFA_def.ps" <<PS
%!
[ /Title ($(escape "$title"))
  /Author ($(escape "$author"))
  /Subject (Geneos best practice)
  /Keywords ($(escape "$copyright"))
  /Creator (geneos-best-practice PDF build)
  /DOCINFO pdfmark
[/_objdef {icc_PDFA} /type /stream /OBJ pdfmark
[{icc_PDFA} <</N 3>> /PUT pdfmark
[{icc_PDFA} ($icc) (r) file /PUT pdfmark
[/_objdef {OutputIntent_PDFA} /type /dict /OBJ pdfmark
[{OutputIntent_PDFA} <<
  /Type /OutputIntent
  /S /GTS_PDFA1
  /DestOutputProfile {icc_PDFA}
  /OutputConditionIdentifier (sRGB)
  /Info (sRGB IEC61966-2.1)
>> /PUT pdfmark
[{Catalog} <</OutputIntents [ {OutputIntent_PDFA} ]>> /PUT pdfmark
PS

gs -q -dBATCH -dNOPAUSE -dSAFER --permit-file-read="$icc" \
    -sDEVICE=pdfwrite -dPDFA=2 -dPDFACompatibilityPolicy=1 \
    -sColorConversionStrategy=RGB -sProcessColorModel=DeviceRGB \
    -dCompatibilityLevel=1.7 \
    -dEmbedAllFonts=true -dSubsetFonts=true -dCompressFonts=true \
    -dDetectDuplicateImages=true -dFastWebView=false \
    -dAutoFilterColorImages=false -dColorImageFilter=/FlateEncode \
    -dDownsampleColorImages=true -dColorImageResolution=150 -dColorImageDownsampleThreshold=1.1 \
    -dPreserveMarkedContent=true \
    -sOutputFile="$work/out.pdf" \
    -I"$gsdir" "$work/PDFA_def.ps" "$in"

# Pack the objects as tightly as the PDF/A rules allow. PDF/A-2 allows object streams.
qpdf --object-streams=generate --recompress-flate --compression-level=9 "$work/out.pdf" "$work/packed.pdf" || cp "$work/out.pdf" "$work/packed.pdf"
if [ "$(wc -c < "$work/packed.pdf")" -lt "$(wc -c < "$work/out.pdf")" ]; then
    cp "$work/packed.pdf" "$out"
else
    cp "$work/out.pdf" "$out"
fi
