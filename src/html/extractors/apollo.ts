import type { HtmlExtractor } from '../../types.js';

export const apolloExtractor: HtmlExtractor = {
  name: 'apollo',
  extract(context) {
    const state = context.findAssignment('__APOLLO_STATE__');
    if (!state) {
      return undefined;
    }

    return {
      source: state.globalName,
      data: state.data,
      raw: state.raw,
      parseError: state.parseError
    };
  }
};
