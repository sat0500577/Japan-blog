#!/usr/bin/env bash
# 규정 검사 후 skin/ 을 티스토리 업로드용 zip으로 묶는다 → dist/japan-log-skin.zip
set -euo pipefail
cd "$(dirname "$0")/.."
node scripts/check.mjs
mkdir -p dist
rm -f dist/japan-log-skin.zip
(cd skin && zip -qr -X ../dist/japan-log-skin.zip index.xml skin.html style.css preview.gif preview256.jpg preview560.jpg preview1600.jpg images)
echo "dist/japan-log-skin.zip"
unzip -l dist/japan-log-skin.zip
