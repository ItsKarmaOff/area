#!/usr/bin/env bash
set -euo pipefail

APP_DIR=/app
OUT_DIR=/out

echo "Starting build (EAS)..."
cd "$APP_DIR"

# Run the build (EAS will run and create the APK)
eas build --platform android --local --profile ${PROFILE:-development}

echo "Build finished. Looking for APK..."

mkdir -p "$OUT_DIR"

# Find the single APK file generated under /app (recursively), take the first match
APK_PATH=$(find "$APP_DIR" -type f -iname "*.apk" | head -n 1 || true)

if [ -z "$APK_PATH" ]; then
  echo "No APK found after build. Listing /app for debugging:" >&2
  find "$APP_DIR" -maxdepth 3 -type f -print >&2 || true
  exit 2
fi

echo "Found APK: $APK_PATH"

# Remove any existing APK in /out
rm -f "$OUT_DIR/client.apk"

APK_BASENAME=$(basename "$APK_PATH")
cp "$APK_PATH" "$OUT_DIR/client.apk"
echo "Copied APK to $OUT_DIR/client.apk"

# If NO_SERVE is set, exit after copying the APK (CI mode). Otherwise serve /out forever.
if [ -n "${NO_SERVE:-}" ]; then
  echo "NO_SERVE is set; exiting after copying APK (CI mode)"
  exit 0
fi

echo "Serving /out on port 8082"
cd "$OUT_DIR"
python3 -m http.server 8082
