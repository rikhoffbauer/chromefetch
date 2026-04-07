import { createAssignmentExtractor } from './assignment.js';

export const apolloExtractor = createAssignmentExtractor('apollo', '__APOLLO_STATE__');
