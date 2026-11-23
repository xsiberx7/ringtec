#!/usr/bin/env bash
# Run from the repository root inside the Android emulator runner.
set -euo pipefail

save_instrumentation_reports() {
  local label="$1"
  local destination="android/app/build/reports/process-persistence/$label"
  local report
  local reports=()

  mkdir -p "$destination"
  if [[ -d android/app/build/outputs/androidTest-results ]]; then
    while IFS= read -r report; do
      reports+=("$report")
    done < <(find android/app/build/outputs/androidTest-results -type f -name '*.xml' | sort)
  fi

  if (( ${#reports[@]} == 0 )); then
    echo "No instrumentation JUnit XML was produced for $label." >&2
    exit 1
  fi

  for report in "${reports[@]}"; do
    cp "$report" "$destination/$(basename "$report")"
  done

  # Prevent a later Gradle invocation from reusing or relabeling stale XML.
  rm -rf android/app/build/outputs/androidTest-results/connected
}

# Keep the ordinary instrumentation suite while excluding the two
# explicitly orchestrated process-restart methods.
gradle -p android connectedDebugAndroidTest "-Pandroid.testInstrumentationRunnerArguments.notAnnotation=com.burteks.ai.ProcessRestartScenario"
save_instrumentation_reports full-suite

gradle -p android connectedDebugAndroidTest "-Pandroid.testInstrumentationRunnerArguments.class=com.burteks.ai.WebViewProcessPersistenceTest#seedRealAppLearningAndKnowledgeDataBeforeProcessStop"
save_instrumentation_reports process-seed

adb shell am force-stop com.burteks.ai
adb shell am start -W -n com.burteks.ai/.MainActivity

gradle -p android connectedDebugAndroidTest "-Pandroid.testInstrumentationRunnerArguments.class=com.burteks.ai.WebViewProcessPersistenceTest#academyProgressAndKnowledgeDraftSurviveActualAppProcessRestart"
save_instrumentation_reports process-restart-verify
