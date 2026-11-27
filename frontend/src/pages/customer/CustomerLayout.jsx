import { useCallback, useEffect, useMemo, useState } from 'react';
import { Outlet, useLocation, useParams } from 'react-router-dom';
import { QrCode } from 'lucide-react';
import { CustomerContext } from '../../customer/context';
import { api, store } from '../../customer/helpers';
import { CenterState, Loader, PrimaryButton } from '../../components/customer/ui';

/**
 * Root of the customer panel: /table/:qrCode/*
 * Loads the table session (shop, table, menu, trending) once and keeps the
 * cart + this device's orders in localStorage, scoped to the scanned table.
 */
const CustomerLayout = () => {
  const { qrCode } = useParams();
  const { pathname } = useLocation();
  const base = `/table/${qrCode}`;
  const cartKey = `qr:cart:${qrCode}`;
  const ordersKey = `qr:orders:${qrCode}`;

  const [session, setSession] = useState(null);
  const [error, setError] = useState(null);
  const [cart, setCart] = useState(() => store.get(cartKey, []));
  const [myOrders, setMyOrders] = useState(() => store.get(ordersKey, []));

  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let alive = true;
    api(`/api/customer/table/${encodeURIComponent(qrCode)}`)
      .then((data) => {
        if (!alive) return;
        setSession(data);
        setError(null);
      })
      .catch((err) => alive && setError(err));
    return () => {
      alive = false;
    };
  }, [qrCode, attempt]);
  const load = useCallback(() => {
    setError(null);
    setAttempt((n) => n + 1);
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
  }, []);
  const setQty = useCallback((key, quantity) => setCart((c) => c.map((l) => (l.key === key ? { ...l, quantity } : l))), []);
  const removeLine = useCallback((key) => setCart((c) => c.filter((l) => l.key !== key)), []);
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
    setQty,
    removeLine,
    clearCart,
    myOrders,
    rememberOrder,
    tokenFor,
    reload: load,
  };

  let content;
  if (error) {
    const missing = error.status === 404 || error.status === 403;
    content = (
      <main className="min-h-dvh px-6 flex flex-col">
        <CenterState
          icon={QrCode}
          title={missing ? 'Table not available' : "Can't load the menu"}
          actions={!missing && <PrimaryButton onClick={load}>Try Again</PrimaryButton>}
        >
          {missing ? `${error.message} Please scan the QR code on your table again or ask a member of staff.` : error.message}
        </CenterState>
      </main>
    );
  } else if (!session) {
    content = <Loader label="Setting your table…" />;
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

export default CustomerLayout;
