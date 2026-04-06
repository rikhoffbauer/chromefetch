import { ChromeCookieStore } from './chrome/cookies.js';
import type { CreateChromeProfileFetchOptions, FetchLike } from './types.js';

export interface ChromeProfileFetch extends FetchLike {
  cookieStore: ChromeCookieStore;
  refreshCookies(): Promise<void>;
  getCookieHeader(input: URL | string, init?: RequestInit): Promise<string>;
}

export function createChromeProfileFetch(options: CreateChromeProfileFetchOptions): ChromeProfileFetch {
  const cookieStore = new ChromeCookieStore(options);
  const baseFetch = options.fetchImpl ?? fetch;
  const mergeWithExistingCookieHeader = options.mergeWithExistingCookieHeader ?? false;

  const chromeProfileFetch = (async (input: URL | RequestInfo, init: RequestInit = {}) => {
    const request = new Request(input, init);
    const cookieHeader = await cookieStore.getCookieHeader(request.url, {
      topFrameSite: options.topFrameSite
    });

    const headers = new Headers(request.headers);
    const existingCookieHeader = headers.get('cookie');

    if (cookieHeader) {
      if (existingCookieHeader && mergeWithExistingCookieHeader) {
        headers.set('cookie', `${existingCookieHeader}; ${cookieHeader}`);
      } else if (!existingCookieHeader) {
        headers.set('cookie', cookieHeader);
      }
    }

    const nextRequest = new Request(request, { headers });
    return await baseFetch(nextRequest);
  }) as ChromeProfileFetch;

  chromeProfileFetch.cookieStore = cookieStore;
  chromeProfileFetch.refreshCookies = async () => {
    await cookieStore.refresh();
  };
  chromeProfileFetch.getCookieHeader = async (input: URL | string) => {
    return await cookieStore.getCookieHeader(input, { topFrameSite: options.topFrameSite });
  };

  return chromeProfileFetch;
}
