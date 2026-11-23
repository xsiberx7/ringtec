const STORAGE_FAILURE_PATTERN = /(depo|depola|storage|quota|kaydedilemedi|okunamadı|temizlenemedi|yerel kayıt|yerel taslak)/i;

export function setStorageStatus(statusElement, retryButton, message, { error = false } = {}) {
  if (statusElement) {
    statusElement.textContent = String(message || 'Depolama durumu güncellenemedi.');
    statusElement.dataset.state = error ? 'error' : 'ready';
    statusElement.setAttribute('role', error ? 'alert' : 'status');
    statusElement.setAttribute('aria-live', error ? 'assertive' : 'polite');
    statusElement.setAttribute('aria-atomic', 'true');
  }
  if (retryButton) retryButton.hidden = !error;
}

export function reportStorageError(statusElement, retryButton, error, fallbackMessage) {
  const message = error instanceof Error ? error.message : fallbackMessage;
  const retryable = STORAGE_FAILURE_PATTERN.test(message || '');
  setStorageStatus(statusElement, retryButton, message || fallbackMessage, { error: retryable });
  return retryable;
}

export function bindStorageRetry(button, retry) {
  if (!button || typeof retry !== 'function') return;
  button.addEventListener('click', () => {
    button.disabled = true;
    retry();
  });
}
