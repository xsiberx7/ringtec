#!/usr/bin/env bash
set -euo pipefail

PACKAGE="com.ringtex.app"
APK="android/app/build/outputs/apk/debug/app-debug.apk"
SCREENSHOT="/tmp/ringtex-emulator-screen.png"

if [[ ! -s "$APK" ]]; then
  echo "Debug APK bulunamadı veya boş: $APK" >&2
  exit 1
fi

adb start-server
adb wait-for-device
adb install -r "$APK"

# Verify that the app starts from its packaged Capacitor assets without network access.
# The emulator is disposable in CI, so connectivity does not need to be restored.
adb shell svc wifi disable
adb shell svc data disable

# Run both Espresso WebView navigation and yarn-count form tests while offline.
(cd android && ./gradlew --offline --no-daemon connectedDebugAndroidTest)

# Reconnect after instrumentation; Gradle may remove the app-under-test during test cleanup.
adb start-server
timeout 120 adb wait-for-device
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
  echo "RINGTEX uygulama süreci çevrimdışı başlatılamadı." >&2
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
  echo "RINGTEX çevrimdışı ekran görüntüsü beklenenden küçük: ${SCREEN_BYTES} bayt" >&2
  exit 1
fi

APP_LOG="$(adb logcat --pid="$PID" -d -t 2000)"
if grep -E "FATAL EXCEPTION|Fatal signal|Process .* has died" <<< "$APP_LOG"; then
  echo "RINGTEX çevrimdışı başlatma sırasında uygulama hatası algılandı." >&2
  exit 1
fi

echo "RINGTEX Android emulator offline smoke test başarılı: ağ kapalıyken APK kuruldu, uygulama etkinliği/penceresi açıldı, ekran görüntüsü üretildi (${SCREEN_BYTES} bayt) ve süreç çökmedi."
