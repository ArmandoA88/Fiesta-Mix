#!/usr/bin/env bash
# Build with Android 35, JDK 17+ and a local, private signing key.
set -euo pipefail
cd "$(dirname "$0")/.."
sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$PWD/../scratch/sdk}}"
tools="${ANDROID_BUILD_TOOLS:-$sdk/build-tools/35.0.0}"
platform="$sdk/platforms/android-35/android.jar"
if [[ ! -e "$tools/aapt2" ]]; then tools="$sdk/android-15"; fi
if [[ ! -f "$platform" ]]; then platform="$sdk/android-35/android.jar"; fi
out="${OUTPUT_DIR:-$PWD/../entrega}"
keys="${FIESTA_KEYS:-$PWD/../.firma-fiesta}"
mkdir -p "$out" "$keys" build
chmod 700 "$keys"
build="$(mktemp -d "$PWD/build/run-XXXXXXXX")"
mkdir -p "$build/classes"
node tools/bank.cjs
"$tools/aapt2" compile --dir android/res -o "$build/res.zip"
manifest=android/AndroidManifest.xml
if [[ "${FIESTA_SIDE_BY_SIDE:-0}" == 1 ]]; then
  # A build signed with a new key can coexist with the original installation.
  sed -e 's/package="mx.fiesta.sala"/package="mx.fiesta.sala.local"/' \
      -e 's/android:name=".Fiesta"/android:name="mx.fiesta.sala.Fiesta"/' \
      -e 's/android:label="Fiesta Mix"/android:label="Fiesta Mix 1.6"/' "$manifest" > "$build/AndroidManifest.xml"
  manifest="$build/AndroidManifest.xml"
fi
"$tools/aapt2" link -I "$platform" --manifest "$manifest" -A web -A android/assets -o "$build/app.apk" "$build/res.zip"
java -m jdk.compiler/com.sun.tools.javac.Main -Xlint:-options -source 8 -target 8 -bootclasspath "$tools/core-lambda-stubs.jar:$platform" -d "$build/classes" android/src/mx/fiesta/sala/*.java
"$tools/d8" --min-api 26 --lib "$platform" --output "$build" "$build/classes/mx/fiesta/sala/"*.class
(cd "$build" && zip -q app.apk classes.dex)
"$tools/zipalign" -p -f 4 "$build/app.apk" "$build/aligned.apk"
if [[ ! -e "$keys/fiesta.p12" ]]; then
  (umask 077; openssl rand -hex 24 > "$keys/password")
  keytool -genkeypair -keystore "$keys/fiesta.p12" -storepass:file "$keys/password" -alias fiesta -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=Fiesta Mix, O=Juegos en familia, C=MX"
fi
apk="$out/FiestaMix-TV.apk"
"$tools/apksigner" sign --ks "$keys/fiesta.p12" --ks-pass file:"$keys/password" --v4-signing-enabled false --out "$apk" "$build/aligned.apk"
"$tools/apksigner" verify --verbose "$apk"
"$tools/zipalign" -c 4 "$apk"
"$tools/aapt" dump badging "$apk" | grep -E "package:|sdkVersion|targetSdkVersion|application:|leanback|uses-feature:"
(cd "$out" && sha256sum FiestaMix-TV.apk > FiestaMix-TV.sha256)
ls -lh "$apk"
