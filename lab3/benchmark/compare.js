import { example } from './example.js';
import { evaluate } from './metrics.js';
import { plot } from './chart.js';

const $ = (s) => document.querySelector(s),
  pageSize = 8;
const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const percent = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2, signDisplay: 'exceptZero' });
const names = { improved: 'Improved', regressed: 'Regressed', both: 'Both correct', neither: 'Both failed' };
const outcome = ({ baseline: b, candidate: c }) =>
  b.correct ? (c.correct ? 'both' : 'regressed') : c.correct ? 'improved' : 'neither';
let rows,
  results,
  view,
  page = 0;
function row(target, data) {
  const tr = target.insertRow();
  for (const value of data) tr.insertCell().textContent = value;
  return tr;
}
function inspect() {
  const table = $('#observations tbody'),
    start = page * pageSize;
  table.replaceChildren();
  for (const r of view.slice(start, start + pageSize)) {
    const code = outcome(r);
    const tr = row(table, [
      r.id.trim(),
      ...[r.baseline.tokens, r.candidate.tokens, r.baseline.ms, r.candidate.ms].map((n) => number.format(n)),
      names[code],
    ]);
    tr.lastChild.className = code;
  }
  $('#range').textContent = view.length
    ? start + 1 + '–' + Math.min(start + pageSize, view.length) + ' of ' + view.length
    : 'No matching questions';
  $('#next').disabled = start + pageSize >= view.length;
  $('#previous').disabled = page === 0;
}
function filter() {
  const f = $('#filter').value;
  view = f === 'all' ? rows : rows.filter((r) => outcome(r) === f);
  page = 0;
  inspect();
}
function display(input) {
  const summary = evaluate(input);
  results = summary;
  rows = input;
  const { baseline: b, candidate: c, count, regressed, savings, delta, improved } = summary;
  $('#error').hidden = true;
  $('#dataset').textContent =
    (input === example ? 'Synthetic example' : 'Local data') +
    ' · ' +
    number.format(count) +
    (count === 1 ? ' question' : ' paired questions');
  $('#example').hidden = input === example;
  $('#summary').replaceChildren();
  for (const [label, value] of [
    ['Tokens per correct answer', savings === null ? 'N/A' : percent.format(-savings) + '%'],
    ['Accuracy change', percent.format(delta) + ' pp'],
    ['Newly correct', improved],
    ['Regressions', regressed],
  ]) {
    const item = document.createElement('div'),
      dt = document.createElement('span'),
      dd = document.createElement('strong');
    dt.textContent = label;
    dd.textContent = value;
    item.append(dt, dd);
    $('#summary').append(item);
  }
  const totals = $('#totals tbody');
  totals.replaceChildren();
  for (const [field, name, suffix] of [
    ['correct', 'Correct', ''],
    ['accuracy', 'Accuracy', '%'],
    ['tokens', 'All tokens', ''],
    ['perCorrect', 'Tokens / correct', ''],
    ['p99', 'p99 time', ' ms'],
  ]) {
    row(totals, [name, ...[b, c].map((r) => (r[field] === null ? 'N/A' : number.format(r[field]) + suffix))]);
  }
  plot($('#plot'), input);
  $('#sample-note').textContent =
    (count > 100 ? 'Chart samples 100 of ' + count + ' questions. Metrics use all questions. ' : '') +
    'Each vertical line joins the same question in the two runs. Accuracy changes are in percentage points (pp).';
  $('#filter').value = 'all';
  filter();
}
function download(data, filename) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
$('#example').onclick = () => display(example);
$('#load').onclick = () => $('#file').click();
$('#file').onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = '';
  try {
    if (file.size > 10_000_000) throw Error('The file exceeds 10 MB.');
    const raw = await file.text();
    const data = JSON.parse(raw);
    display(data);
  } catch (err) {
    const message =
      err instanceof SyntaxError
        ? 'Could not parse JSON. Download the sample for the expected format.'
        : err.message;
    $('#error').textContent = message + ' Keeping the previous results.';
    $('#error').hidden = false;
  }
};
$('#save').onclick = () =>
  download(
    {
      source: rows === example ? 'synthetic' : 'local',
      metrics: results,
      units: {
        accuracy: 'percent',
        delta: 'percentage points',
        savings: 'percent reduction in tokens per correct answer',
        p99: 'milliseconds, nearest rank',
      },
    },
    'paired-results.json',
  );
$('#sample').onclick = () => download(example, 'paired-questions.json');
$('#previous').onclick = () => {
  page--;
  inspect();
};
$('#next').onclick = () => {
  page++;
  inspect();
};
$('#filter').onchange = filter;
display(example);
