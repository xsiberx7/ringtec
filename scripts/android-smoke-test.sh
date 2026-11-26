#!/usr/bin/env bash
set -euo pipefail

PACKAGE="com.ringtex.app"
APK="android/app/build/outputs/apk/debug/app-debug.apk"

if [[ ! -s "$APK" ]]; then
  echo "Debug APK bulunamadı veya boş: $APK" >&2
  exit 1
fi

adb install -r "$APK"
adb shell am force-stop "$PACKAGE"
adb shell monkey -p "$PACKAGE" 1

PID=""
for attempt in $(seq 1 30); do
  PID="$(adb shell pidof "$PACKAGE" | tr -d '\r' || true)"
  if [[ -n "$PID" ]]; then
    break
  fi
  sleep 1
done

if [[ -z "$PID" ]]; then
  echo "RINGTEX uygulama süreci başlatılamadı." >&2
  adb logcat -d -t 1200
  exit 1
fi

ACTIVITY_STATE="$(adb shell dumpsys activity activities)"
if ! grep -Fq "$PACKAGE" <<< "$ACTIVITY_STATE"; then
  echo "RINGTEX etkinliği Android görev listesinde bulunamadı." >&2
  exit 1
fi

adb shell uiautomator dump --compressed /sdcard/ringtex-window.xml >/dev/null
adb pull /sdcard/ringtex-window.xml ringtex-window.xml >/dev/null
if ! grep -Fq "android.webkit.WebView" ringtex-window.xml; then
  echo "RINGTEX ana WebView görünümü Android arayüz ağacında bulunamadı." >&2
  cat ringtex-window.xml
  exit 1
fi

APP_LOG="$(adb logcat --pid="$PID" -d -t 2000)"
if grep -E "FATAL EXCEPTION|Fatal signal|Process .* has died" <<< "$APP_LOG"; then
  echo "RINGTEX başlatma sırasında uygulama hatası algılandı." >&2
  exit 1
fi

echo "RINGTEX Android emulator smoke test başarılı: APK kuruldu, ana etkinlik açıldı, WebView bulundu ve süreç çökmedi."
