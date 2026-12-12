// Paired observations, sorted once by baseline size. Each line joins the
// two token counts for a single question. The summary uses every question.
export function plot(root, rows, dark = false) {
  const ordered = [...rows].sort((a, b) => a.baseline.tokens - b.baseline.tokens);
  const sample =
    ordered.length > 100
      ? Array.from({ length: 100 }, (_, i) => ordered[Math.round((i * (ordered.length - 1)) / 99)])
      : ordered;
  const top = Math.max(1, ...sample.map((r) => Math.max(r.baseline.tokens, r.candidate.tokens)));
  const accent = dark ? '#96c3ff' : '#1849ed',
    light = dark ? '#fafbfd' : '#15203d',
    ink = dark ? '#a8bce7' : '#57647c';
  let body =
    '<svg viewBox="0 0 480 265" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" font-family="Mono,monospace" font-size="12">';
  body +=
    '<circle cx="7" cy="10" r="4" fill="' +
    light +
    '"/><text x="19" y="14" fill="' +
    light +
    '">Baseline</text>';
  body +=
    '<circle cx="111" cy="10" r="4" fill="' +
    accent +
    '"/><text x="123" y="14" fill="' +
    accent +
    '">Candidate</text>';
  body += '<text x="477" y="14" text-anchor="end" fill="' + ink + '">Tokens</text>';
  for (let i = 0; i <= 4; i++) {
    const y = 39 + i * 46;
    body += '<path d="M4 ' + y + 'H400" stroke="' + ink + '" stroke-dasharray="2 3" opacity=".34"/>';
    body +=
      '<text x="477" y="' +
      (y + 4) +
      '" fill="' +
      ink +
      '" text-anchor="end">' +
      Math.round(((4 - i) * top) / 4).toLocaleString('en-US') +
      '</text>';
  }
  for (const [i, r] of sample.entries()) {
    const x = sample.length > 1 ? 6 + (i * 389) / (sample.length - 1) : 180;
    const a = 223 - (r.baseline.tokens / top) * 184,
      b = 223 - (r.candidate.tokens / top) * 184;
    body += '<path d="M' + x + ' ' + a + 'V' + b + '" stroke="' + accent + '" opacity=".53"/>';
    body +=
      '<circle cx="' +
      x +
      '" cy="' +
      a +
      '" r="2.25" fill="' +
      light +
      '"/><circle cx="' +
      x +
      '" cy="' +
      b +
      '" r="2.25" fill="' +
      accent +
      '"/>';
  }
  body +=
    '<text x="4" y="252" fill="' +
    ink +
    '">' +
    (dark ? 'Illustrative sample · ' : '') +
    sample.length +
    (sample.length === 1 ? ' question' : ' questions') +
    ' by baseline size</text></svg>';
  root.innerHTML = body;
}
