import type { HtmlExtractor } from '../../types.js';

export const svelteKitExtractor: HtmlExtractor = {
  name: 'sveltekit',
  extract(context) {
    const data = context.findAssignment('__SVELTEKIT_DATA__');
    if (!data) {
      return undefined;
    }

    return {
      source: data.globalName,
      data: data.data,
      raw: data.raw,
      parseError: data.parseError
    };
  }
};
