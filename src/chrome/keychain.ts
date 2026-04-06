import type { SupportedBrowser } from '../types.js';

const SERVICE_BY_BROWSER: Record<SupportedBrowser, string> = {
  chrome: 'Chrome Safe Storage',
  chromium: 'Chromium Safe Storage'
};

const ACCOUNT_BY_BROWSER: Record<SupportedBrowser, string> = {
  chrome: 'Chrome',
  chromium: 'Chromium'
};

export async function getChromeSafeStoragePassword(browser: SupportedBrowser = 'chrome'): Promise<string> {
  const moduleName = 'keytar';
  const imported = (await new Function(`return import(${JSON.stringify(moduleName)})`)()) as {
    getPassword?: (service: string, account: string) => Promise<string | null>;
    default?: { getPassword?: (service: string, account: string) => Promise<string | null> };
  };

  const keytar = imported.default ?? imported;
  if (typeof keytar.getPassword !== 'function') {
    throw new Error('keytar.getPassword is not available. Make sure the keytar package is installed correctly.');
  }

  const password = await keytar.getPassword(SERVICE_BY_BROWSER[browser], ACCOUNT_BY_BROWSER[browser]);
  if (!password) {
    throw new Error(
      `Could not read ${SERVICE_BY_BROWSER[browser]} / ${ACCOUNT_BY_BROWSER[browser]} from the macOS Keychain.`
    );
  }

  return password;
}
