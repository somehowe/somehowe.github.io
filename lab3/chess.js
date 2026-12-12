// Three composed positions. White moves first. No castling rights, en
// passant targets or pawns within one move of promotion for either side.
const puzzles = [
  [
    '6k1/p4ppp/8/8/r7/2N5/5PPP/1R4K1',
    'The king is boxed in by its own pawns. Look along the back rank.',
    'The rook covers the back rank. Three black pawns close off the exits.',
  ],
  [
    '5r1k/5ppp/8/7Q/8/3B4/5PPP/6K1',
    'Follow the white bishop’s diagonal to find a protected capture.',
    'The bishop guards the queen. The queen covers both escape squares.',
  ],
  [
    '6rk/5ppp/7N/2b5/8/8/5PPP/3R2K1',
    'The king is surrounded. Which piece can jump over its guards?',
    'Smothered mate. The knight jumps in and the king’s own pieces trap it.',
  ],
];

const names = { K: 'king', Q: 'queen', B: 'bishop', N: 'knight', R: 'rook', P: 'pawn' };
const files = 'abcdefgh';
const square = (i) => files[i % 8] + (8 - Math.floor(i / 8));
const white = (p) => p !== '.' && p === p.toUpperCase();
const unpack = (fen) => [...fen.replaceAll('/', '').replace(/[1-8]/g, (n) => '.'.repeat(+n))];

function reaches(board, from, to, attack = false) {
  if (from === to) return false;
  const piece = board[from],
    target = board[to];
  const x = (to % 8) - (from % 8),
    y = (to >> 3) - (from >> 3);
  const a = Math.abs(x),
    b = Math.abs(y);
  const straight = !a || !b,
    diagonal = a === b;
  switch (piece.toUpperCase()) {
    case 'P': {
      const dy = white(piece) ? -1 : 1;
      if (attack || target !== '.') return a === 1 && y === dy;
      return (
        !a && (y === dy || (y === 2 * dy && from >> 3 === (dy < 0 ? 6 : 1) && board[from + 8 * dy] === '.'))
      );
    }
    case 'K':
      return Math.max(a, b) === 1;
    case 'N':
      return a * b === 2;
    case 'R':
      if (!straight) return false;
      break;
    case 'B':
      if (!diagonal) return false;
      break;
    case 'Q':
      if (!straight && !diagonal) return false;
      break;
    default:
      return false;
  }
  const step = Math.sign(y) * 8 + Math.sign(x);
  for (let i = from + step; i !== to; i += step) if (board[i] !== '.') return false;
  return true;
}

function inCheck(board, light) {
  const king = board.indexOf(light ? 'K' : 'k');
  return board.some((p, i) => p !== '.' && white(p) !== light && reaches(board, i, king, true));
}

function moves(board, light) {
  const legal = [];
  board.forEach((piece, from) => {
    if (piece === '.' || white(piece) !== light) return;
    board.forEach((target, to) => {
      if (target !== '.' && (white(target) === light || target.toUpperCase() === 'K')) return;
      if (!reaches(board, from, to)) return;
      const after = board.slice();
      after[to] = piece;
      after[from] = '.';
      if (inCheck(after, light)) return;
      const capture = target !== '.';
      const prefix = piece.toUpperCase() === 'P' ? (capture ? files[from % 8] : '') : piece.toUpperCase();
      legal.push({ from, to, after, label: prefix + (capture ? 'x' : '') + square(to) });
    });
  });
  return legal;
}

// Original line drawings in one common 44-unit square.
const shapes = {
  K: '<path d="M22 3v10M17 7h10M15 33l-2-7C3 18 9 9 18 15l4 5 4-5c9-6 15 3 5 11l-2 7Z"/><path class="ec-detail" d="M13 26q9-5 18 0M15 29q7-3 14 0M22 20v3"/>',
  Q:
    '<path d="M13 33 6 13l10 9-2-13 6 11 2-15 3 15 5-11-2 13 10-9-7 20Z"/>' +
    [
      [6, 13],
      [14, 9],
      [22, 5],
      [30, 9],
      [38, 13],
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.1"/>`)
      .join('') +
    '<path class="ec-detail" d="M12 28q10-4 20 0"/>',
  P: '<path d="M15 33q5-7 3-13a7 7 0 1 1 8 0q-2 6 3 13Z"/><path d="M16 21h12"/>',
  R: '<path d="M12 33v-3l3-3V16l-4-3V6h5v4h4V6h4v4h4V6h5v7l-4 3v11l3 3v3Z"/><path class="ec-detail" d="M15 16h14M15 27h14"/>',
  B: '<circle cx="22" cy="5" r="2.2"/><path d="M13 33q6-7 3-10Q9 17 22 7q13 10 6 16-3 3 3 10Z"/><path class="ec-detail" d="M26 12l-6 7M16 24h12"/>',
  N: '<path d="M12 33q1-6 8-12l-3-1q-7 8-11 2l4-7 5-5-1-6 8 4q13 3 12 25Z"/><path class="ec-detail" d="M22 11q7 4 7 17M14 15h1"/>',
};
function icon(piece) {
  const key = piece.toUpperCase();
  return `<svg viewBox="0 0 44 44" aria-hidden="true" class="${white(piece) ? 'ec-white' : 'ec-black'}">
    ${shapes[key]}<path d="M11 33h22l2 5H9Z"/></svg>`;
}

export function setupChess(root) {
  root.innerHTML = `<div class="ec-layout">
    <div class="ec-board" role="grid" aria-label="Chessboard. Use arrows to move, Enter or Space to select, Escape to cancel."></div>
    <div class="ec-panel">
      <div class="ec-top"></div><div class="ec-meter" aria-hidden="true"></div>
      <strong class="ec-title">Mate in one</strong>
      <div class="ec-turn">White to move</div>
      <div class="ec-feedback" role="status" aria-atomic="true">
        <strong></strong><p></p>
      </div>
      <div class="ec-controls"><button type="button" class="ec-hint">Hint</button>
        <button type="button" class="ec-next">Next puzzle</button></div>
    </div></div>`;
  const get = (s) => root.querySelector(s);
  const grid = get('.ec-board'),
    hint = get('.ec-hint'),
    next = get('.ec-next');
  const cells = [],
    solved = new Set();
  let index = 0,
    board,
    options,
    solution,
    selected,
    last,
    state,
    focus;
  const rows = [];
  for (let i = 0; i < 64; i++) {
    if (i % 8 === 0) {
      const row = document.createElement('div');
      row.setAttribute('role', 'row');
      grid.append(row);
      rows.push(row);
    }
    const cell = document.createElement('div'),
      button = document.createElement('button');
    cell.setAttribute('role', 'gridcell');
    button.type = 'button';
    button.onclick = () => {
      moveFocus(i);
      choose(i);
    };
    button.onkeydown = (event) => {
      const step = { ArrowUp: -8, ArrowDown: 8, ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (event.key === 'Escape' && !last) {
        select(null);
        return;
      }
      if (!step) return;
      event.preventDefault();
      if ((step === -1 && i % 8 === 0) || (step === 1 && i % 8 === 7)) return;
      if (cells[i + step]) moveFocus(i + step);
    };
    if (i % 8 === 0) button.dataset.rank = square(i)[1];
    if (i >= 56) button.dataset.file = square(i)[0];
    cell.append(button);
    rows.at(-1).append(cell);
    cells.push(button);
  }
  function moveFocus(i) {
    cells[focus].tabIndex = -1;
    focus = i;
    cells[i].tabIndex = 0;
    cells[i].focus({ preventScroll: true });
  }
  function message(title, text) {
    get('.ec-feedback strong').textContent = title;
    get('.ec-feedback p').textContent = text;
  }
  function paint() {
    const targets = options.filter((m) => m.from === selected).map((m) => m.to);
    cells.forEach((button, i) => {
      const p = board[i],
        legal = targets.includes(i);
      button.tabIndex = i === focus ? 0 : -1;
      button.className = (i + (i >> 3)) % 2 ? 'ec-dark' : '';
      if (selected === i || last?.to === i) button.classList.add('ec-selected');
      if (last?.from === i) button.classList.add('ec-from');
      if (legal) button.classList.add(p === '.' ? 'ec-target' : 'ec-capture');
      const label = p === '.' ? 'empty' : (white(p) ? 'white ' : 'black ') + names[p.toUpperCase()];
      button.setAttribute(
        'aria-label',
        square(i) +
          ', ' +
          label +
          (legal ? ', legal destination' : '') +
          (selected === i ? ', selected' : ''),
      );
      button.innerHTML = p === '.' ? '' : icon(p);
    });
    get('.ec-top').textContent = `Puzzle 0${index + 1} / 0${puzzles.length}`;
    get('.ec-meter').innerHTML = puzzles
      .map((_, i) => `<i class="${solved.has(i) ? 'ec-won' : i === index ? 'ec-current' : ''}"></i>`)
      .join('');
    get('.ec-panel').dataset.turn = last ? 'black' : 'white';
    get('.ec-turn').textContent = state === 'won' ? 'Checkmate' : last ? 'Black to move' : 'White to move';
    next.textContent = state === 'won' && solved.size === puzzles.length ? 'Play again' : 'Next puzzle';
    hint.textContent = last ? 'Retry' : 'Hint';
  }
  function select(i) {
    selected = i;
    if (i === null) message('', 'Choose a white piece, then a square to deliver checkmate.');
    else
      message(
        'White ' + names[board[i]] + ' on ' + square(i),
        options.some((m) => m.from === i) ? 'Choose a marked square.' : 'This piece has no legal moves.',
      );
    paint();
  }
  function choose(i) {
    if (last) return;
    if (white(board[i])) {
      select(selected === i ? null : i);
      return;
    }
    const move = options.find((m) => m.from === selected && m.to === i);
    if (!move) {
      message(
        '',
        selected === null ? 'Choose a white piece first.' : 'That move is illegal. Choose a marked square.',
      );
      return;
    }
    last = move;
    selected = null;
    board = move.after;
    const check = inCheck(board, false),
      reply = moves(board, false)[0];
    if (check && !reply) {
      solved.add(index);
      state = 'won';
      message(move.label + '# · Solved', puzzles[index][2]);
    } else {
      message(
        move.label + (check ? '+ · Check only' : ' · No check'),
        reply ? 'Black can play ' + reply.label + '. Try another move.' : 'Stalemate. Try another move.',
      );
    }
    paint();
    if (grid.matches(':focus-within')) (state === 'won' ? next : hint).focus({ preventScroll: true });
  }
  function start() {
    last = null;
    state = 'ready';
    board = unpack(puzzles[index][0]);
    options = moves(board, true);
    solution = options.find((m) => inCheck(m.after, false) && !moves(m.after, false).length);
    focus = board.indexOf('K');
    select(null);
  }
  hint.onclick = () => {
    if (last) start();
    else {
      select(solution.from);
      message('Hint', puzzles[index][1]);
    }
    moveFocus(selected ?? focus);
  };
  next.onclick = () => {
    if (solved.size === puzzles.length && state === 'won') {
      solved.clear();
      index = 0;
    } else
      do index = (index + 1) % puzzles.length;
      while (solved.has(index) && solved.size < puzzles.length);
    start();
    moveFocus(focus);
  };
  start();
}
