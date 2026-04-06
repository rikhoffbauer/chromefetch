import type { HtmlExtractor } from '../../types.js';

const NAMES = ['__PRELOADED_STATE__', '__INITIAL_STATE__'];

export const reduxExtractor: HtmlExtractor = {
  name: 'redux',
  extract(context) {
    const matches = NAMES.map((name) => context.findAssignment(name)).filter((value) => value !== undefined);
    if (matches.length === 0) {
      return undefined;
    }

    return matches.map((match) => ({
      source: match.globalName,
      data: match.data,
      raw: match.raw,
      parseError: match.parseError
    }));
  }
};
