#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Android/Sdk}"
export PATH="$ANDROID_HOME/build-tools/36.0.0:$PATH"
lib="$ANDROID_HOME/platforms/android-36/android.jar"
: "${K10_STORE:?Supply release keystore path}"
: "${K10_PASSWORD_FILE:?Supply password file path}"
mkdir -p build
tmp=$(mktemp -d build/apk.XXXXXXXX)
trap 'rm -r -- "$tmp"' EXIT
mkdir "$tmp/classes"
javac -encoding UTF-8 --release 11 -cp "$lib" -d "$tmp/classes" src/*.java
d8 --lib "$lib" --min-api 26 --output "$tmp" "$tmp"/classes/io/github/guanzi008/k10ovital/*.class
aapt2 compile --dir res -o "$tmp/res.zip"
aapt2 link -I "$lib" -o "$tmp/base.apk" --manifest AndroidManifest.xml "$tmp/res.zip"
(cd "$tmp" && aapt add base.apk classes.dex)
zipalign -f 4 "$tmp/base.apk" "$tmp/aligned.apk"
apk=build/K10-Ovital-1.0.0.apk
apksigner sign --ks "$K10_STORE" --ks-pass "file:$K10_PASSWORD_FILE" --v4-signing-enabled false --out "$apk" "$tmp/aligned.apk"
apksigner verify --verbose "$apk"
aapt dump permissions "$apk"
sha256sum "$apk"
