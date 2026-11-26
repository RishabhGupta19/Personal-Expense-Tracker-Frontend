const TOKEN_KEY = 'paisa.api.token';
const BASE_URL_KEY = 'paisa.api.baseUrl';

export const DEFAULT_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'https://expense-tracker-automated.onrender.com';

function read(key: string): string {
  try {
    return localStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
}

function write(key: string, value: string): void {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
    // Private browsing: stay connected for this session only.
  }
}

/** The token is kept in localStorage only; it is never put in a URL or log. */
export function getToken(): string {
  return read(TOKEN_KEY).trim();
}

export function setToken(token: string): void {
  write(TOKEN_KEY, token.trim());
}

export function getBaseUrl(): string {
  const url = read(BASE_URL_KEY) || DEFAULT_BASE_URL;
  return url.replace(/\/+$/, '');
}

export function setBaseUrl(url: string): void {
  write(BASE_URL_KEY, url.trim().replace(/\/+$/, ''));
}

export function clearConnection(): void {
  write(TOKEN_KEY, '');
  write(BASE_URL_KEY, '');
}
