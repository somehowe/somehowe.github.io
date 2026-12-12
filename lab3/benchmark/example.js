// Repeatable teaching data. No model calls, experiments or real user text.
function makeExample() {
  let seed = 1312;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  return Array.from({ length: 80 }, (_, i) => {
    const difficulty = 0.18 + 0.75 * random();
    const baseline = {
      tokens: Math.floor(170 + 720 * difficulty + random() * 280),
      correct: random() > 0.26 * difficulty,
    };
    const candidate = {
      tokens: Math.floor(baseline.tokens * (0.45 + 0.69 * random())),
      correct: baseline.correct ? random() > 0.085 : random() > 0.58,
    };
    baseline.ms = Math.round(168 + baseline.tokens * 0.48 + random() * 115);
    candidate.ms = Math.round(189 + candidate.tokens * 0.5 + random() * 90);
    return { id: 'Q' + String(1 + i).padStart(3, '0'), baseline, candidate };
  });
}
export const example = makeExample();
