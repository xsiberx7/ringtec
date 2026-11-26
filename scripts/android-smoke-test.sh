#!/usr/bin/env bash
set -euo pipefail

PACKAGE="com.ringtex.app"
APK="android/app/build/outputs/apk/debug/app-debug.apk"
SCREENSHOT="/tmp/ringtex-emulator-screen.png"

if [[ ! -s "$APK" ]]; then
  echo "Debug APK bulunamadı veya boş: $APK" >&2
  exit 1
fi

adb wait-for-device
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

sleep 5
ACTIVITY_STATE="$(adb shell dumpsys activity activities)"
if ! grep -Fq "$PACKAGE" <<< "$ACTIVITY_STATE"; then
  echo "RINGTEX etkinliği Android görev listesinde bulunamadı." >&2
  exit 1
fi

WINDOW_STATE="$(adb shell dumpsys window windows)"
if ! grep -Fq "$PACKAGE" <<< "$WINDOW_STATE"; then
  echo "RINGTEX penceresi Android odaklı pencere listesinde bulunamadı." >&2
  exit 1
fi

adb exec-out screencap -p > "$SCREENSHOT"
SCREEN_BYTES="$(wc -c < "$SCREENSHOT")"
if [[ "$SCREEN_BYTES" -lt 10000 ]]; then
  echo "RINGTEX ekran görüntüsü beklenenden küçük: ${SCREEN_BYTES} bayt" >&2
  exit 1
fi

APP_LOG="$(adb logcat --pid="$PID" -d -t 2000)"
if grep -E "FATAL EXCEPTION|Fatal signal|Process .* has died" <<< "$APP_LOG"; then
  echo "RINGTEX başlatma sırasında uygulama hatası algılandı." >&2
  exit 1
fi

echo "RINGTEX Android emulator smoke test başarılı: APK kuruldu, ana etkinlik/pencere öne geldi, ekran görüntüsü üretildi (${SCREEN_BYTES} bayt) ve uygulama süreci çökmedi."
