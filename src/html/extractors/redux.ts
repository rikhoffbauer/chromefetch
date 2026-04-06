import { createMultiAssignmentExtractor } from './assignment.js';

export const reduxExtractor = createMultiAssignmentExtractor('redux', ['__PRELOADED_STATE__', '__INITIAL_STATE__']);
