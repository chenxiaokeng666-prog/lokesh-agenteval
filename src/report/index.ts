// Report module public surface.
//
// Renderers over a SuiteReport:
//   - renderConsole: terminal scorecard for CI logs
//   - renderJson:    stable, key-sorted JSON for diffing and archival
//   - renderJUnit:   scenario verdicts and attempt counts for CI test viewers
//   - renderHtml:    a self-contained audit-ready report document (the product
//                    differentiator) suitable for handing to an auditor
//
// All are pure functions of the report; renderHtml also accepts optional
// document metadata.

export { renderConsole } from './console.js';
export { renderJson } from './json.js';
export { renderJUnit } from './junit.js';
export { renderHtml, type HtmlReportMeta } from './html.js';
