import type { HtmlExtractor, HtmlInspectionResult } from '../types.js';
import {
  buildHtmlExtractionContext,
  extractAssignments,
  extractJsonLd,
  extractJsonScripts,
  extractScriptTags,
  extractTitle
} from './parser.js';
import { apolloExtractor } from './extractors/apollo.js';
import { mobxExtractor } from './extractors/mobx.js';
import { nextDataExtractor } from './extractors/next.js';
import { nuxtExtractor } from './extractors/nuxt.js';
import { reactRouterExtractor } from './extractors/react-router.js';
import { reduxExtractor } from './extractors/redux.js';
import { remixExtractor } from './extractors/remix.js';
import { svelteKitExtractor } from './extractors/sveltekit.js';

const DEFAULT_ASSIGNMENT_NAMES = [
  '__NEXT_DATA__',
  '__remixContext',
  '__staticRouterHydrationData',
  '__reactRouterHydrationData',
  '__APOLLO_STATE__',
  '__INITIAL_STATE__',
  '__PRELOADED_STATE__',
  '__NUXT__',
  '__mobxGlobals',
  '__SVELTEKIT_DATA__'
];

const DEFAULT_EXTRACTORS: HtmlExtractor[] = [
  nextDataExtractor,
  remixExtractor,
  reactRouterExtractor,
  reduxExtractor,
  apolloExtractor,
  nuxtExtractor,
  mobxExtractor,
  svelteKitExtractor
];

export interface InspectHtmlOptions {
  extractors?: HtmlExtractor[];
  assignmentNames?: string[];
}

export function inspectHtml(html: string, options: InspectHtmlOptions = {}): HtmlInspectionResult {
  const title = extractTitle(html);
  const scripts = extractScriptTags(html);
  const jsonScripts = extractJsonScripts(scripts);
  const jsonLd = extractJsonLd(jsonScripts);
  const assignments = extractAssignments(scripts, options.assignmentNames ?? DEFAULT_ASSIGNMENT_NAMES);
  const context = buildHtmlExtractionContext({
    html,
    title,
    scripts,
    jsonScripts,
    jsonLd,
    assignments
  });

  const detections = Object.fromEntries(
    (options.extractors ?? DEFAULT_EXTRACTORS)
      .map((extractor) => [extractor.name, extractor.extract(context)] as const)
      .filter((entry) => entry[1] !== undefined)
  );

  return {
    htmlLength: html.length,
    title,
    scripts,
    jsonScripts,
    jsonLd,
    assignments,
    detections
  };
}

export {
  apolloExtractor,
  mobxExtractor,
  nextDataExtractor,
  nuxtExtractor,
  reactRouterExtractor,
  reduxExtractor,
  remixExtractor,
  svelteKitExtractor
};
