#!/usr/bin/env python3
"""Fail CI unless all required Android instrumentation groups have real JUnit evidence."""
from pathlib import Path
import os
import sys
import xml.etree.ElementTree as ET

BASE = Path("android/app/build/reports/process-persistence")
REQUIRED = {
    "full-suite": None,
    "process-seed": "seedRealAppLearningAndKnowledgeDataBeforeProcessStop",
    "process-restart-verify": "academyProgressAndKnowledgeDraftSurviveActualAppProcessRestart",
}

lines = ["## Android test sonuç özeti", ""]
total_cases = total_failures = total_errors = total_skipped = malformed = 0
problems = []

for group, expected_test in REQUIRED.items():
    directory = BASE / group
    reports = sorted(directory.glob("*.xml")) if directory.is_dir() else []
    group_cases = []
    if not reports:
        problems.append(f"{group}: JUnit XML raporu bulunamadı.")
    for report in reports:
        try:
            root = ET.parse(report).getroot()
        except ET.ParseError as exc:
            malformed += 1
            problems.append(f"{group}: bozuk XML {report} ({exc}).")
            continue
        for case in root.iter("testcase"):
            group_cases.append(case)
            total_cases += 1
            total_failures += sum(child.tag == "failure" for child in case)
            total_errors += sum(child.tag == "error" for child in case)
            total_skipped += sum(child.tag == "skipped" for child in case)

    if group == "full-suite":
        if not group_cases:
            problems.append("full-suite: sıfır test bulundu.")
        lines.append(f"- full-suite: {len(group_cases)} test / {len(reports)} rapor")
    else:
        matches = [case for case in group_cases if case.attrib.get("name") == expected_test]
        if len(matches) != 1:
            problems.append(f"{group}: beklenen {expected_test} testi tam bir kez bulunmalı; bulunan: {len(matches)}.")
        elif any(child.tag in {"failure", "error", "skipped"} for child in matches[0]):
            problems.append(f"{group}: {expected_test} başarılı değil veya atlandı.")
        lines.append(f"- {group}: {len(group_cases)} test / {len(reports)} rapor; beklenen test eşleşmesi: {len(matches)}")

lines.extend([
    "",
    f"- Toplam test: {total_cases}",
    f"- Başarısız: {total_failures}",
    f"- Hata: {total_errors}",
    f"- Atlanan: {total_skipped}",
    f"- Bozuk XML: {malformed}",
])
if total_failures or total_errors or malformed:
    problems.append("JUnit raporlarında failure, error veya bozuk XML bulundu.")

if problems:
    lines.extend(["", "### Kabul engelleri"])
    lines.extend(f"- {problem}" for problem in problems)
    lines.append("- Sonuç: BAŞARISIZ")
else:
    lines.append("- Sonuç: GEREKLİ TEST RAPORLARI DOĞRULANDI")

summary = "\n".join(lines) + "\n"
summary_path = os.environ.get("GITHUB_STEP_SUMMARY")
if summary_path:
    with open(summary_path, "a", encoding="utf-8") as stream:
        stream.write(summary)
print(summary, end="")
sys.exit(1 if problems else 0)
