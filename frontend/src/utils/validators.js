// Client-side mirrors of the backend validation rules. The server remains the
// source of truth; these give instant feedback in forms.

/**
 * Normalize an Indian mobile number to canonical 10-digit form, or null.
 * Mirrors backend/src/utils/mobile.js.
 */
export function normalizeIndianMobile(input) {
  if (input === null || input === undefined) return null;
  let s = String(input).trim().replace(/[\s-]/g, '');
  if (s.startsWith('+91')) s = s.slice(3);
  else if (s.startsWith('91') && s.length === 12) s = s.slice(2);
  else if (s.startsWith('0') && s.length === 11) s = s.slice(1);
  return /^[6-9]\d{9}$/.test(s) ? s : null;
}

export function isValidIndianMobile(input) {
  return normalizeIndianMobile(input) !== null;
}

/**
 * Validate a shop name: required, trimmed, non-empty, max 30 chars.
 * Returns an error string, or '' when valid.
 */
export function validateShopName(value) {
  const trimmed = (value || '').trim();
  if (!trimmed) return 'Shop name is required';
  if (trimmed.length > 30) return 'Shop name cannot exceed 30 characters';
  return '';
}

export function isValidEmail(value) {
  if (!value) return true; // optional
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}
