/* Small helpers shared by the admin portals. */

export const cx = (...c) => c.filter(Boolean).join(' ');

export const authHeaders = (json = false) => ({
  ...(json ? { 'Content-Type': 'application/json' } : {}),
  Authorization: `Bearer ${localStorage.getItem('token')}`,
});

export const formatPKR = (n) => `PKR ${Number(n || 0).toLocaleString('en-US')}`;

export const formatDate = (d, opts = { month: 'short', day: '2-digit', year: 'numeric' }) =>
  new Date(d).toLocaleDateString('en-US', opts);

export const formatTime = (d) =>
  new Date(d).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

export const reviewerName = (r) =>
  r.customerName?.trim() || (r.customerPhone ? `Customer ••••${r.customerPhone.slice(-4)}` : 'Anonymous customer');
