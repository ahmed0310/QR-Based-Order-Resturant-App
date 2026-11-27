import { useCallback, useEffect, useMemo, useReducer, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, LogOut, Star, Trophy } from 'lucide-react';
import { useCustomer } from '../../customer/context';
import { useTrackedOrders } from '../../customer/useTrackedOrders';
import { minutesLeft, shortOrderId, statusOf, store } from '../../customer/helpers';
import { FINISH, PLAYERS, SAFE, TRACK, chooseCpuMove, homeCount, movable, newGame, reducer, rollDice, tokenCenter } from '../../customer/ludo';
import { ConfirmDialog, PrimaryButton, StatusBadge } from '../../components/customer/ui';
import { cx } from '../../utils/format';

/* Figma: Customer Panel › Ludo */
const COLORS = { red: '#ef4444', green: '#4ade80', blue: '#60a5fa', orange: '#f7931e' };
const pct = (n) => `${(n / 15) * 100}%`;

/* Static cell styling for the cross-shaped track */
const HOME_COLS = [
  ...[1, 2, 3, 4, 5].map((c) => [7, c, 'red']),
  ...[1, 2, 3, 4, 5].map((r) => [r, 7, 'green']),
  ...[9, 10, 11, 12, 13].map((c) => [7, c, 'blue']),
  ...[9, 10, 11, 12, 13].map((r) => [r, 7, 'orange']),
  [6, 1, 'red'],
  [1, 8, 'green'],
  [8, 13, 'blue'],
  [13, 6, 'orange'],
];
const cellColor = new Map(HOME_COLS.map(([r, c, col]) => [`${r},${c}`, col]));
const starCells = new Set([...SAFE].filter((i) => ![0, 13, 26, 39].includes(i)).map((i) => TRACK[i].join(',')));

const CORNERS = [
  { color: 'red', row: 0, col: 0 },
  { color: 'green', row: 0, col: 9 },
  { color: 'orange', row: 9, col: 0 },
  { color: 'blue', row: 9, col: 9 },
];

const Board = ({ game, onToken }) => {
  const cells = useMemo(() => {
    const out = [];
    for (let r = 0; r < 15; r += 1) {
      for (let c = 0; c < 15; c += 1) {
        const inCorner = (r < 6 || r > 8) && (c < 6 || c > 8);
        const inCenter = r >= 6 && r <= 8 && c >= 6 && c <= 8;
        if (!inCorner && !inCenter) out.push([r, c]);
      }
    }
    return out;
  }, []);

  const options = game.turn === 'you' && game.phase === 'move' ? movable(game.tokens.you, game.dice) : [];

  /* Spread tokens that share a cell */
  const pieces = [];
  const seen = new Map();
  ['cpu', 'you'].forEach((player) =>
    game.tokens[player].forEach((p, i) => {
      const [r, c] = tokenCenter(player, p, i);
      const key = p < 0 || p >= FINISH ? `${player}${i}` : `${r},${c}`;
      const n = seen.get(key) || 0;
      seen.set(key, n + 1);
      pieces.push({ player, i, p, r: r - n * 0.18, c: c + n * 0.18 });
    })
  );

  return (
    <div className="relative w-full max-w-[330px] mx-auto aspect-square rounded-[18px] overflow-hidden bg-[#1b1b1b] select-none" role="img" aria-label="Ludo board">
      {cells.map(([r, c]) => {
        const col = cellColor.get(`${r},${c}`);
        return (
          <div
            key={`${r},${c}`}
            className="absolute border border-[#2e2e2e] flex items-center justify-center"
            style={{ top: pct(r), left: pct(c), width: pct(1), height: pct(1), background: col ? COLORS[col] : '#202020', opacity: col ? 0.85 : 1 }}
          >
            {starCells.has(`${r},${c}`) && <Star className="w-1/2 h-1/2 text-[#5a5a5a]" />}
          </div>
        );
      })}

      {CORNERS.map(({ color, row, col }) => (
        <div
          key={color}
          className="absolute flex items-center justify-center"
          style={{ top: pct(row), left: pct(col), width: pct(6), height: pct(6), background: `color-mix(in srgb, ${COLORS[color]} 26%, #141414)` }}
        >
          <div className="w-2/3 h-2/3 rounded-[14px] bg-[#1b1b1b] grid grid-cols-2 grid-rows-2 place-items-center">
            {[0, 1, 2, 3].map((k) => (
              <span key={k} className="w-[62%] aspect-square rounded-full" style={{ background: COLORS[color], opacity: color === 'red' || color === 'blue' ? 1 : 0.22 }} />
            ))}
          </div>
        </div>
      ))}

      <div
        className="absolute"
        style={{
          top: pct(6),
          left: pct(6),
          width: pct(3),
          height: pct(3),
          background: `conic-gradient(from -45deg, ${COLORS.green} 0 90deg, ${COLORS.blue} 90deg 180deg, ${COLORS.orange} 180deg 270deg, ${COLORS.red} 270deg 360deg)`,
        }}
      />

      {pieces.map(({ player, i, p, r, c }) => {
        const active = player === 'you' && options.includes(i);
        return (
          <button
            key={`${player}${i}`}
            type="button"
            disabled={!active}
            onClick={() => onToken(i)}
            aria-label={`${PLAYERS[player].name} token ${i + 1}${p < 0 ? ' (in base)' : p >= FINISH ? ' (home)' : ''}`}
            className={cx(
              'absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white transition-all duration-300 ease-out',
              active ? 'cursor-pointer z-20 ring-4 ring-white/40 animate-pulse' : 'z-10 cursor-default'
            )}
            style={{ top: pct(r), left: pct(c), width: '5.6%', height: '5.6%', background: PLAYERS[player].color, boxShadow: '0 2px 4px rgba(0,0,0,0.5)' }}
          />
        );
      })}
    </div>
  );
};

const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const Dice = ({ value, rolling }) => (
  <div className={cx('size-[52px] rounded-xl bg-white grid grid-cols-3 grid-rows-3 p-2 shrink-0', rolling && 'animate-dice')} aria-label={value ? `Dice shows ${value}` : 'Dice'}>
    {Array.from({ length: 9 }, (_, k) => (
      <span key={k} className="flex items-center justify-center">
        {value && PIPS[value].includes(k) && <span className="size-[7px] rounded-full bg-c-bg" />}
      </span>
    ))}
  </div>
);

const PlayerCard = ({ player, active, sub }) => (
  <div className={cx('flex-1 min-w-0 h-[60px] bg-c-surface rounded-[18px] border px-3 flex items-center gap-2.5 transition', active ? 'border-c-primary' : 'border-c-line')}>
    <span className="size-9 rounded-full border-2 border-white shrink-0" style={{ background: PLAYERS[player].color }} />
    <span className="min-w-0">
      <span className="block text-[14px] leading-[18px] font-semibold">{PLAYERS[player].name}</span>
      <span className={cx('block text-[12px] leading-[15px] truncate', active ? 'text-c-primary' : 'text-c-grey')}>{sub}</span>
    </span>
  </div>
);

const STRIP_PROGRESS = { pending: 0.15, preparing: 0.5, ready: 0.85, served: 1, cancelled: 0 };

const OrderStrip = ({ order, to }) => {
  const st = order.status;
  const right =
    st === 'pending' || st === 'preparing' ? `~${minutesLeft(order)} min left` : st === 'ready' ? 'On its way!' : st === 'served' ? 'Leave feedback' : statusOf(st).label;
  return (
    <Link
      to={to}
      className="fixed z-30 left-1/2 -translate-x-1/2 w-[calc(100%-48px)] max-w-[342px] bg-c-surface border border-c-line rounded-[20px] px-4 py-[13px] flex flex-col gap-2.5 c-card-shadow"
      style={{ bottom: 'calc(24px + env(safe-area-inset-bottom, 0px))' }}
    >
      <span className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 min-w-0">
          <span className="text-[14px] leading-[18px] font-semibold whitespace-nowrap">Order {shortOrderId(order)}</span>
          <StatusBadge status={st} />
        </span>
        <span className="text-[12px] leading-[15px] text-c-grey whitespace-nowrap">{right}</span>
      </span>
      <span className="h-1.5 rounded-[3px] bg-c-line overflow-hidden">
        <span className="block h-full rounded-[3px] c-gradient transition-all duration-700" style={{ width: `${(STRIP_PROGRESS[st] ?? 0) * 100}%` }} />
      </span>
    </Link>
  );
};

const Ludo = () => {
  const { base, qrCode, myOrders } = useCustomer();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const saveKey = `qr:ludo:${qrCode}`;
  const [game, dispatch] = useReducer(reducer, null, () => {
    const saved = store.get(saveKey, null);
    return saved?.tokens ? { ...saved, phase: saved.phase === 'move' || saved.phase === 'roll' ? saved.phase : 'roll' } : newGame();
  });

  /* Which order to show in the strip: ?order=… or the newest one */
  const wanted = params.get('order');
  const refs = useMemo(() => {
    const ref = myOrders.find((o) => o.id === wanted) || myOrders[0];
    return ref ? [ref] : [];
  }, [myOrders, wanted]);
  const { orders } = useTrackedOrders(refs);
  const order = orders[0];
  const exitTo = order ? `${base}/orders/${order._id}` : `${base}/orders`;

  /* Figma C-09 "Leave Game Confirm": leaving mid-game discards it */
  const [confirmLeave, setConfirmLeave] = useState(false);
  const keepPlaying = useCallback(() => setConfirmLeave(false), []);
  const requestLeave = () => (game.winner ? navigate(exitTo) : setConfirmLeave(true));
  const leaveGame = () => {
    store.set(saveKey, newGame());
    navigate(exitTo);
  };

  useEffect(() => {
    store.set(saveKey, game);
  }, [saveKey, game]);

  /* Computer turn + auto-pass when no move is possible */
  useEffect(() => {
    if (game.winner) return undefined;
    let t;
    if (game.phase === 'pass') t = setTimeout(() => dispatch({ type: 'pass' }), 1100);
    else if (game.turn === 'cpu' && game.phase === 'roll') t = setTimeout(() => dispatch({ type: 'roll', value: rollDice() }), 800);
    else if (game.turn === 'cpu' && game.phase === 'move')
      t = setTimeout(() => dispatch({ type: 'move', index: chooseCpuMove(game.tokens, game.dice) }), 700);
    return () => clearTimeout(t);
  }, [game]);

  const yourTurn = game.turn === 'you' && !game.winner;
  let title;
  let hint;
  if (game.winner) {
    title = game.winner === 'you' ? 'You won! Well played.' : 'Computer wins this round';
    hint = 'Start a new game while you wait';
  } else if (game.turn === 'cpu') {
    title = game.dice && game.phase !== 'roll' ? `Computer rolled a ${game.dice}` : 'Computer is playing…';
    hint = 'Wait for your turn';
  } else if (game.phase === 'move') {
    title = `You rolled a ${game.dice}`;
    hint = 'Tap a token to move it';
  } else if (game.phase === 'pass') {
    title = `You rolled a ${game.dice}`;
    hint = 'No move possible · passing turn';
  } else {
    title = 'Your turn';
    hint = game.tokens.you.every((p) => p < 0) ? 'Roll a 6 to bring a token out' : 'Tap Roll to throw the dice';
  }

  return (
    <main className={cx('min-h-dvh px-6 pt-10 flex flex-col gap-3.5 animate-fadeIn', order ? 'pb-36' : 'pb-10')}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={requestLeave}
            aria-label="Back"
            className="size-9 rounded-full bg-c-surface border border-c-line flex items-center justify-center cursor-pointer hover:border-c-line-2"
          >
            <ArrowLeft className="size-[18px]" />
          </button>
          <div>
            <h1 className="font-display font-bold text-[22px] leading-7">Ludo</h1>
            <p className="text-[12px] leading-[15px] text-c-grey">Playing while you wait</p>
          </div>
        </div>
        <button
          type="button"
          onClick={requestLeave}
          className="h-[34px] w-[72px] rounded-[17px] border border-c-line-2 text-c-light text-[14px] font-medium cursor-pointer hover:border-c-grey"
        >
          Leave
        </button>
      </div>

      <div className="flex gap-3">
        <PlayerCard player="you" active={yourTurn} sub={yourTurn ? 'Your turn' : `${homeCount(game.tokens.you)} / 4 home`} />
        <PlayerCard player="cpu" active={game.turn === 'cpu' && !game.winner} sub={`${homeCount(game.tokens.cpu)} / 4 home`} />
      </div>

      <Board game={game} onToken={(index) => dispatch({ type: 'move', index })} />

      <div className="bg-c-surface border border-c-line rounded-[22px] p-[15px] flex items-center gap-3.5">
        {game.winner ? (
          <span className="size-[52px] rounded-xl bg-[rgba(247,147,30,0.14)] text-c-primary flex items-center justify-center shrink-0">
            <Trophy className="size-6" />
          </span>
        ) : (
          <Dice key={game.rollId} value={game.dice} rolling={game.rollId > 0} />
        )}
        <div className="flex-1 min-w-0" aria-live="polite">
          <p className="text-[14px] leading-[18px] font-semibold">{title}</p>
          <p className="text-[12px] leading-[15px] text-c-grey">{hint}</p>
        </div>
        {game.winner ? (
          <PrimaryButton className="w-[110px]! h-11!" onClick={() => dispatch({ type: 'reset' })}>
            New Game
          </PrimaryButton>
        ) : (
          <PrimaryButton
            className="w-[92px]! h-11!"
            disabled={!yourTurn || game.phase !== 'roll'}
            onClick={() => dispatch({ type: 'roll', value: rollDice() })}
          >
            Roll
          </PrimaryButton>
        )}
      </div>
      <p className="text-center text-[12px] leading-[15px] text-c-grey">{game.log}</p>

      {order && <OrderStrip order={order} to={exitTo} />}

      <ConfirmDialog
        open={confirmLeave}
        icon={LogOut}
        danger
        title="Leave the game?"
        cancelLabel="Keep Playing"
        confirmLabel="Leave Game"
        onCancel={keepPlaying}
        onConfirm={leaveGame}
      >
        Your game progress will be lost. Your order keeps cooking either way.
      </ConfirmDialog>
    </main>
  );
};

export default Ludo;
