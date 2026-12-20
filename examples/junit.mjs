// After pnpm build, run: node examples/junit.mjs > results.xml
// Use non-sensitive scenario IDs. They become the test names in CI.
import { renderJUnit, runSuite } from 'agenteval-core';

const answers = ['ok', 'retry', 'ok'];
const report = await runSuite({
  async run(input) {
    return { input, finalText: answers.shift(), toolCalls: [] };
  },
}, [{
  id: 'lookup & verify',
  input: { user_message: 'Check the sample' },
  asserts: [{ kind: 'text_contains_one_of', options: ['ok'] }],
}], { runs: 3, passThreshold: 0.6 });

process.stdout.write(renderJUnit(report));
