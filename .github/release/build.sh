#!/usr/bin/env bash
# Builds dist/artai-counter.zip for a given version.
# Runs inside the GitHub Action (Linux); it is NOT needed by end users.
# Usage: build.sh <version>   e.g. build.sh 1.4.0
set -euo pipefail

VERSION="${1:?Uso: build.sh <versión>}"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

if ! [[ "$VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
    echo "::error::La versión debe tener el formato X.Y.Z (por ejemplo 1.4.0)"; exit 1
fi

CURRENT="$(sed -n "s/^const APP_VERSION = '\([0-9.]*\)';.*/\1/p" counter.js)"
if [ -z "$CURRENT" ]; then
    echo "::error::No se encontró APP_VERSION en counter.js"; exit 1
fi
NEWEST="$(printf '%s\n%s\n' "$CURRENT" "$VERSION" | sort -V | tail -n1)"
if [ "$VERSION" = "$CURRENT" ] || [ "$NEWEST" != "$VERSION" ]; then
    echo "::error::La versión $VERSION debe ser mayor que la actual ($CURRENT)"; exit 1
fi

# Bump the version in the app (constant + cache-busting query strings)
sed -i.bak "s/^const APP_VERSION = '[0-9.]*';/const APP_VERSION = '$VERSION';/" counter.js
sed -i.bak -E "s/(counter\.(css|js))\?v=[0-9.]+/\1?v=$VERSION/g" counter.html
rm -f counter.js.bak counter.html.bak

# Package only what end users need
rm -rf dist
mkdir -p dist/artai-counter/images
cp counter.html counter.css counter.js manual.html dist/artai-counter/
cp images/logo_fed.png dist/artai-counter/images/
cp -R images/manual dist/artai-counter/images/manual
cp .github/release/LEEME.txt dist/artai-counter/LEEME.txt
(cd dist && zip -qr artai-counter.zip artai-counter)

echo "Versión $CURRENT -> $VERSION. Paquete: dist/artai-counter.zip"
