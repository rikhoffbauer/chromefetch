import type { HtmlExtractor } from '../../types.js';

export const remixExtractor: HtmlExtractor = {
  name: 'remix',
  extract(context) {
    const remixContext = context.findAssignment('__remixContext');
    if (!remixContext) {
      return undefined;
    }

    return {
      source: remixContext.globalName,
      data: remixContext.data,
      raw: remixContext.raw,
      parseError: remixContext.parseError
    };
  }
};
