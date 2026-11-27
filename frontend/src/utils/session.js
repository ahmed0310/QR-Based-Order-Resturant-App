/*
 * Admin session watch (Figma "App-wide – Admin Session Expired").
 * - Any authenticated API call answered with 401 → session expired.
 * - A shop admin call answered with 403 SHOP_BLOCKED → shop blocked.
 * - 30 minutes without activity → session expired.
 * Pages keep using plain fetch(); this wraps it once and broadcasts events.
 */
import { API_BASE } from './api';

export const IDLE_LIMIT_MS = 30 * 60 * 1000;
export const SESSION_EXPIRED = 'qr:session-expired';
export const SHOP_BLOCKED = 'qr:shop-blocked';
const ACTIVITY_KEY = 'lastActivity';

export const touchActivity = () => {
  try {
    localStorage.setItem(ACTIVITY_KEY, String(Date.now()));
  } catch {
    /* ignore */
  }
};

export const idleFor = () => Date.now() - Number(localStorage.getItem(ACTIVITY_KEY) || Date.now());

export const clearSession = () => ['token', 'role', 'userName', 'shopId'].forEach((k) => localStorage.removeItem(k));

const hasAuthHeader = (init) => {
  const h = init?.headers;
  if (!h) return false;
  if (typeof Headers !== 'undefined' && h instanceof Headers) return h.has('Authorization');
  return Object.keys(h).some((k) => k.toLowerCase() === 'authorization');
};

let installed = false;
export const installSessionWatch = () => {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  const original = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const res = await original(input, init);
    const url = typeof input === 'string' ? input : input?.url || '';
    if (url.startsWith(API_BASE) && hasAuthHeader(init) && localStorage.getItem('token')) {
      if (res.status === 401) {
        window.dispatchEvent(new CustomEvent(SESSION_EXPIRED));
      } else if (res.status === 403) {
        res
          .clone()
          .json()
          .then((data) => {
            if (data?.code === 'SHOP_BLOCKED') window.dispatchEvent(new CustomEvent(SHOP_BLOCKED, { detail: data.msg }));
          })
          .catch(() => {});
      }
    }
    return res;
  };
};
