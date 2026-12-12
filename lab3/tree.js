// Order four. Separators are the minimum key of the child to their right.
// Only leaf pages hold values. The sibling chain stays in key order.
export class PageTree {
  constructor() {
    this.pages = 0;
    this.size = 0;
    this.root = this.page(true);
  }

  page(leaf) {
    return { id: ++this.pages, keys: [], ...(leaf ? { values: [], next: null } : { children: [] }) };
  }

  lookup(key) {
    const path = [this.root];
    let node = this.root;
    while (node.children) {
      let i = 0;
      while (key >= node.keys[i]) i++;
      node = node.children[i];
      path.push(node);
    }
    const index = node.keys.indexOf(key);
    return { path, node, found: index >= 0, value: node.values[index] };
  }

  insert(key, value) {
    const { path, node, found } = this.lookup(key);
    const splits = [];
    if (found) {
      node.values[node.keys.indexOf(key)] = value;
      return { updated: true, splits };
    }
    this.size++;
    let i = 0;
    while (key > node.keys[i]) i++;
    node.keys.splice(i, 0, key);
    node.values.splice(i, 0, value);
    let left = path.pop();
    while (left.keys.length > 3) {
      const right = this.page(!left.children);
      let separator;
      if (left.children) {
        // Move the middle key up. It no longer separates keys on this page.
        right.children = left.children.splice(3);
        right.keys = left.keys.splice(3);
        separator = left.keys.pop();
      } else {
        // Copy the separator. The value remains on the new right leaf.
        right.keys = left.keys.splice(2);
        right.values = left.values.splice(2);
        right.next = left.next;
        left.next = right;
        separator = right.keys[0];
      }
      let parent = path.pop();
      if (!parent) {
        parent = this.root = this.page(false);
        parent.children.push(left);
      }
      const at = parent.children.indexOf(left);
      parent.children.splice(at + 1, 0, right);
      parent.keys.splice(at, 0, separator);
      splits.push({ page: left.id, separator, parent: parent.id });
      left = parent;
    }
    return { updated: false, splits };
  }
}

function seed() {
  const tree = new PageTree();
  for (const [k, v] of [
    [8, 'ash'],
    [14, 'oak'],
    [32, 'elm'],
    [39, 'birch'],
    [64, 'fir'],
    [77, 'cedar'],
    [21, 'pine'],
    [46, 'spruce'],
    [89, 'maple'],
  ])
    tree.insert(k, v);
  return tree;
}

function diagram(box, tree, key, result) {
  const layers = result.path.length;
  const leaves = [];
  const pages = [];
  const edges = [];
  function place(node, row) {
    const page = { node, row };
    pages.push(page);
    if (node.children) {
      const children = node.children.map((child) => place(child, row + 1));
      page.col = (children[0].col + children.at(-1).col) / 2;
      for (const child of children) edges.push([page, child]);
    } else page.col = leaves.push(page) - 1;
    return page;
  }
  place(tree.root, 0);
  const n = leaves.length;
  const phone = box.clientWidth < 400;
  const gap = phone ? 14 : 20;
  const width = Math.max(box.clientWidth, (phone ? 17 : 22) * tree.size + gap * n);
  const height = Math.max(240, layers * 86);
  const cell = Math.min(42, Math.floor((width - gap * n) / tree.size));
  const font = cell < 21 ? 10 : cell < 29 ? 12 : 14;
  const rowHeight = Math.min(34, cell + 10);
  const links = [],
    cards = [];
  const spacing = Math.min(84, (width - cell * tree.size) / n);
  let left = (width - cell * tree.size - spacing * (n - 1)) / 2;
  for (const leaf of leaves) {
    leaf.x = Math.round(left + (leaf.node.keys.length * cell) / 2);
    left += leaf.node.keys.length * cell + spacing;
  }
  for (const p of pages) {
    const lo = leaves[Math.floor(p.col)].x,
      hi = leaves[Math.ceil(p.col)].x;
    p.x = Math.round(lo + (hi - lo) * (p.col % 1));
    p.y = Math.round(45 + ((height - 85) * p.row) / (layers - 1));
    p.w = p.node.keys.length * cell;
    p.active = result.path.includes(p.node);
  }
  for (const [a, b] of edges) {
    const top = a.y + rowHeight / 2;
    const bottom = b.y - rowHeight / 2 - 19;
    const port = a.x - a.w / 2 + cell * a.node.children.indexOf(b.node);
    // Bend the outer branches first so two child links never share a segment.
    const offset = Math.abs(a.node.children.indexOf(b.node) - a.node.keys.length / 2);
    const mid = Math.round(
      (top + bottom) / 2 + (a.node.keys.length === 3 ? (1 - offset) * 0.43 * (bottom - top) : 0),
    );
    links.push(
      `<path d="M${port} ${top} V${mid} H${b.x} V${bottom}" class="pt-wire${b.active ? ' pt-active' : ''}"/>`,
    );
  }
  for (const [i, page] of leaves.entries()) {
    if (!page.node.next) continue;
    const next = leaves[i + 1];
    const start = page.x + page.w / 2 + 3;
    const end = next.x - next.w / 2 - 3;
    links.push(`<path d="M${start} ${page.y} H${end} m-4 -3 4 3 -4 3" class="pt-link"/>`);
  }
  for (const { node, x, y, w, active } of pages) {
    const role = node === tree.root ? 'Root' : node.children ? 'Index' : 'Leaf';
    const label = role + ' P' + node.id;
    const h = rowHeight;
    const slots = node.keys
      .map((k, i) => {
        const a = cell * i,
          selected = key === k && !node.children;
        return `<g data-key="${k}" class="pt-key">
        <rect x="${a}" y="0" width="${cell}" height="${h}" fill="${selected ? '#1849ed' : 'transparent'}" rx="3"/>
        ${i ? `<path d="M${a} 0v${h}" stroke="${active ? '#a7befe' : '#dce1e9'}"/>` : ''}
        <text x="${a + cell / 2}" y="${h / 2 + font * 0.35}" fill="${selected ? '#fff' : active ? '#1849ed' : '#10141d'}" font-size="${font}">${k}</text>
      </g>`;
      })
      .join('');
    cards.push(`<g transform="translate(${x - w / 2} ${y - h / 2})">
      <text x="${w / 2}" y="-7" fill="${active ? '#1849ed' : '#626d7e'}" font-size="${font < 12 ? 10 : 11}">${label}</text>
      <rect width="${w}" height="${h}" rx="4" fill="${active ? '#eff4ff' : '#f8f9fb'}" stroke="${active ? '#1849ed' : '#c9d0dc'}"/>
      ${slots}</g>`);
  }
  box.innerHTML = `<svg width="${width}" height="${height}" role="img" aria-label="B+ tree with ${layers} levels. Leaf keys in order: ${leaves.map((p) => p.node.keys.join(', ')).join('. ')}" text-anchor="middle">${links.join('')}${cards.join('')}</svg>`;
  const focus = leaves.find((p) => p.active);
  if (width > box.clientWidth) box.scrollLeft = focus.x - box.clientWidth / 2;
}

export function setupTree(root) {
  if (!root) return;
  root.innerHTML = `
    <form>
      <label>Key<input name="key" type="number" required min="1" max="99" value="18"></label>
      <label>Value<input name="value" maxlength="16" value="fern" required autocomplete="off"></label>
      <button type="submit">Insert</button>
      <button type="button" data-find>Look up</button>
      <button type="reset">Reset</button>
    </form>
    <div class="pt-summary"><span></span><span>Search path</span></div>
    <div class="pt-graph"></div>
    <div class="pt-status" role="status"><strong></strong><span></span></div>`;
  const form = root.querySelector('form');
  const field = form.elements.namedItem('key');
  const value = form.elements.namedItem('value');
  const box = root.querySelector('.pt-graph');
  const ctrl = new AbortController();
  const opts = { signal: ctrl.signal };
  let tree, key, result;
  function render(k, message) {
    key = k;
    result = tree.lookup(k);
    root.querySelector('.pt-summary span').textContent =
      `${tree.size} records · ${tree.pages} pages · ${result.path.length} levels`;
    root.querySelector('.pt-status strong').textContent = result.path.map((p) => 'P' + p.id).join(' → ');
    root.querySelector('.pt-status span').textContent =
      message ||
      (result.found
        ? `Key ${k} stores “${result.value}”.`
        : `Key ${k} is absent. ` +
          (result.node.keys.length === 3
            ? 'Insert it to split this full leaf.'
            : 'This leaf has room for it.'));
    diagram(box, tree, key, result);
  }
  function reset() {
    tree = seed();
    render(18);
  }
  function lookup() {
    if (!field.reportValidity()) return;
    render(field.valueAsNumber);
    if (result.found) value.value = result.value;
  }
  form.addEventListener('reset', reset, opts);
  form.addEventListener(
    'submit',
    (event) => {
      event.preventDefault();
      const k = field.valueAsNumber;
      const { updated, splits } = tree.insert(k, value.value);
      let message = `${updated ? 'Updated' : 'Inserted'} ${k} → “${value.value}”.`;
      if (splits.length)
        message +=
          ' Split ' +
          splits.map((s) => 'P' + s.page).join(' and ') +
          '. P' +
          splits.at(-1).parent +
          ' now routes on ' +
          splits.at(-1).separator +
          '.';
      render(k, message);
    },
    opts,
  );
  form.querySelector('[data-find]').addEventListener('click', lookup, opts);
  box.addEventListener(
    'click',
    (e) => {
      const slot = e.target.closest('[data-key]');
      if (!slot) return;
      field.value = slot.dataset.key;
      lookup();
    },
    opts,
  );
  reset();
  const observer = new ResizeObserver(() => diagram(box, tree, key, result));
  observer.observe(box);
  return () => {
    ctrl.abort();
    observer.disconnect();
  };
}
