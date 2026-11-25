export function validateSpindleCounts(machineSpindleCount, activeSpindleCount) {
  if (!Number.isInteger(machineSpindleCount) || machineSpindleCount <= 0) throw new Error("Makinenin toplam iğ sayısı pozitif bir tam sayı olmalıdır.");
  if (!Number.isInteger(activeSpindleCount) || activeSpindleCount <= 0) throw new Error("Aktif iğ sayısı pozitif bir tam sayı olmalıdır.");
  if (activeSpindleCount > machineSpindleCount) throw new Error("Aktif iğ sayısı toplam iğ sayısını aşamaz.");
  return true;
}

export function validatePercentRange(value, label, max = 100) {
  if (!Number.isFinite(value) || value < 0 || value > max) throw new Error(label + " 0 ile " + max + " arasında olmalıdır.");
  return true;
}