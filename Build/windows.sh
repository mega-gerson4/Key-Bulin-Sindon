#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
: "${WEBVIEW2:?Absolute path to WebView2 SDK build/native}"
python3 Build/bundle.py
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p Windows
prefix=x86_64-w64-mingw32
echo '#include <eventtoken.h>' > "$work/EventToken.h"
for app in Activate Inspector; do
 cat > "$work/app.rc" <<RC
101 ICON "$PWD/Assets/Icons/$app.ico"
1 24 "$PWD/Source/Windows/app.manifest"
201 RCDATA "$PWD/Web/$app.html"
202 RCDATA "$WEBVIEW2/x64/WebView2Loader.dll"
203 RCDATA "$PWD/Documentation/WebView2-LICENSE.txt"
1 VERSIONINFO
FILEVERSION 1,0,0,0
PRODUCTVERSION 1,0,0,0
FILEOS 0x40004
FILETYPE 1
BEGIN
 BLOCK "StringFileInfo"
 BEGIN
  BLOCK "040904b0"
  BEGIN
   VALUE "FileDescription", "Key Bulin Sindon $app\0"
   VALUE "ProductName", "Key Bulin Sindon $app\0"
   VALUE "ProductVersion", "1.0.0\0"
   VALUE "FileVersion", "1.0.0\0"
  END
 END
 BLOCK "VarFileInfo"
 BEGIN
  VALUE "Translation", 0x409, 1200
 END
END
RC
 "$prefix-windres" --preprocessor="$prefix-gcc-posix" --preprocessor-arg=-E --preprocessor-arg=-xc --preprocessor-arg=-DRC_INVOKED "$work/app.rc" -O coff -o "$work/app.o"
 "$prefix-g++-posix" -std=c++20 -I"$work" -I"$WEBVIEW2/include" -DAPP_NAME="L\"$app\"" -Os -s -static -municode -mwindows Source/Windows/main.cpp "$work/app.o" -o "Windows/KeyBulinSindon_$app.exe" -lole32 -lcomdlg32 -lshlwapi -lshell32 -luuid
done
