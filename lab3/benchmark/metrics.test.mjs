// Run with Node 22.7 or later using node --test metrics.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { evaluate } from "./metrics.js";

const run = (tokens = 10, correct = true, ms = 1) => ({ tokens, correct, ms });
const pair = (id = "q", baseline = run(), candidate = run()) => ({ id, baseline, candidate });

test("counts each transition and charges failed questions to the successful answers", () => {
  const rows = [
    pair("same", run(5, true, 2), run(6, true, 5)),
    pair("gain", run(7, false, 14), run(3, true, 8)),
    pair("loss", run(8, true, 7), run(5, false, 21.5)),
    pair("miss", run(20, false, 99), run(6, false, 1))
  ];
  assert.deepEqual(evaluate(rows), {
    count: 4,
    baseline: { correct: 2, accuracy: 50, tokens: 40, perCorrect: 20, p99: 99 },
    candidate: { correct: 2, accuracy: 50, tokens: 20, perCorrect: 10, p99: 21.5 },
    savings: 50, delta: 0, improved: 1, regressed: 1, both: 1, neither: 1
  });
});

test("computes signed accuracy change and uncapped relative cost from raw totals", () => {
  const rows = [pair("a"), pair("b", run(10, false)), pair("c", run(10, false))];
  const forward = evaluate(rows);
  assert.equal(forward.baseline.accuracy, 100 / 3);
  assert.equal(forward.delta, 200 / 3);
  assert.ok(Math.abs(forward.savings - 200 / 3) < 1e-10);
  const reverse = evaluate(rows.map(r => pair(r.id, r.candidate, r.baseline)));
  assert.equal(reverse.delta, -200 / 3);
  assert.equal(reverse.savings, -200);
});

test("uses fractional costs without rounding before division", () => {
  const result = evaluate([
    pair("q1", run(1), run(2)),
    pair("q2", run(4), run(2)),
    pair("q3", run(2, false), run(1))
  ]);
  assert.equal(result.baseline.perCorrect, 7 / 2);
  assert.equal(result.candidate.perCorrect, 5 / 3);
  assert.ok(Math.abs(result.savings - 100 * (1 - 10 / 21)) < 1e-10);
});

test("zero successes and zero baseline cost produce null ratios, never infinities", () => {
  for (const [a, b] of [[false, false], [false, true], [true, false]]) {
    const result = evaluate([pair("q", run(10, a), run(20, b))]);
    assert.equal(result.baseline.perCorrect, a ? 10 : null);
    assert.equal(result.candidate.perCorrect, b ? 20 : null);
    assert.equal(result.savings, null);
  }
  assert.equal(evaluate([pair("q", run(0))]).savings, null);
  assert.equal(evaluate([pair("q", run(0), run(0))]).savings, null);
  assert.equal(evaluate([pair("q", run(), run(0))]).savings, 100);
  assert.equal(evaluate([pair("q", run(0, true, 0))]).baseline.p99, 0);
});

test("nearest rank p99 at exact and nonintegral ranks, independent of input order", () => {
  for (const [n, expected] of [[1, 1], [99, 99], [100, 99], [101, 100], [200, 198]]) {
    const rows = Array.from({ length: n }, (_, i) =>
      pair(String(i), run(10, true, n - i), run(10, false, (i + 1) / 4)));
    const result = evaluate(rows);
    assert.equal(result.baseline.p99, expected);
    assert.equal(result.candidate.p99, expected / 4);
    assert.equal(rows[0].baseline.ms, n);
  }
});

test("permits metadata, frozen records, long identifiers and object property names as ids", () => {
  const sample = Object.freeze({ ...run(), retryCount: 3 });
  const rows = Object.freeze(["__proto__", "constructor", "x".repeat(256)].map(id =>
    Object.freeze({ ...pair(id, sample, sample), label: "example" })));
  assert.equal(evaluate(rows).both, 3);
});

test("rejects empty, sparse, oversized and malformed datasets with a row reference", () => {
  for (const value of [null, {}, "[]", 2]) assert.throws(() => evaluate(value), /array/i);
  for (const value of [[], Array(20_001)]) assert.throws(() => evaluate(value), /20,000/);
  assert.throws(() => evaluate(Array(1)), /Row 1/);
  for (const value of [undefined, [], null, false, "", { baseline: run() }]) {
    assert.throws(() => evaluate([pair(), value]), /Row 2/);
  }
  for (const id of [0, true, " ", "x".repeat(257), "", null, [], {}]) {
    assert.throws(() => evaluate([pair(id)]), /Row 1.*id/);
  }
  assert.throws(() => evaluate([pair("a"), pair("a")]), /Rows 1 and 2.*duplicate/);
  assert.throws(() => evaluate([pair("a"), pair("b"), pair(" a ")]), /Rows 1 and 3.*duplicate/);
});

test("rejects missing fields, type coercion, nonfinite values and unreasonable magnitudes", () => {
  const invalid = {
    tokens: [null, -1, 1.5, false, "10", NaN, Infinity, 1_000_000_001],
    correct: [null, "false", "true", 1, 0, {}],
    ms: [null, -0.1, "5", true, Infinity, NaN, 2_592_000_001]
  };
  for (const side of ["baseline", "candidate"]) {
    const incomplete = pair();
    delete incomplete[side];
    assert.throws(() => evaluate([incomplete]), new RegExp("Row 1 " + side));
    for (const value of [[], false, null, "missing", Object.create(run())]) {
      assert.throws(() => evaluate([{ ...pair(), [side]: value }]), new RegExp("Row 1 " + side));
    }
    for (const [key, values] of Object.entries(invalid)) {
      for (const value of [undefined, ...values]) {
        const row = pair("b");
        if (value === undefined) delete row[side][key];
        else row[side][key] = value;
        assert.throws(() => evaluate([pair("a"), row]), new RegExp("Row 2 " + side + "\\." + key));
      }
    }
  }
});

test("all maximum values fit exactly under the safe integer limit", () => {
  const largest = run(1_000_000_000, true, 2_592_000_000);
  const result = evaluate(Array.from({ length: 20_000 }, (_, i) => pair(String(i), largest, largest)));
  assert.equal(result.baseline.tokens, 20_000_000_000_000);
  assert.equal(result.candidate.p99, largest.ms);
  assert.equal(result.savings, 0);
  assert.equal(result.both, 20_000);
});
