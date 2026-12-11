#!/usr/bin/env bash
set -euo pipefail

REPO=wispnote/wispnote
VERSION=${1:-}

if [[ ! "$VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo "Give the version: make desktop-release VERSION=0.1.1" >&2
  exit 1
fi

TAG="desktop-v$VERSION"
cd "$(dirname "$0")/.."

git fetch --quiet origin main --tags

if [ -n "$(git status --porcelain)" ]; then
  echo "Working tree is not clean. Commit or stash first." >&2
  exit 1
fi

if [ "$(git rev-parse HEAD)" != "$(git rev-parse origin/main)" ]; then
  echo "HEAD is not origin/main. Push or pull first." >&2
  exit 1
fi

if [ -n "$(git tag -l "$TAG")" ]; then
  echo "$TAG already exists." >&2
  exit 1
fi

echo "Releasing WispNote $VERSION"

rm -rf dist
npm run package -- -c.extraMetadata.version="$VERSION"

FILES=(
  "dist/WispNote-arm64.dmg"
  "dist/WispNote-arm64.dmg.blockmap"
  "dist/WispNote-$VERSION-arm64-mac.zip"
  "dist/WispNote-$VERSION-arm64-mac.zip.blockmap"
  "dist/latest-mac.yml"
)

for file in "${FILES[@]}"; do
  if [ ! -f "$file" ]; then
    echo "Missing $file" >&2
    exit 1
  fi
done

gh release create "$TAG" "${FILES[@]}" \
  --repo "$REPO" \
  --target "$(git rev-parse HEAD)" \
  --title "WispNote $VERSION" \
  --notes "WispNote $VERSION for macOS (Apple silicon)." \
  --latest

echo "Published $TAG"
