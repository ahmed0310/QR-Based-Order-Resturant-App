import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Banknote, BellRing, Check, ChevronDown, ClipboardList, Download, Filter, Pencil, Receipt, RefreshCw, TrendingUp } from 'lucide-react';
import { apiUrl } from '../../utils/api';
import { Alert, Badge, Button, Card, Dropdown, EmptyState, Spinner, StatCard, Toast } from '../../components/ui';
import { authHeaders, formatDate, formatPKR, formatTime } from '../../utils/format';

const ORDER_STATUS = {
  pending: { label: 'Pending', tone: 'warning' },
  preparing: { label: 'Preparing', tone: 'info' },
  ready: { label: 'Ready', tone: 'brand' },
  served: { label: 'Completed', tone: 'success' },
  completed: { label: 'Completed', tone: 'success' }, // legacy status in older data
  cancelled: { label: 'Cancelled', tone: 'danger' },
};

const ACTION_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'preparing', label: 'Preparing' },
  { value: 'ready', label: 'Ready' },
  { value: 'served', label: 'Served' },
  { value: 'cancelled', label: 'Cancelled' },
];

const FILTER_OPTIONS = [{ value: 'all', label: 'All orders' }, ...ACTION_OPTIONS.map((o) => ({ ...o, label: ORDER_STATUS[o.value].label }))];

const ShopDashboard = () => {
  const navigate = useNavigate();
  const userName = localStorage.getItem('userName') || 'Shop Admin';
  const [stats, setStats] = useState({ todayRevenue: 0, todayOrders: 0, weeklyRevenue: 0, totalOrders: 0, pendingOrders: 0 });
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [tables, setTables] = useState([]);
  const tableCount = tables.length;
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showFilter, setShowFilter] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    try {
      const headers = authHeaders();
      const [statsRes, ordersRes, menuRes, tablesRes] = await Promise.all([
        fetch(apiUrl('/api/order/dashboard-stats'), { headers }),
        fetch(apiUrl('/api/order/shop-orders'), { headers }),
        fetch(apiUrl('/api/shop/products'), { headers }),
        fetch(apiUrl('/api/shop/tables'), { headers }),
      ]);
      if (statsRes.ok) setStats(await statsRes.json());
      if (ordersRes.ok) setOrders(await ordersRes.json());
      if (menuRes.ok) setMenuItems(await menuRes.json());
      if (tablesRes.ok) setTables(await tablesRes.json());
      if (![statsRes, ordersRes, menuRes].every((r) => r.ok)) setError('Some dashboard data could not be loaded.');
    } catch {
      setError('Failed to load dashboard data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
    // Keep new QR orders and waiter calls flowing in without a manual refresh
    const id = setInterval(fetchDashboardData, 15000);
    return () => clearInterval(id);
  }, [fetchDashboardData]);

  const waiterCalls = tables
    .filter((t) => t.waiterCalledAt)
    .sort((a, b) => new Date(a.waiterCalledAt) - new Date(b.waiterCalledAt));

  const markAttended = async (table) => {
    try {
      const res = await fetch(apiUrl(`/api/shop/tables/${table._id}/waiter-done`), { method: 'PATCH', headers: authHeaders() });
      const data = await res.json();
      if (!res.ok) throw new Error(data.msg || 'Failed to update table');
      setTables((prev) => prev.map((t) => (t._id === table._id ? { ...t, waiterCalledAt: null } : t)));
      flash(`Table ${table.tableNumber} marked as attended`);
    } catch (err) {
      setError(err.message);
    }
  };

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      const response = await fetch(apiUrl(`/api/order/${orderId}/status`), {
        method: 'PATCH',
        headers: authHeaders(true),
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.msg || 'Failed to update order status');
      setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, status: newStatus } : o)));
      flash('Order status updated');
      fetchDashboardData();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const visibleOrders = useMemo(
    () => (statusFilter === 'all' ? orders : orders.filter((o) => o.status === statusFilter)),
    [orders, statusFilter]
  );

  const exportCsv = () => {
    const rows = [
      ['Order ID', 'Customer Phone', 'Table', 'Date', 'Time', 'Status', 'Total (PKR)'],
      ...visibleOrders.map((o) => [
        o.orderNumber,
        o.customerPhone,
        o.tableNo || '',
        formatDate(o.createdAt),
        formatTime(o.createdAt),
        ORDER_STATUS[o.status]?.label || o.status,
        o.totalAmount,
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const nonCancelled = orders.filter((o) => o.status !== 'cancelled');
  const avgOrder = nonCancelled.length ? Math.round(nonCancelled.reduce((s, o) => s + o.totalAmount, 0) / nonCancelled.length) : 0;

  return (
    <div className="flex flex-col gap-6 animate-fadeIn">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-9 font-bold">Dashboard</h1>
          <p className="text-sm text-ink-2 mt-1">Welcome back, {userName}!</p>
        </div>
        <Button
          icon={RefreshCw}
          loading={refreshing}
          onClick={() => {
            setRefreshing(true);
            fetchDashboardData();
          }}
        >
          Refresh
        </Button>
      </div>

      <Alert onClose={() => setError('')}>{error}</Alert>

      {waiterCalls.length > 0 && (
        <Card className="p-4 border-brand/40 bg-brand-tint/40" role="alert">
          <div className="flex flex-wrap items-center gap-3">
            <span className="size-10 rounded-[10px] bg-brand text-white flex items-center justify-center shrink-0">
              <BellRing className="size-5" />
            </span>
            <div className="flex-1 min-w-[180px]">
              <p className="text-[15px] font-semibold">Waiter requested</p>
              <p className="text-[13px] text-ink-2">Customers at these tables tapped “Call a Waiter”.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {waiterCalls.map((t) => (
                <div key={t._id} className="flex items-center gap-2 rounded-lg bg-surface border border-line pl-3 pr-1.5 py-1.5">
                  <span className="text-sm font-medium">{t.name || `Table ${t.tableNumber}`}</span>
                  <span className="text-xs text-ink-2">{formatTime(t.waiterCalledAt)}</span>
                  <Button size="xs" variant="soft-success" icon={Check} onClick={() => markAttended(t)}>
                    Attended
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <StatCard label="Revenue Today" value={formatPKR(stats.todayRevenue)} sub={formatDate(new Date())} icon={Banknote} tone="brand" loading={loading} />
        <StatCard label="Today's Orders" value={stats.todayOrders} sub={`${stats.pendingOrders} orders pending`} icon={ClipboardList} tone="success" loading={loading} />
        <StatCard label="Weekly Revenue" value={formatPKR(stats.weeklyRevenue)} sub="Last 7 days" icon={TrendingUp} tone="info" loading={loading} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-6 items-start">
        {/* Recent orders */}
        <Card className="overflow-hidden min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <h2 className="text-lg font-semibold">Recent Orders</h2>
            <div className="flex gap-2">
              {showFilter ? (
                <Dropdown value={statusFilter} options={FILTER_OPTIONS} onChange={setStatusFilter} align="right" />
              ) : (
                <Button variant="outline" size="sm" icon={Filter} onClick={() => setShowFilter(true)}>
                  Filter
                </Button>
              )}
              <Button variant="outline" size="sm" icon={Download} onClick={exportCsv} disabled={!visibleOrders.length}>
                Export
              </Button>
            </div>
          </div>
          {loading ? (
            <Spinner label="Loading orders…" />
          ) : visibleOrders.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title={orders.length ? 'No orders with this status' : 'No orders yet'}
              description={orders.length ? 'Choose another filter.' : 'Orders placed from your table QR codes will appear here.'}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead className="bg-subtle border-y border-line">
                  <tr className="text-[11px] font-semibold tracking-wider uppercase text-ink-2">
                    {['Order ID', 'Table / Items', 'Order Time', 'Status', 'Total', 'Action'].map((h) => (
                      <th key={h} className="px-5 py-3">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visibleOrders.slice(0, 20).map((o) => {
                    const st = ORDER_STATUS[o.status] || { label: o.status, tone: 'neutral' };
                    return (
                      <tr key={o._id} className="border-b border-line last:border-b-0">
                        <td className="px-5 py-4 text-[13px] whitespace-nowrap">{o.orderNumber}</td>
                        <td className="px-5 py-4">
                          <p className="text-sm font-medium">{o.tableNo ? `Table ${o.tableNo}` : 'Walk-in'}</p>
                          <p className="text-xs text-ink-2">
                            {o.items?.reduce((n, i) => n + i.quantity, 0) || 0} items{o.customerPhone ? ` · ${o.customerPhone}` : ''}
                          </p>
                          {(o.notes || o.items?.some((i) => i.notes)) && (
                            <p className="text-xs text-warn mt-0.5 max-w-[220px] truncate" title={[o.notes, ...o.items.filter((i) => i.notes).map((i) => `${i.name}: ${i.notes}`)].filter(Boolean).join(' • ')}>
                              Note: {[o.notes, ...o.items.filter((i) => i.notes).map((i) => `${i.name}: ${i.notes}`)].filter(Boolean).join(' • ')}
                            </p>
                          )}
                        </td>
                        <td className="px-5 py-4 text-sm whitespace-nowrap">{formatTime(o.createdAt)}</td>
                        <td className="px-5 py-4">
                          <Badge tone={st.tone}>{st.label}</Badge>
                        </td>
                        <td className="px-5 py-4 text-sm font-semibold whitespace-nowrap">{formatPKR(o.totalAmount)}</td>
                        <td className="px-5 py-4">
                          <div className="relative w-[120px]">
                            <select
                              value={o.status}
                              disabled={updatingId === o._id}
                              onChange={(e) => updateOrderStatus(o._id, e.target.value)}
                              aria-label={`Update status of order ${o.orderNumber}`}
                              className="w-full h-9 appearance-none bg-surface border border-line rounded-lg pl-3 pr-8 text-[13px] text-ink cursor-pointer outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 focus:ring-offset-0 disabled:opacity-50"
                            >
                              {ACTION_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                            <ChevronDown className="size-4 text-ink-2 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <div className="flex flex-col gap-6">
          {/* Quick menu */}
          <Card className="p-5">
            <h2 className="text-lg font-semibold mb-4">Quick Menu</h2>
            {menuItems.length === 0 && !loading ? (
              <p className="text-[13px] text-ink-2 mb-4">No menu items yet.</p>
            ) : (
              <ul className="flex flex-col gap-2 mb-4">
                {menuItems.slice(0, 4).map((item) => (
                  <li key={item._id} className="bg-subtle rounded-[10px] px-3 py-3 flex justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-semibold truncate">{item.name}</p>
                        <button
                          type="button"
                          onClick={() => navigate('/shop/menu', { state: { editId: item._id } })}
                          className="text-ink-3 hover:text-brand cursor-pointer"
                          aria-label={`Edit ${item.name}`}
                        >
                          <Pencil className="size-3.5" />
                        </button>
                      </div>
                      <p className="text-xs text-ink-2 capitalize">{item.category}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <Badge tone={item.isAvailable ? 'success' : 'danger'} className="text-[11px]">
                        {item.isAvailable ? 'Available' : 'Unavailable'}
                      </Badge>
                      <p className="text-sm font-semibold">{formatPKR(item.price)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <Link
              to="/shop/menu"
              className="h-10 rounded-[10px] bg-brand hover:bg-brand-hover text-white text-sm font-medium flex items-center justify-center transition-colors"
            >
              View All Menu
            </Link>
          </Card>

          {/* Quick stats */}
          <Card className="p-5">
            <h2 className="text-lg font-semibold mb-4">Quick Stats</h2>
            <dl className="flex flex-col gap-3 text-[13px]">
              <div className="flex justify-between">
                <dt className="text-ink-2">Total Orders</dt>
                <dd className="font-semibold">{stats.totalOrders}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-2">Avg. Order Value</dt>
                <dd className="font-semibold">{formatPKR(avgOrder)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-2">Active Tables</dt>
                <dd className="font-semibold">{tableCount}</dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>

      <Toast message={toast} />
    </div>
  );
};

export default ShopDashboard;
