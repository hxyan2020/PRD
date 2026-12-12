import type { Flashcard } from './types'

/**
 * DevOps flashcards (target: 100).
 * Replace / extend this list with the full Q&A set.
 * Placeholder samples below keep the review UI usable until then.
 */
export const devopsCards: Flashcard[] = [
  {
    id: 'devops-001',
    question: 'What does CI stand for, and what problem does it solve?',
    answer:
      'Continuous Integration — frequently merging code into a shared branch with automated build/test so integration bugs surface early.',
  },
  {
    id: 'devops-002',
    question: 'Why separate build artifacts from deploy configuration?',
    answer:
      'So the same tested artifact can promote across environments; config/env differences stay outside the binary and reduce “works in staging only” risk.',
  },
  {
    id: 'devops-003',
    question: 'Name one signal that belongs in a production readiness checklist for an AI feature.',
    answer:
      'Examples: eval/golden-set gate, cost/latency budgets, rollback/feature flag, tracing for prompts/retrieval, and on-call ownership.',
  },
]
