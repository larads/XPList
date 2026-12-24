import { STEAM_CONFIG } from '@/config/constants';

export class HttpError extends Error {
  constructor(message: string, public readonly statusCode: number, public readonly url: string) {
    super(message);
    this.name = 'HttpError';
  }
}

export class RateLimitError extends HttpError {
  constructor(url: string) {
    super('Limite de requisições da Steam atingido. Tente novamente em instantes.', 429, url);
    this.name = 'RateLimitError';
  }
}

export class NetworkError extends Error {
  constructor(message = 'Sem conexão com a internet.') {
    super(message);
    this.name = 'NetworkError';
  }
}

export interface RequestOptions {
  timeoutMs?: number;
  signal?: AbortSignal;
  retries?: number;
  headers?: Record<string, string>;
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const isRetryableError = (err: unknown): boolean =>
  !(err instanceof RateLimitError) &&
  (!(err instanceof HttpError) || (err.statusCode >= 500 && err.statusCode < 600));

export class HttpClient {
  async getJson<T>(url: string, options: RequestOptions = {}): Promise<T> {
    const { timeoutMs = STEAM_CONFIG.REQUEST_TIMEOUT_MS, signal, retries = 1, headers = {} } = options;

    for (let attempt = 0; attempt <= retries; attempt++) {
      if (signal?.aborted) throw new DOMException('Request aborted', 'AbortError');

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
      const onAbort = () => controller.abort();
      signal?.addEventListener('abort', onAbort, { once: true });

      try {
        const res = await fetch(url, {
          method: 'GET',
          headers: { Accept: 'application/json', 'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8', ...headers },
          signal: controller.signal,
        });

        if (res.status === 429) throw new RateLimitError(url);
        if (!res.ok) throw new HttpError(`HTTP ${res.status} ao consultar ${url}`, res.status, url);
        return (await res.json()) as T;
      } catch (err: unknown) {
        const canRetry = !signal?.aborted && attempt < retries && isRetryableError(err);
        if (!canRetry) {
          throw signal?.aborted || err instanceof HttpError
            ? err
            : new NetworkError(err instanceof Error ? err.message : undefined);
        }
        await delay(450 * (attempt + 1));
      } finally {
        clearTimeout(timeoutId);
        signal?.removeEventListener('abort', onAbort);
      }
    }

    throw new NetworkError();
  }
}

export const httpClient = new HttpClient();
