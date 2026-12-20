import type { SuiteReport } from '../core/types.js';

// XML 1.0 disallows most controls and lone surrogates. Character references
// keep tabs and newlines from being normalized to spaces in attribute values.
function attribute(value: string): string {
  return value
    .replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, '\uFFFD')
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&apos;')
    .replaceAll('\t', '&#9;').replaceAll('\n', '&#10;').replaceAll('\r', '&#13;');
}

/**
 * One JUnit case per scenario. Scenario IDs are public in this output, so use
 * non-sensitive IDs. Never include trace data, assertion details or error text.
 */
export function renderJUnit(report: SuiteReport): string {
  const threshold = report.config?.passThreshold ?? report.replayConfig?.passThreshold;
  let failures = 0;
  let errors = 0;
  const cases = report.scenarios.map(s => {
    const lines = [`  <testcase classname="AgentEval" name="${attribute(s.scenarioId)}">`];
    // A failed attempt can still be part of a passing scenario.
    if (!s.pass) {
      if (s.recordedRuns === 0) {
        errors++;
        lines.push('    <error message="Missing recording"/>');
      } else if (s.perRun.some(run => run.trace.error)) {
        errors++;
        lines.push('    <error message="Run error"/>');
      } else {
        failures++;
        lines.push('    <failure message="Scenario failed"/>');
      }
    }

    const stats = [`${s.passingRuns}/${s.totalRuns} attempts passed`];
    if (s.recordedRuns !== undefined) stats.push(`recordedRuns=${s.recordedRuns}`);
    if (threshold !== undefined) stats.push(`passThreshold=${threshold}`);
    lines.push(`    <system-out>${stats.join(', ')}</system-out>`, '  </testcase>');
    return lines.join('\n');
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<testsuite name="AgentEval" tests="${cases.length}" failures="${failures}" errors="${errors}" skipped="0">`,
    ...cases,
    '</testsuite>',
    '',
  ].join('\n');
}
