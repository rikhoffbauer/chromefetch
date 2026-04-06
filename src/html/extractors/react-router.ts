import { createMultiAssignmentExtractor } from './assignment.js';

export const reactRouterExtractor = createMultiAssignmentExtractor('react-router', [
  '__staticRouterHydrationData',
  '__reactRouterHydrationData'
]);
