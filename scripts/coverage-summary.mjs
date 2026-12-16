// Writes the coverage numbers into the GitHub Actions job summary.
import { appendFileSync, readFileSync } from 'node:fs';

const { total } = JSON.parse(readFileSync('coverage/coverage-summary.json', 'utf8'));
const row = (name, key) => `| ${name} | ${total[key].pct}% | ${total[key].covered} / ${total[key].total} |`;
const table = [
  '## Test coverage',
  '',
  '| | Coverage | Covered |',
  '|---|---|---|',
  row('Lines', 'lines'),
  row('Statements', 'statements'),
  row('Functions', 'functions'),
  row('Branches', 'branches'),
  '',
  'Minimum required by the brief: 70%.',
].join('\n');

console.log(table);
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${table}\n`);
}
