import type { HtmlExtractor } from '../../types.js';

export const mobxExtractor: HtmlExtractor = {
  name: 'mobx',
  extract(context) {
    const globals = context.findAssignment('__mobxGlobals');
    const matches = context.scripts.filter((script) => /\bmobx\b/i.test(script.content));
    if (!globals && matches.length === 0) {
      return undefined;
    }

    return {
      source: globals ? globals.globalName : 'script-scan',
      data: globals?.data,
      raw: globals?.raw,
      parseError: globals?.parseError,
      matchingScripts: matches.map((script) => script.index)
    };
  }
};
