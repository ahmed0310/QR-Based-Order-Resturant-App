/* Customer panel helpers (pure functions, no components). */
import { apiUrl } from '../utils/api';
import imgStarter from '../assets/customer/dish-starter.jpg';
import imgStarter2 from '../assets/customer/dish-starter2.jpg';
import imgMain from '../assets/customer/dish-main.jpg';
import imgGrill from '../assets/customer/dish-grill.jpg';
import imgDessert from '../assets/customer/dish-dessert.jpg';

export const money = (n) => {
  const v = Math.round(Number(n || 0) * 100) / 100;
  return `PKR ${v.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
};

export const shortOrderId = (order) => {
  const num = order?.orderNumber || '';
  const tail = num.split('-').pop();
  return `ORD-${tail || String(order?._id || '').slice(-4).toUpperCase()}`;
};

export const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || 'QR';

export const capitalize = (s = '') => s.charAt(0).toUpperCase() + s.slice(1);

/* Fallback photo when a product has no image of its own */
const FALLBACKS = [imgMain, imgGrill, imgStarter2, imgStarter, imgDessert];
export const dishImage = (product) => {
  if (product?.image) return product.image;
  const c = (product?.category || '').toLowerCase();
  if (/dessert|sweet|cake|ice/.test(c)) return imgDessert;
  if (/starter|appet|side|salad|soup/.test(c)) return imgStarter;
  if (/grill|bbq|kebab|tikka/.test(c)) return imgGrill;
  if (/main|karahi|curry|rice/.test(c)) return imgMain;
  const id = String(product?._id || product?.name || '');
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return FALLBACKS[h % FALLBACKS.length];
};

/* Order status → customer-facing meaning */
export const STATUS = {
  pending: { label: 'Received', step: 1, tone: 'received' },
  preparing: { label: 'Preparing', step: 2, tone: 'preparing' },
  ready: { label: 'Ready', step: 3, tone: 'ready' },
  served: { label: 'Served', step: 4, tone: 'served' },
  completed: { label: 'Served', step: 4, tone: 'served' }, // legacy status
  cancelled: { label: 'Cancelled', step: 0, tone: 'cancelled' },
};
export const statusOf = (s) => STATUS[s] || { label: capitalize(s), step: 0, tone: 'received' };

export const PREP_MINUTES = 20;
export const minutesLeft = (order) => {
  if (!order?.createdAt) return null;
  const left = Math.ceil((new Date(order.createdAt).getTime() + PREP_MINUTES * 60000 - Date.now()) / 60000);
  return Math.max(1, left);
};

export const orderTime = (d) =>
  new Date(d).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

/* Tiny JSON fetch wrapper with friendly errors */
export const api = async (path, { method = 'GET', body, token } = {}) => {
  let res;
  try {
    res = await fetch(apiUrl(path), {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { 'x-order-token': token } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the restaurant right now. Check your connection and try again.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.msg || 'Something went wrong. Please try again.');
    err.status = res.status;
    throw err;
  }
  return data;
};

/* localStorage that never throws (private mode, quota…) */
export const store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* ignore */
    }
  },
};
