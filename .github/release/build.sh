#!/usr/bin/env bash
# Builds dist/artai-shuaijiao.zip for a given version.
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
PKG=artai-shuaijiao
rm -rf dist
mkdir -p "dist/$PKG/images"
cp counter.html counter.css counter.js manual.html crear-acceso-directo.bat "dist/$PKG/"
cp images/logo_fed.png images/logo_artai.ico "dist/$PKG/images/"
cp -R images/manual "dist/$PKG/images/manual"
cp .github/release/LEEME.txt "dist/$PKG/LEEME.txt"
(cd dist && zip -qr "$PKG.zip" "$PKG")
# Installs older than the rename (<= 1.4.x) download "artai-counter.zip" from
# the old repo URL, which GitHub redirects here: publish the same zip under that
# name too so they can still update.
cp "dist/$PKG.zip" dist/artai-counter.zip

echo "Versión $CURRENT -> $VERSION. Paquete: dist/$PKG.zip (+ copia dist/artai-counter.zip)"
