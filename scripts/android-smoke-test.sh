#!/usr/bin/env bash
set -euo pipefail

PACKAGE="com.ringtex.app"
APK="android/app/build/outputs/apk/debug/app-debug.apk"
SCREENSHOT="/tmp/ringtex-emulator-screen.png"
SCREENSHOT_CHECK="/tmp/ringtex-screenshot-check.log"

if [[ ! -s "$APK" ]]; then
  echo "Debug APK bulunamadı veya boş: $APK" >&2
  exit 1
fi

adb wait-for-device
adb install -r "$APK"

# Verify that the app starts from its packaged Capacitor assets without network access.
# The emulator is disposable in CI, so connectivity does not need to be restored.
adb shell svc wifi disable
adb shell svc data disable
adb shell input keyevent KEYCODE_WAKEUP
adb shell wm dismiss-keyguard || true
adb shell input keyevent 82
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
  echo "RINGTEX uygulama süreci çevrimdışı başlatılamadı." >&2
  adb logcat -d -t 1200
  exit 1
fi

ACTIVITY_STATE="$(adb shell dumpsys activity activities)"
if ! grep -Fq "$PACKAGE" <<< "$ACTIVITY_STATE"; then
  echo "RINGTEX etkinliği Android görev listesinde bulunamadı." >&2
  adb logcat -d -t 1200
  exit 1
fi

WINDOW_STATE="$(adb shell dumpsys window windows)"
if ! grep -Fq "$PACKAGE" <<< "$WINDOW_STATE"; then
  echo "RINGTEX penceresi Android odaklı pencere listesinde bulunamadı." >&2
  adb logcat -d -t 1200
  exit 1
fi

# WebView can finish its first offline paint after the Android Activity exists.
# Retry the real-pixel check instead of accepting an early black frame.
SCREEN_BYTES=0
SCREENSHOT_VALID=false
for attempt in $(seq 1 15); do
  adb exec-out screencap -p > "$SCREENSHOT"
  SCREEN_BYTES="$(wc -c < "$SCREENSHOT")"
  if [[ "$SCREEN_BYTES" -ge 1000 ]] && node scripts/verify-emulator-screenshot.mjs "$SCREENSHOT" > "$SCREENSHOT_CHECK" 2>&1; then
    SCREENSHOT_VALID=true
    break
  fi
  sleep 2
done

if [[ "$SCREENSHOT_VALID" != "true" ]]; then
  echo "RINGTEX çevrimdışı ekranı 30 saniyelik bekleme sonunda görünür içerik üretmedi (${SCREEN_BYTES} bayt)." >&2
  cat "$SCREENSHOT_CHECK" >&2 || true
  echo "Android/WebView tanılama kayıtları:" >&2
  adb logcat -d -t 2500 | grep -Ei "chromium|capacitor|webview|console|FATAL EXCEPTION|Fatal signal|Process .* has died|RINGTEX" | tail -n 160 >&2 || true
  exit 1
fi

APP_LOG="$(adb logcat --pid="$PID" -d -t 2000)"
if grep -E "FATAL EXCEPTION|Fatal signal|Process .* has died" <<< "$APP_LOG"; then
  echo "RINGTEX Android çevrimdışı başlatma sırasında uygulama hatası algılandı." >&2
  exit 1
fi

echo "RINGTEX Android emulator offline smoke test başarılı: ağ kapalıyken APK kuruldu, uygulama etkinliği/penceresi açıldı, gerçek ekran pikselleri doğrulandı ($SCREEN_BYTES bayt) ve süreç çökmedi."
