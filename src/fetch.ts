import { ChromeCookieStore } from './chrome/cookies.js';
import { ChromeCookieJar } from './chrome/jar.js';
import type { CreateChromeProfileFetchOptions, FetchLike } from './types.js';

export interface ChromeProfileFetch extends FetchLike {
  cookieStore: ChromeCookieStore;
  cookieJar: ChromeCookieJar;
  refreshCookies(): Promise<void>;
  getCookieHeader(input: URL | string, init?: RequestInit): Promise<string>;
  applyResponseCookies(response: Response, requestUrl?: URL | string): Promise<void>;
}

export function createChromeProfileFetch(options: CreateChromeProfileFetchOptions): ChromeProfileFetch {
  const cookieStore = new ChromeCookieStore(options);
  const cookieJar = new ChromeCookieJar(cookieStore, { topFrameSite: options.topFrameSite });
  const baseFetch = options.fetchImpl ?? fetch;
  const mergeWithExistingCookieHeader = options.mergeWithExistingCookieHeader ?? false;
  const captureSetCookieHeaders = options.captureSetCookieHeaders ?? true;

  const chromeProfileFetch = (async (input: URL | RequestInfo, init: RequestInit = {}) => {
    const request = new Request(input, init);
    const cookieHeader = await cookieJar.getCookieHeader(request.url, {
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
    const response = await baseFetch(nextRequest);
    if (captureSetCookieHeaders) {
      await cookieJar.updateFromResponse(response, response.url || nextRequest.url, {
        topFrameSite: options.topFrameSite
      });
    }

    return response;
  }) as ChromeProfileFetch;

  chromeProfileFetch.cookieStore = cookieStore;
  chromeProfileFetch.cookieJar = cookieJar;
  chromeProfileFetch.refreshCookies = async () => {
    await cookieJar.refreshFromProfile();
  };
  chromeProfileFetch.getCookieHeader = async (input: URL | string) => {
    return await cookieJar.getCookieHeader(input, { topFrameSite: options.topFrameSite });
  };
  chromeProfileFetch.applyResponseCookies = async (response: Response, requestUrl?: URL | string) => {
    await cookieJar.updateFromResponse(response, requestUrl, { topFrameSite: options.topFrameSite });
  };

  return chromeProfileFetch;
}
