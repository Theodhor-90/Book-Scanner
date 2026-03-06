export const SCAN_COOLDOWN_MS = 3000;

export function isValidIsbn13(value: string): boolean {
  if (value.length !== 13) return false;
  if (!/^\d{13}$/.test(value)) return false;

  let sum = 0;
  for (let i = 0; i < 13; i++) {
    const digit = parseInt(value[i], 10);
    sum += i % 2 === 0 ? digit : digit * 3;
  }
  return sum % 10 === 0;
}

export function isValidIsbn10(value: string): boolean {
  if (value.length !== 10) return false;
  if (!/^\d{9}[\dXx]$/.test(value)) return false;

  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(value[i], 10) * (10 - i);
  }
  const last = value[9].toUpperCase();
  sum += last === 'X' ? 10 : parseInt(last, 10);
  return sum % 11 === 0;
}

export function normalizeToIsbn13(value: string): string {
  const prefix = '978' + value.slice(0, 9);

  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const digit = parseInt(prefix[i], 10);
    sum += i % 2 === 0 ? digit : digit * 3;
  }
  const checkDigit = (10 - (sum % 10)) % 10;
  return prefix + checkDigit.toString();
}
