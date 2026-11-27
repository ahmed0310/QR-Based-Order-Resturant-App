/* Two-player Ludo (You = orange, Computer = green) – pure game logic.
   Board is a 15×15 grid; positions are expressed as "progress" per token:
   -1 = in base, 0..50 = on the shared track, 51..55 = home column, 56 = finished. */

export const FINISH = 56;

/* 52 shared track cells [row, col], clockwise, starting at red's start square */
export const TRACK = [
  [6, 1], [6, 2], [6, 3], [6, 4], [6, 5],
  [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6],
  [0, 7],
  [0, 8], [1, 8], [2, 8], [3, 8], [4, 8], [5, 8],
  [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], [6, 14],
  [7, 14],
  [8, 14], [8, 13], [8, 12], [8, 11], [8, 10], [8, 9],
  [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8],
  [14, 7],
  [14, 6], [13, 6], [12, 6], [11, 6], [10, 6], [9, 6],
  [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0],
  [7, 0],
  [6, 0],
];

/* Start squares + star squares can't be captured on */
export const SAFE = new Set([0, 8, 13, 21, 26, 34, 39, 47]);

export const PLAYERS = {
  you: {
    name: 'You',
    color: '#f7931e',
    start: 39,
    homeColumn: [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7]],
    base: [[11, 2], [11, 4], [13, 2], [13, 4]], // token centres in grid units
  },
  cpu: {
    name: 'Computer',
    color: '#4ade80',
    start: 13,
    homeColumn: [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7]],
    base: [[2, 11], [2, 13], [4, 11], [4, 13]],
  },
};

export const other = (p) => (p === 'you' ? 'cpu' : 'you');
const trackIndex = (player, progress) => (PLAYERS[player].start + progress) % 52;

/** Centre of a token in grid units (0–15) – [row, col] */
export const tokenCenter = (player, progress, i) => {
  const P = PLAYERS[player];
  if (progress < 0) return P.base[i];
  if (progress >= FINISH) {
    const off = player === 'you' ? [0.55, 0] : [-0.55, 0];
    return [7.5 + off[0] + (i - 1.5) * 0.08, 7.5 + (i - 1.5) * 0.42];
  }
  const [r, c] = progress <= 50 ? TRACK[trackIndex(player, progress)] : P.homeColumn[progress - 51];
  return [r + 0.5, c + 0.5];
};

export const canMove = (progress, dice) => (progress < 0 ? dice === 6 : progress + dice <= FINISH);
export const movable = (tokens, dice) => tokens.map((p, i) => (canMove(p, dice) ? i : -1)).filter((i) => i >= 0);
export const homeCount = (tokens) => tokens.filter((p) => p >= FINISH).length;

/** Apply a move; returns { tokens, captured, finished } */
export const applyMove = (tokens, player, index, dice) => {
  const mine = [...tokens[player]];
  const theirs = [...tokens[other(player)]];
  const from = mine[index];
  const to = from < 0 ? 0 : from + dice;
  mine[index] = to;

  let captured = 0;
  if (to <= 50) {
    const t = trackIndex(player, to);
    if (!SAFE.has(t)) {
      theirs.forEach((p, i) => {
        if (p >= 0 && p <= 50 && trackIndex(other(player), p) === t) {
          theirs[i] = -1;
          captured += 1;
        }
      });
    }
  }
  return { tokens: { [player]: mine, [other(player)]: theirs }, captured, finished: to === FINISH };
};

/** Simple computer strategy: capture > finish > leave base > escape danger > advance furthest */
export const chooseCpuMove = (tokens, dice) => {
  const options = movable(tokens.cpu, dice);
  const score = (i) => {
    const res = applyMove(tokens, 'cpu', i, dice);
    const to = res.tokens.cpu[i];
    let s = to; // prefer progress
    if (res.captured) s += 1000;
    if (res.finished) s += 800;
    if (tokens.cpu[i] < 0) s += 500;
    if (to > 50) s += 200; // safe in home column
    if (to <= 50 && SAFE.has(trackIndex('cpu', to))) s += 100;
    return s;
  };
  return options.reduce((best, i) => (score(i) > score(best) ? i : best), options[0]);
};

export const newGame = () => ({
  tokens: { you: [-1, -1, -1, -1], cpu: [-1, -1, -1, -1] },
  turn: 'you',
  dice: null,
  phase: 'roll', // roll | move | pass
  rollId: 0,
  log: 'Roll a 6 to bring a token out.',
  winner: null,
});

export const rollDice = () => 1 + Math.floor(Math.random() * 6);

export const reducer = (s, a) => {
  switch (a.type) {
    case 'roll': {
      if (s.phase !== 'roll' || s.winner) return s;
      const who = PLAYERS[s.turn].name;
      const options = movable(s.tokens[s.turn], a.value);
      if (options.length === 0) {
        return {
          ...s,
          dice: a.value,
          rollId: s.rollId + 1,
          phase: 'pass',
          log: `${who} rolled a ${a.value} · no move possible`,
        };
      }
      return { ...s, dice: a.value, rollId: s.rollId + 1, phase: 'move' };
    }
    case 'move': {
      if (s.phase !== 'move' || !canMove(s.tokens[s.turn][a.index], s.dice)) return s;
      const who = PLAYERS[s.turn].name;
      const { tokens, captured, finished } = applyMove(s.tokens, s.turn, a.index, s.dice);
      const won = homeCount(tokens[s.turn]) === 4;
      const extra = !won && (s.dice === 6 || captured > 0 || finished);
      let log = `${who} rolled a ${s.dice} · moved Token ${a.index + 1}`;
      if (captured) log = `${who} captured a token!`;
      else if (finished) log = `${who} brought Token ${a.index + 1} home!`;
      if (extra) log += ' · roll again';
      return {
        ...s,
        tokens,
        phase: 'roll',
        turn: extra || won ? s.turn : other(s.turn),
        winner: won ? s.turn : null,
        log,
      };
    }
    case 'pass':
      return s.phase === 'pass' ? { ...s, phase: 'roll', turn: other(s.turn) } : s;
    case 'reset':
      return newGame();
    default:
      return s;
  }
};
