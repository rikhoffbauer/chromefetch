import type {
  AssignmentExtraction,
  HtmlExtractionContext,
  JsonScriptPayload,
  ScriptTag
} from '../types.js';

const SCRIPT_RE = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
const ATTR_RE = /([:\w-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;

export function extractTitle(html: string): string | undefined {
  const match = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  return match?.[1]?.trim() || undefined;
}

export function extractScriptTags(html: string): ScriptTag[] {
  const scripts: ScriptTag[] = [];
  let match: RegExpExecArray | null;
  let index = 0;
  while ((match = SCRIPT_RE.exec(html)) !== null) {
    scripts.push({
      index,
      attrs: parseAttributes(match[1] ?? ''),
      content: (match[2] ?? '').trim()
    });
    index += 1;
  }
  return scripts;
}

export function extractJsonScripts(scripts: ScriptTag[]): JsonScriptPayload[] {
  return scripts
    .filter((script) => typeof script.attrs.type === 'string' && script.attrs.type.includes('json'))
    .map((script) => ({
      scriptIndex: script.index,
      attrs: script.attrs,
      raw: script.content,
      ...tryParseJson(script.content)
    }));
}

export function extractJsonLd(jsonScripts: JsonScriptPayload[]): JsonScriptPayload[] {
  return jsonScripts.filter((script) => {
    const type = script.attrs.type;
    return typeof type === 'string' && type.toLowerCase() === 'application/ld+json';
  });
}

export function extractAssignments(scripts: ScriptTag[], globalNames: string[]): AssignmentExtraction[] {
  const results: AssignmentExtraction[] = [];
  for (const script of scripts) {
    for (const globalName of globalNames) {
      const raw = extractAssignedLiteral(script.content, globalName);
      if (!raw) {
        continue;
      }

      results.push({
        scriptIndex: script.index,
        globalName,
        raw,
        ...tryParseJson(raw)
      });
    }
  }
  return results;
}

export function buildHtmlExtractionContext(args: {
  html: string;
  title?: string;
  scripts: ScriptTag[];
  jsonScripts: JsonScriptPayload[];
  jsonLd: JsonScriptPayload[];
  assignments: AssignmentExtraction[];
}): HtmlExtractionContext {
  return {
    ...args,
    findAssignment(globalName) {
      return args.assignments.find((assignment) => assignment.globalName === globalName);
    },
    findJsonScriptById(id) {
      return args.jsonScripts.find((script) => script.attrs.id === id);
    },
    findJsonScriptsByType(type) {
      return args.jsonScripts.filter((script) => script.attrs.type === type);
    }
  };
}

function parseAttributes(attrsSource: string): Record<string, string | true> {
  const attrs: Record<string, string | true> = {};
  let match: RegExpExecArray | null;
  while ((match = ATTR_RE.exec(attrsSource)) !== null) {
    const [, key, doubleQuoted, singleQuoted, bare] = match;
    attrs[key] = doubleQuoted ?? singleQuoted ?? bare ?? true;
  }
  return attrs;
}

function tryParseJson(raw: string): { data?: unknown; parseError?: string } {
  try {
    return { data: JSON.parse(raw) };
  } catch (error) {
    return {
      parseError: error instanceof Error ? error.message : String(error)
    };
  }
}

function extractAssignedLiteral(scriptContent: string, globalName: string): string | undefined {
  const patterns = [
    new RegExp(`${escapeRegExp(globalName)}\\s*=\\s*`),
    new RegExp(`window\\.${escapeRegExp(globalName)}\\s*=\\s*`),
    new RegExp(`self\\.${escapeRegExp(globalName)}\\s*=\\s*`),
    new RegExp(`globalThis\\.${escapeRegExp(globalName)}\\s*=\\s*`)
  ];

  for (const pattern of patterns) {
    const match = pattern.exec(scriptContent);
    if (!match || match.index < 0) {
      continue;
    }

    const start = match.index + match[0].length;
    const literal = readBalancedLiteral(scriptContent, start);
    if (literal) {
      return literal;
    }
  }

  return undefined;
}

function readBalancedLiteral(input: string, startIndex: number): string | undefined {
  let index = skipWhitespace(input, startIndex);
  const first = input[index];
  if (!first) {
    return undefined;
  }

  if (first !== '{' && first !== '[' && first !== '"') {
    return readUntilSemicolon(input, index);
  }

  const stack: string[] = [];
  let inString = false;
  let stringQuote = '';
  let escaping = false;
  const begin = index;

  while (index < input.length) {
    const char = input[index] as string;

    if (inString) {
      if (escaping) {
        escaping = false;
      } else if (char === '\\') {
        escaping = true;
      } else if (char === stringQuote) {
        inString = false;
      }
      index += 1;
      continue;
    }

    if (char === '"' || char === "'") {
      inString = true;
      stringQuote = char;
      index += 1;
      continue;
    }

    if (char === '{') {
      stack.push('}');
    } else if (char === '[') {
      stack.push(']');
    } else if (char === '}' || char === ']') {
      const expected = stack.pop();
      if (expected !== char) {
        return undefined;
      }
      if (stack.length === 0) {
        return input.slice(begin, index + 1).trim();
      }
    }

    index += 1;
  }

  return undefined;
}

function readUntilSemicolon(input: string, startIndex: number): string | undefined {
  const end = input.indexOf(';', startIndex);
  const slice = end >= 0 ? input.slice(startIndex, end) : input.slice(startIndex);
  const trimmed = slice.trim();
  return trimmed === '' ? undefined : trimmed;
}

function skipWhitespace(input: string, index: number): number {
  while (index < input.length && /\s/.test(input[index] ?? '')) {
    index += 1;
  }
  return index;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
