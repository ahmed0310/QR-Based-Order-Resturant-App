import { useCallback, useEffect, useMemo, useState } from 'react';
import { Outlet, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Clock, QrCode, ServerCrash, WifiOff } from 'lucide-react';
import { CustomerContext } from '../../customer/context';
import { api, store } from '../../customer/helpers';
import { CenterState, Hero, OutlineButton, PrimaryButton } from '../../components/customer/ui';

/* Figma "App-wide – Session Expired": table links expire 3 hours after scanning */
const SESSION_MS = 3 * 60 * 60 * 1000;

/**
 * Root of the customer panel: /table/:qrCode/*
 * Loads the table session (shop, table, menu, trending) and keeps the cart,
 * this device's orders and the last menu (for offline use) in localStorage,
 * scoped to the scanned table.
 */
const CustomerLayout = () => {
  const { qrCode } = useParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const base = `/table/${qrCode}`;
  const cartKey = `qr:cart:${qrCode}`;
  const ordersKey = `qr:orders:${qrCode}`;
  const menuKey = `qr:menu:${qrCode}`;
  const scanKey = `qr:scan:${qrCode}`;

  const [session, setSession] = useState(null);
  const [fromCache, setFromCache] = useState(false);
  const [error, setError] = useState(null);
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  const [cart, setCart] = useState(() => store.get(cartKey, []));
  const [myOrders, setMyOrders] = useState(() => store.get(ordersKey, []));

  /* A fresh scan (?scan=1 from the printed QR), or a first visit, starts a
     3-hour session. Reopening an old tab after that shows "session ended". */
  const freshScan = searchParams.get('scan') === '1';
  const [scannedAt] = useState(() => {
    const saved = store.get(scanKey, null);
    return freshScan || !saved ? Date.now() : saved;
  });
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    store.set(scanKey, scannedAt);
  }, [scanKey, scannedAt]);
  useEffect(() => {
    if (freshScan) navigate(pathname, { replace: true }); // drop ?scan=1 so a reload doesn't renew the session
  }, [freshScan, navigate, pathname]);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(t);
  }, []);
  const expired = now - scannedAt > SESSION_MS;

  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let alive = true;
    api(`/api/customer/table/${encodeURIComponent(qrCode)}`)
      .then((data) => {
        if (!alive) return;
        setSession(data);
        setFromCache(false);
        setError(null);
        store.set(menuKey, data);
      })
      .catch((err) => {
        if (!alive) return;
        // Offline with a saved menu → keep working from it (Figma C-03 Offline)
        const cached = !err.status ? store.get(menuKey, null) : null;
        if (cached) {
          setSession(cached);
          setFromCache(true);
        } else {
          setError(err);
        }
      });
    return () => {
      alive = false;
    };
  }, [qrCode, menuKey, attempt]);
  const load = useCallback(() => {
    setError(null);
    setAttempt((n) => n + 1);
  }, []);

  useEffect(() => {
    const up = () => {
      setOnline(true);
      setAttempt((n) => n + 1); // refresh the menu once we're back
    };
    const down = () => setOnline(false);
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    return () => {
      window.removeEventListener('online', up);
      window.removeEventListener('offline', down);
    };
  }, []);

  useEffect(() => {
    store.set(cartKey, cart);
  }, [cartKey, cart]);
  useEffect(() => {
    store.set(ordersKey, myOrders);
  }, [ordersKey, myOrders]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  useEffect(() => {
    if (session) document.title = `${session.shop.name} · ${session.table.name || `Table ${session.table.tableNumber}`}`;
    return () => {
      document.title = 'QR Menu';
    };
  }, [session]);

  const productsById = useMemo(() => new Map((session?.menu || []).map((p) => [p._id, p])), [session]);

  /* Cart lines joined with live menu data; items that left the menu are hidden */
  const cartLines = useMemo(
    () => cart.map((l) => ({ ...l, product: productsById.get(l.productId) })).filter((l) => l.product),
    [cart, productsById]
  );
  const taxRate = session?.taxRate ?? 0.05;
  const subtotal = Math.round(cartLines.reduce((s, l) => s + l.product.price * l.quantity, 0) * 100) / 100;
  const tax = Math.round(subtotal * taxRate * 100) / 100;

  const addToCart = useCallback((productId, quantity, notes = '') => {
    const clean = notes.trim();
    const key = `${productId}|${clean.toLowerCase()}`;
    setCart((c) => {
      const existing = c.find((l) => l.key === key);
      if (existing) return c.map((l) => (l.key === key ? { ...l, quantity: Math.min(50, l.quantity + quantity) } : l));
      return [...c, { key, productId, quantity, notes: clean }];
    });
    return key;
  }, []);
  /* Undo for "added to cart": take the same quantity back out */
  const undoAdd = useCallback(
    (key, quantity) =>
      setCart((c) => c.flatMap((l) => (l.key !== key ? [l] : l.quantity - quantity > 0 ? [{ ...l, quantity: l.quantity - quantity }] : []))),
    []
  );
  const setQty = useCallback((key, quantity) => setCart((c) => c.map((l) => (l.key === key ? { ...l, quantity } : l))), []);
  const removeLine = useCallback((key) => {
    let removed = null;
    setCart((c) => {
      const index = c.findIndex((l) => l.key === key);
      if (index >= 0) removed = { line: c[index], index };
      return c.filter((l) => l.key !== key);
    });
    return () => removed && setCart((c) => (c.some((l) => l.key === key) ? c : [...c.slice(0, removed.index), removed.line, ...c.slice(removed.index)]));
  }, []);
  const clearCart = useCallback(() => setCart([]), []);
  const rememberOrder = useCallback((id, token) => setMyOrders((o) => [{ id, token }, ...o.filter((x) => x.id !== id)]), []);
  const tokenFor = useCallback((id) => myOrders.find((o) => o.id === id)?.token, [myOrders]);

  const value = {
    qrCode,
    base,
    ...session,
    tableLabel: session ? session.table.name || `Table ${session.table.tableNumber}` : '',
    productsById,
    cartLines,
    cartCount: cartLines.reduce((s, l) => s + l.quantity, 0),
    subtotal,
    tax,
    total: Math.round((subtotal + tax) * 100) / 100,
    taxRate,
    addToCart,
    undoAdd,
    setQty,
    removeLine,
    clearCart,
    myOrders,
    rememberOrder,
    tokenFor,
    reload: load,
    offline: !online || fromCache,
  };

  const ordersRoute = pathname.startsWith(`${base}/orders`);
  const shell = (children) => <main className="min-h-dvh px-6 flex flex-col">{children}</main>;

  let content;
  if (expired && !ordersRoute) {
    content = shell(
      <CenterState
        icon={Clock}
        title="Your table session has ended"
        actions={
          <>
            <PrimaryButton to="/scan">Scan QR Code Again</PrimaryButton>
            <OutlineButton to={`${base}/orders`}>View My Orders</OutlineButton>
          </>
        }
      >
        For your security, table links expire 3 hours after scanning. Scan the QR code on your table again to keep ordering. Your past orders stay saved.
      </CenterState>
    );
  } else if (error) {
    const missing = error.status === 404 || error.status === 403;
    const network = !error.status;
    if (missing) {
      content = shell(
        <CenterState icon={QrCode} title="Table not available" actions={<OutlineButton to="/scan">Scan Another Code</OutlineButton>}>
          {`${error.message} Please scan the QR code on your table again or ask a member of staff.`}
        </CenterState>
      );
    } else if (network) {
      content = shell(
        <CenterState
          icon={WifiOff}
          title="You’re offline"
          actions={
            <>
              <PrimaryButton onClick={load}>Try Again</PrimaryButton>
              {cart.length > 0 && (
                <OutlineButton
                  onClick={() => {
                    navigate(`${base}/cart`);
                    load();
                  }}
                >
                  View Saved Cart
                </OutlineButton>
              )}
            </>
          }
        >
          We can’t reach the restaurant right now. Check your Wi-Fi or mobile data. Your cart is saved on this phone.
        </CenterState>
      );
    } else {
      content = shell(
        <ServerError status={error.status} qrCode={qrCode} onRetry={load} />
      );
    }
  } else if (!session) {
    content = <HomeSkeleton />;
  } else {
    content = <Outlet />;
  }

  return (
    <CustomerContext.Provider value={value}>
      <div className="min-h-dvh bg-[#0b0b0b] font-inter text-white antialiased">
        <div className="relative mx-auto max-w-[430px] min-h-dvh bg-c-bg flex flex-col">{content}</div>
      </div>
    </CustomerContext.Provider>
  );
};

/* Figma "App-wide – Server Error" */
const ServerError = ({ status, qrCode, onRetry }) => {
  const [waiter, setWaiter] = useState('idle'); // idle | busy | sent | failed
  const callWaiter = async () => {
    setWaiter('busy');
    try {
      await api(`/api/customer/table/${encodeURIComponent(qrCode)}/call-waiter`, { method: 'POST' });
      setWaiter('sent');
    } catch {
      setWaiter('failed');
    }
  };
  return (
    <CenterState
      icon={ServerCrash}
      tone="danger"
      title="Something went wrong on our side"
      actions={
        <>
          <PrimaryButton onClick={onRetry}>Try Again</PrimaryButton>
          <OutlineButton onClick={callWaiter} disabled={waiter === 'busy' || waiter === 'sent'}>
            {waiter === 'sent' ? 'Waiter notified' : waiter === 'busy' ? 'Calling…' : 'Call a Waiter'}
          </OutlineButton>
          {waiter === 'failed' && <p className="text-[13px] text-c-grey">Couldn’t reach the restaurant — please wave to a member of staff.</p>}
        </>
      }
    >
      <p>The menu didn’t load because our server didn’t respond. This isn’t your fault — try again in a moment, or call a waiter to order.</p>
      <p className="text-[12px] mt-3">Error code for staff: QM-{status || 503}</p>
    </CenterState>
  );
};

/* Figma C-03 "Home – Loading" */
const HomeSkeleton = () => (
  <div className="animate-fadeIn" role="status" aria-label="Loading the menu">
    <Hero shop={{ name: '' }} className="pt-14 pb-12" />
    <div className="px-6 flex flex-col gap-4">
      <p className="flex items-center gap-3 text-[15px] text-c-light">
        <span className="size-5 rounded-full border-2 border-c-line border-t-c-primary animate-spin" />
        Loading the menu…
      </p>
      {[0, 1].map((i) => (
        <div key={i} className="rounded-3xl bg-c-surface p-3 flex gap-4 animate-pulse">
          <span className="size-[72px] rounded-2xl bg-white/[0.06]" />
          <span className="flex-1 flex flex-col gap-2.5 pt-3">
            <span className="h-3 w-3/5 rounded bg-white/[0.06]" />
            <span className="h-3 w-full rounded bg-white/[0.06]" />
            <span className="h-3 w-1/4 rounded bg-white/[0.06]" />
          </span>
        </div>
      ))}
    </div>
  </div>
);

export default CustomerLayout;
