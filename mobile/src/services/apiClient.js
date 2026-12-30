import { getCurrentApiBaseUrl } from '../config/api';
import { getToken } from '../storage/secureToken';

let unauthorizedHandler = null;

export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

export async function apiRequest(path, { method = 'GET', body = null, skipAuth = false } = {}) {
  const baseUrl = getCurrentApiBaseUrl();
  const headers = { 'Content-Type': 'application/json' };

  if (!skipAuth) {
    const token = await getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body !== null ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Khong the ket noi may chu. Vui long kiem tra mang hoac API URL.');
  }

  if (response.status === 204) return null;

  const payload = await response.json().catch(() => ({}));

  if (response.status === 401 && !skipAuth) {
    if (unauthorizedHandler) unauthorizedHandler();
    throw new Error(payload?.error?.message || 'Phien dang nhap da het han.');
  }

  if (!response.ok) {
    throw new Error(payload?.error?.message || `Loi may chu (${response.status})`);
  }

  return payload.data;
}
