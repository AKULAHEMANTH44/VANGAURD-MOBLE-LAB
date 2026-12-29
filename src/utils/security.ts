/**
 * Client-side input sanitization & safe localStorage persistence helpers.
 * Enforces strict length caps, strips control characters, and validates arrays
 * so corrupted storage or malformed inputs cannot destabilize the UI.
 */

const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g;

export function sanitizePlainInput(value: string, maxLength = 256): string {
  return value.replace(CONTROL_CHARS_RE, '').slice(0, maxLength);
}

export function loadValidatedStringArray(storageKey: string, allowedIds?: Set<string>): string[] {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const cleaned = parsed.filter(
      (item): item is string =>
        typeof item === 'string' &&
        item.length > 0 &&
        item.length <= 120 &&
        (!allowedIds || allowedIds.has(item))
    );
    return Array.from(new Set(cleaned));
  } catch {
    return [];
  }
}

export function saveStringArray(storageKey: string, values: string[]): void {
  try {
    localStorage.setItem(storageKey, JSON.stringify(Array.from(new Set(values))));
  } catch {
    // Ignore storage quota or private-browsing write restrictions
  }
}

export function safeDecodeBase64(input: string): string | null {
  const cleaned = sanitizePlainInput(input, 512).trim();
  if (!cleaned || !/^[A-Za-z0-9+/=]+$/.test(cleaned)) {
    return null;
  }
  try {
    const raw = atob(cleaned);
    return sanitizePlainInput(raw, 512);
  } catch {
    return null;
  }
}
