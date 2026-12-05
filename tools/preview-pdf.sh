#!/usr/bin/env sh
# Interim PDF preview with Pandoc, until the Report Exporter port is ready.
# Needs: pandoc, xelatex, DejaVu fonts.
# Usage: tools/preview-pdf.sh <input.md> <output.pdf> <version> <date>
set -eu

input="$1"
output="$2"
version="$3"
date="$4"
dir="$(dirname "$0")"

pandoc "$input" \
  --from markdown+lists_without_preceding_blankline \
  --lua-filter "$dir/pandoc/callouts.lua" \
  --pdf-engine=xelatex \
  --toc \
  -V geometry:a4paper,margin=25mm \
  -V mainfont="DejaVu Sans" \
  -V monofont="DejaVu Sans Mono" \
  -M date="Issue $version, $date" \
  -o "$output"

echo "wrote $output"
