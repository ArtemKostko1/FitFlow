import { NativeModules, Platform } from 'react-native';

function getMetroApiUrl() {
  if (!__DEV__ || Platform.OS === 'web') return undefined;
  const scriptUrl: string | undefined = NativeModules.SourceCode?.scriptURL;
  // Expo tunnels serve Metro only. Use the bundle host for direct LAN connections.
  const host = scriptUrl?.match(/^https?:\/\/(\d{1,3}(?:\.\d{1,3}){3})(?=[:/]|$)/)?.[1];
  if (host && !host.startsWith('127.')) return `http://${host}:3000`;
}

const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL?.trim() ||
  getMetroApiUrl() ||
  'http://localhost:3000'
).replace(/\/+$/, '');
const REQUEST_TIMEOUT_MS = 8000;

export async function apiRequest<T>(
  path: string,
  signal?: AbortSignal,
  body?: unknown,
  method = body === undefined ? 'GET' : 'POST',
): Promise<T> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal?.aborted) abort();
  signal?.addEventListener('abort', abort, { once: true });
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    const deadline = new Promise<never>((_, reject) => {
      timeout = setTimeout(() => {
        reject(new Error('Не удалось подключиться к серверу. Попробуйте ещё раз.'));
        abort();
      }, REQUEST_TIMEOUT_MS);
    });
    return await Promise.race([requestJson<T>(path, controller.signal, body, method), deadline]);
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', abort);
  }
}

async function requestJson<T>(
  path: string,
  signal: AbortSignal,
  body: unknown,
  method: string,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      signal,
      cache: 'no-store',
      method,
      ...(body === undefined
        ? {}
        : {
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          }),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error('Не удалось подключиться к серверу. Проверьте сеть и адрес API.');
  }

  if (response.status === 204) return undefined as T;

  if (!response.ok) {
    let message = `Ошибка сервера (${response.status}). Попробуйте ещё раз.`;
    try {
      const body: unknown = await response.json();
      if (
        body &&
        typeof body === 'object' &&
        'error' in body &&
        typeof body.error === 'string' &&
        body.error.trim()
      ) {
        message = body.error;
      }
    } catch {
      // Ответ без JSON использует сообщение по умолчанию.
    }
    throw new Error(message);
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new Error('Сервер вернул некорректный ответ.');
  }
}
