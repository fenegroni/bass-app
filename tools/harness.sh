#!/usr/bin/env bash
# Usage: tools/harness.sh index.html test.js
# Runs the page script up to the lesson runtime in Node, with DOM stubs, then the test file.
f=$1; t=$2
end=$(grep -n '^let G=null' "$f" | cut -d: -f1)
{
cat <<'S'
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[]};
globalThis.localStorage={getItem:()=>null,setItem:()=>{}};
globalThis.ResizeObserver=class{observe(){}unobserve(){}};
globalThis.location={hash:''};globalThis.history={replaceState(){}};
S
start=$(grep -n "^<script>" "$f" | tail -1 | cut -d: -f1); sed -n "$((start+2)),$((end-1))p" "$f"
cat "$t"
} > /tmp/run.js
node /tmp/run.js
