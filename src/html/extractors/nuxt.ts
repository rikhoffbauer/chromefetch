import type { HtmlExtractor } from '../../types.js';

export const nuxtExtractor: HtmlExtractor = {
  name: 'nuxt',
  extract(context) {
    const nuxt = context.findAssignment('__NUXT__');
    if (!nuxt) {
      return undefined;
    }

    return {
      source: nuxt.globalName,
      data: nuxt.data,
      raw: nuxt.raw,
      parseError: nuxt.parseError
    };
  }
};
