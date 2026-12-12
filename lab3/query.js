// An illustrative relational model for the portfolio. The selected edges
// drive the diagram, SQL text and a small in-memory evaluator, independently
// of the research compiler.
const data = {
  enrolments: [
    { student: 'Mira Chen', course_id: 12 },
    { student: 'Mira Chen', course_id: 35 },
    { student: 'Noah Ali', course_id: 23 },
    { student: 'Noah Ali', course_id: 12 },
    { student: 'Ada Park', course_id: 35 },
    { student: 'Ada Park', course_id: 23 },
  ],
  courses: [
    { id: 12, title: 'Databases', teacher_id: 9, room_id: 46 },
    { id: 23, title: 'Algorithms', teacher_id: 7, room_id: 41 },
    { id: 35, title: 'Graphics', teacher_id: 8, room_id: 41 },
  ],
  teachers: [
    { id: 7, name: 'J. Lee' },
    { id: 8, name: 'V. Roy' },
    { id: 9, name: 'K. Bell' },
  ],
  rooms: [
    { id: 41, name: 'Lab 2' },
    { id: 46, name: 'Hall 4' },
  ],
};

const first = { from: 'enrolments', key: 'course_id', to: 'courses' };
const routes = [
  { from: 'courses', key: 'teacher_id', to: 'teachers', column: 'teacher' },
  { from: 'courses', key: 'room_id', to: 'rooms', column: 'room' },
];

function query(student, destination) {
  const edges = [first, destination];
  const joins = edges.map(({ from, key, to }) => `JOIN ${to} ${to[0]}\n  ON ${to[0]}.id = ${from[0]}.${key}`);
  const sql = [
    `SELECT c.title, ${destination.to[0]}.name AS ${destination.column}`,
    'FROM enrolments e',
    ...joins,
    'WHERE e.student = ?',
    'ORDER BY c.title',
  ].join('\n');

  // Push the equality filter before the two primary-key joins. A missing
  // or null reference drops the row, as it would in SQL's inner join.
  let rows = data.enrolments.filter((row) => row.student === student).map((enrolments) => ({ enrolments }));
  for (const { from, key, to } of edges) {
    const byId = new Map(data[to].map((row) => [row.id, row]));
    rows = rows.flatMap((row) => {
      const match = byId.get(row[from][key]);
      return match ? [{ ...row, [to]: match }] : [];
    });
  }
  const result = rows.map((row) => [row.courses.title, row[destination.to].name]);
  result.sort(([a], [b]) => a.localeCompare(b, 'en'));
  return { sql, result };
}

function table(name, interactive) {
  const tag = interactive ? 'button' : 'div';
  const attrs = interactive ? `type="button" aria-label="Join ${name}"` : 'aria-hidden="true"';
  const fields = Object.keys(data[name][0])
    .map((field) => `<span class="qr-field" data-field="${field}">${field}</span>`)
    .join('');
  return `<${tag} ${attrs} class="qr-node" data-table="${name}">
    <span class="qr-name">${name}</span>${fields}
  </${tag}>`;
}

export function setupQuery(root) {
  root.classList.add('qr-demo');
  root.innerHTML = `
    <div class="qr-schema">
      <div class="qr-line">
        <label>Student <select aria-label="Student"></select></label>
        <span>Illustrative data</span>
      </div>
      <div class="qr-map" role="group" aria-label="Join enrolments to courses, then select a destination table">
        <svg class="qr-links" role="img"></svg>
        ${table('enrolments', false)}${table('courses', false)}
        ${routes.map((r) => table(r.to, true)).join('')}
      </div>
      <div class="qr-hint">Choose a destination table to run the join.</div>
    </div>
    <div class="qr-output">
      <div class="qr-line"><strong>Equivalent SQL</strong><span class="qr-param"></span></div>
      <pre><code></code></pre>
      <div class="qr-line qr-result"><strong>Result</strong><span class="qr-count"></span></div>
      <table aria-label="Joined rows">
        <thead><tr><th scope="col">title</th><th scope="col"></th></tr></thead>
        <tbody></tbody>
      </table>
      <span class="qr-sr" role="status" aria-atomic="true"></span>
    </div>`;
  const find = (selector) => root.querySelector(selector);
  const select = find('select'),
    svg = find('svg'),
    map = find('.qr-map');
  const node = (name) => find(`[data-table="${name}"]`);
  const field = (name, key) => node(name).querySelector(`[data-field="${key}"]`);
  const students = new Set(data.enrolments.map((row) => row.student));
  for (const student of students) select.add(new Option(student, student));
  let selected = routes[0];

  // Use the live field positions so a text resize, new font or stacked
  // phone layout keeps every link anchored to the correct key.
  function connect(animate = false) {
    const frame = map.getBoundingClientRect();
    if (!frame.width) return;
    const stacked = node('teachers').offsetTop > node('courses').offsetTop;
    const pieces = [first, ...routes].map((edge) => {
      const source = field(edge.from, edge.key).getBoundingClientRect();
      const target = field(edge.to, 'id').getBoundingClientRect();
      const reverse = stacked && edge === routes[0];
      const loop = stacked && edge === routes[1];
      const x = (reverse ? source.left : source.right) - frame.left;
      const y = source.top + source.height / 2 - frame.top;
      const u = (reverse || loop ? target.right : target.left) - frame.left;
      const v = target.top + target.height / 2 - frame.top;
      const mid = (x + u) / 2;
      const path = loop
        ? `M${x} ${y} h5 q8 0 8 8 V${v - 8} q0 8 -8 8 H${u}`
        : `M${x} ${y} C${mid} ${y} ${mid} ${v} ${u} ${v}`;
      const active = edge === selected || edge === first;
      const trace = animate && active ? `<path class="qr-trace" d="${path}" pathLength="100"/>` : '';
      return `<g class="${active ? 'qr-active' : ''}">
        <path d="${path}"/>${trace}<circle cx="${x}" cy="${y}" r="3"/>
        <circle cx="${u}" cy="${v}" r="3"/>
      </g>`;
    });
    svg.innerHTML = pieces.join('');
  }

  function run(animate = false) {
    const student = select.value;
    const { sql, result } = query(student, selected);
    for (const edge of routes) {
      node(edge.to).setAttribute('aria-pressed', String(edge === selected));
      field(edge.from, edge.key).classList.toggle('qr-key', edge === selected);
    }
    const code = find('code');
    code.replaceChildren();
    for (const token of sql.split(/(\b(?:SELECT|FROM|JOIN|ON|WHERE|AS|ORDER BY)\b|\?)/g)) {
      if (/^[A-Z?]/.test(token)) {
        const keyword = document.createElement('b');
        keyword.textContent = token;
        code.append(keyword);
      } else code.append(token);
    }
    find('.qr-param').textContent = `? = '${student}'`;
    find('.qr-count').textContent = result.length + (result.length === 1 ? ' row' : ' rows');
    find('th:last-child').textContent = selected.column;
    const body = find('tbody');
    body.replaceChildren();
    for (const values of result) {
      const row = body.insertRow();
      for (const value of values) row.insertCell().textContent = value;
    }
    find('.qr-sr').textContent = `${student}, ${selected.to}. ${result.map((r) => r.join(', ')).join('. ')}`;
    svg.setAttribute(
      'aria-label',
      [first, selected].map((edge) => `${edge.from}.${edge.key} joins ${edge.to}.id.`).join(' '),
    );
    connect(animate);
  }
  for (const edge of routes) {
    node(edge.to).onclick = () => {
      selected = edge;
      run(true);
    };
  }
  select.onchange = () => run(true);
  field(first.from, first.key).classList.add('qr-key');
  field(first.to, 'id').classList.add('qr-key');
  run();
  const observer = new ResizeObserver(() => connect());
  observer.observe(map);
  return () => observer.disconnect();
}
