import { useCallback, useEffect, useState } from 'react';
import { api } from './helpers';

const POLL_MS = 8000;
const isFinal = (o) => o.status === 'served' || o.status === 'cancelled';

/**
 * Live status of this device's orders. Polls while any of them is still
 * in progress and the tab is visible.
 * @param {{id: string, token: string}[]} refs  – pass a memoised/stable array
 */
export const useTrackedOrders = (refs) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(refs.length > 0);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    const list = refs;
    if (list.length === 0) {
      setOrders([]);
      setLoading(false);
      return [];
    }
    const results = await Promise.allSettled(list.map((r) => api(`/api/customer/orders/${r.id}`, { token: r.token })));
    const ok = results.filter((r) => r.status === 'fulfilled').map((r) => r.value);
    const failed = results.find((r) => r.status === 'rejected' && r.reason?.status !== 404);
    setError(failed && ok.length === 0 ? failed.reason.message : '');
    ok.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    setOrders(ok);
    setLoading(false);
    return ok;
  }, [refs]);

  useEffect(() => {
    let timer;
    let cancelled = false;
    const tick = async () => {
      const list = await refresh().catch(() => []);
      if (cancelled) return;
      if (list.some((o) => !isFinal(o))) timer = setTimeout(tick, document.hidden ? POLL_MS * 3 : POLL_MS);
    };
    tick();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [refresh]);

  return { orders, loading, error, refresh };
};
