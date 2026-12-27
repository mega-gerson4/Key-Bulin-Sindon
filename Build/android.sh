#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
: "${BUILD_TOOLS:?Android build-tools 35}" "${ANDROID_JAR:?API 35}" "${KBS_KEYSTORE:?PKCS12}" "${KBS_PASS:?Signing password}"
python3 Build/bundle.py
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p Android "$work/classes"
java Build/Javac.java -encoding UTF-8 -source 8 -target 8 -bootclasspath "$BUILD_TOOLS/core-lambda-stubs.jar:$ANDROID_JAR" -d "$work/classes" Source/Android/Main.java
"$BUILD_TOOLS/d8" --release --min-api 26 --lib "$ANDROID_JAR" --output "$work" "$work"/classes/app/kbs/*.class
for app in Activate Inspector; do
 d="$work/$app"
 mkdir -p "$d/res/drawable-xxxhdpi" "$d/assets"
 cp Assets/Icons/$app.png "$d/res/drawable-xxxhdpi/kbs.png"
 cp Web/$app.html "$d/assets/index.html"
 sed -e "s/@ID@/${app,,}/g" -e "s/@APP@/$app/g" Source/Android/AndroidManifest.xml > "$d/AndroidManifest.xml"
 if [[ "$app" == Activate ]]; then
   sed -i '/<uses-sdk/a\  <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE"/>' "$d/AndroidManifest.xml"
 fi
 "$BUILD_TOOLS/aapt2" compile --dir "$d/res" -o "$d/res.zip"
 "$BUILD_TOOLS/aapt2" link -o "$d/raw.apk" -I "$ANDROID_JAR" --manifest "$d/AndroidManifest.xml" -A "$d/assets" "$d/res.zip"
 zip -jq "$d/raw.apk" "$work/classes.dex"
 "$BUILD_TOOLS/zipalign" -f 4 "$d/raw.apk" "$d/aligned.apk"
 out="Android/KeyBulinSindon_$app.apk"
 "$BUILD_TOOLS/apksigner" sign --v4-signing-enabled false --ks "$KBS_KEYSTORE" --ks-pass env:KBS_PASS --out "$out" "$d/aligned.apk"
 "$BUILD_TOOLS/apksigner" verify --verbose "$out"
 "$BUILD_TOOLS/zipalign" -c 4 "$out"
done
