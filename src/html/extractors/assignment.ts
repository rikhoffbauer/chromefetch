import type { AssignmentExtraction, HtmlExtractor } from '../../types.js';

export function createAssignmentExtractor(name: string, globalName: string): HtmlExtractor {
  return createMultiAssignmentExtractor(name, [globalName], { multi: false });
}

export function createMultiAssignmentExtractor(
  name: string,
  globalNames: string[],
  options: { multi?: boolean } = {}
): HtmlExtractor {
  return {
    name,
    extract(context) {
      const matches = globalNames
        .map((globalName) => context.findAssignment(globalName))
        .filter((value): value is AssignmentExtraction => value !== undefined);

      if (matches.length === 0) {
        return undefined;
      }

      if (options.multi ?? globalNames.length > 1) {
        return matches.map((match) => formatAssignmentMatch(match));
      }

      return formatAssignmentMatch(matches[0]);
    }
  };
}

function formatAssignmentMatch(match: AssignmentExtraction) {
  return {
    source: match.globalName,
    data: match.data,
    raw: match.raw,
    parseError: match.parseError
  };
}
