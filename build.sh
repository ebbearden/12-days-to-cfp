#!/bin/sh
# Run this after every edit to cfp-calendar.js. It regenerates the two ready-to-use files:
#   12-days-to-cfp.html   ONE self-contained page. Host this file and point the CMS "Iframe Embed" at its URL.
#   embed-snippet.html    The block to paste into a CMS "Custom Script" element instead (no hosting needed).
cd "$(dirname "$0")" || exit 1
if grep -qi '</script' cfp-calendar.js; then echo "cfp-calendar.js contains </script, which would break the page. Not built." >&2; exit 1; fi

awk '
  /<script src="cfp-calendar.js"><\/script>/ {
    print "  <script>"
    while ((getline line < "cfp-calendar.js") > 0) print line
    close("cfp-calendar.js")
    print "  </script>"
    next
  }
  /Standalone page: use this file for local preview/ { print "  <!-- 12 Days to CFP: self-contained page for the Iframe Embed. Generated from cfp-calendar.js; do not edit here. -->"; next }
  { print }
' index.html > 12-days-to-cfp.html

{
  printf '%s\n' '<!-- 12 Days to CFP: paste this whole block into a "Custom Script" element. Generated from cfp-calendar.js; do not edit here. -->'
  printf '%s\n' '<div id="cfp-12-days"></div>'
  printf '%s\n' '<script>'
  cat cfp-calendar.js
  printf '%s\n' '</script>'
} > embed-snippet.html

echo "Wrote 12-days-to-cfp.html ($(wc -c < 12-days-to-cfp.html | tr -d ' ') bytes) and embed-snippet.html ($(wc -c < embed-snippet.html | tr -d ' ') bytes)"
