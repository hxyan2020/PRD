import type { Flashcard } from './types'

/**
 * DevOps flashcards (target: 100).
 * Replace / extend this list with the full Q&A set.
 * Placeholder samples below keep the review UI usable until then.
 * Answers may include HTML rich text (bold, lists, tables, images, mermaid).
 */
export const devopsCards: Flashcard[] = [
  {
    id: 'devops-001',
    question: 'What does **CI** stand for, and what problem does it solve?',
    answer: [
      '<p><strong>Continuous Integration</strong> — frequently merging code into a shared branch with automated build/test so integration bugs surface early.</p>',
      '<ul>',
      '<li><strong>Fast feedback</strong> on every change</li>',
      '<li>Catch breakages before release</li>',
      '<li>Keep <code>main</code> releasable</li>',
      '</ul>',
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart LR\n  Dev[Developer push] --> CI[CI build + test]\n  CI -->|pass| Main[Update main]\n  CI -->|fail| Fix[Fix locally]</code></pre>',
    ].join(''),
  },
  {
    id: 'devops-002',
    question: 'Why separate build artifacts from deploy configuration?',
    answer: [
      '<p>So the same tested artifact can promote across environments; config/env differences stay outside the binary and reduce “works in staging only” risk.</p>',
      '<table class="notebook-table"><thead><tr><th>Keep in artifact</th><th>Keep in config</th></tr></thead>',
      '<tbody><tr><td>Compiled app / image digest</td><td>Env URLs, secrets, feature flags</td></tr>',
      '<tr><td>Locked dependency versions</td><td>Replicas, resource limits</td></tr></tbody></table>',
    ].join(''),
  },
  {
    id: 'devops-003',
    question:
      'Name one signal that belongs in a production readiness checklist for an AI feature.',
    answer: [
      '<p>Examples that belong on the checklist:</p>',
      '<ul>',
      '<li>Eval / golden-set gate</li>',
      '<li><strong>Cost / latency</strong> budgets</li>',
      '<li>Rollback / feature flag</li>',
      '<li>Tracing for prompts / retrieval</li>',
      '<li>On-call ownership</li>',
      '</ul>',
    ].join(''),
  },
]
