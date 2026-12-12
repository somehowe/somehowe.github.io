// Each question contributes exactly one pair. Aggregate retries into that
// question's token count and elapsed time before calling evaluate.
const MAX_ROWS = 20_000;
const MAX_ID = 256;
const MAX_TOKENS = 1_000_000_000; // Totals remain exact integers at MAX_ROWS.
const MAX_MS = 30 * 24 * 60 * 60 * 1000;

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function accumulator() {
  return { correct: 0, tokens: 0, times: [] };
}

function add(total, row, side, number) {
  const prefix = 'Row ' + number + ' ' + side;
  if (!Object.hasOwn(row, side) || !isRecord(row[side])) {
    throw new TypeError(prefix + ' must be an object with tokens, correct and ms.');
  }
  const run = row[side];
  const { tokens, correct, ms } = run;
  if (!Object.hasOwn(run, 'tokens') || !Number.isInteger(tokens) || tokens < 0 || tokens > MAX_TOKENS) {
    throw new TypeError(prefix + '.tokens must be a whole number from 0 to 1,000,000,000.');
  }
  if (!Object.hasOwn(run, 'correct') || typeof correct !== 'boolean') {
    throw new TypeError(prefix + '.correct must be true or false.');
  }
  if (!Object.hasOwn(run, 'ms') || !Number.isFinite(ms) || ms < 0 || ms > MAX_MS) {
    throw new TypeError(prefix + '.ms must be a number from 0 to 2,592,000,000 (30 days).');
  }
  if (correct) total.correct++;
  total.tokens += tokens;
  total.times.push(ms);
  return correct;
}

function summarize({ correct, tokens, times }) {
  const count = times.length;
  // Nearest rank uses all question times, including failed attempts.
  times.sort((a, b) => a - b);
  return {
    correct,
    accuracy: (100 * correct) / count,
    tokens,
    perCorrect: correct ? tokens / correct : null,
    p99: times[Math.ceil((99 * count) / 100) - 1],
  };
}

export function evaluate(rows) {
  if (!Array.isArray(rows)) throw new TypeError('Expected an array of paired question results.');
  const count = rows.length;
  if (!count || count > MAX_ROWS) throw new RangeError('Provide between 1 and 20,000 questions.');

  const seen = new Map();
  const left = accumulator(),
    right = accumulator();
  let improved = 0,
    regressed = 0,
    both = 0,
    neither = 0;
  for (let i = 0; i < count; i++) {
    const row = rows[i],
      number = i + 1;
    if (!isRecord(row)) throw new TypeError('Row ' + number + ' must be a question object.');
    const id = Object.hasOwn(row, 'id') && typeof row.id === 'string' ? row.id.trim() : '';
    if (!id || id.length > MAX_ID) {
      throw new TypeError('Row ' + number + ' needs a nonblank string id of at most 256 characters.');
    }
    if (seen.has(id)) {
      throw new RangeError(
        'Rows ' +
          seen.get(id) +
          ' and ' +
          number +
          ' have a duplicate id. Combine retries into one row per question.',
      );
    }
    seen.set(id, number);
    const before = add(left, row, 'baseline', number);
    const after = add(right, row, 'candidate', number);
    if (before && after) both++;
    else if (before) regressed++;
    else if (after) improved++;
    else neither++;
  }

  const baseline = summarize(left),
    candidate = summarize(right);
  const savings =
    baseline.perCorrect > 0 && candidate.perCorrect !== null
      ? 100 * (1 - candidate.perCorrect / baseline.perCorrect)
      : null;
  const delta = (100 * (improved - regressed)) / count;
  return { count, baseline, candidate, savings, delta, improved, regressed, both, neither };
}
