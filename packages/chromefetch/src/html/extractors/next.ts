import type { HtmlExtractor } from '../../types.js';

export const nextDataExtractor: HtmlExtractor = {
  name: 'next',
  extract(context) {
    const nextDataScript = context.findJsonScriptById('__NEXT_DATA__');
    if (nextDataScript?.data !== undefined) {
      return {
        source: 'script#__NEXT_DATA__',
        data: nextDataScript.data
      };
    }

    const flightChunks = context.scripts
      .filter((script) => script.content.includes('self.__next_f.push('))
      .map((script) => ({ scriptIndex: script.index, raw: script.content }));

    if (flightChunks.length > 0) {
      return {
        source: 'self.__next_f.push',
        flightChunks
      };
    }

    return undefined;
  }
};
