import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Ban, Calendar, CheckCircle2, PlusCircle, Store, UserPlus, Users } from 'lucide-react';
import { apiUrl } from '../../utils/api';
import { Alert, Badge, Card, EmptyState, IconTile, Spinner, StatCard } from '../../components/ui';
import { authHeaders, formatDate } from '../../utils/format';

const quickActions = [
  { to: '/master/create-shop', title: 'Create New Shop', description: 'Add a new restaurant or shop', icon: PlusCircle, tone: 'brand' },
  { to: '/master/create-admin', title: 'Create Admin', description: 'Add new master admin', icon: UserPlus, tone: 'info' },
  { to: '/master/shops', title: 'Manage Shops', description: 'View and edit all shops', icon: Store, tone: 'success' },
];

const MasterDashboard = () => {
  const [stats, setStats] = useState({ totalShops: 0, activeShops: 0, blockedShops: 0, totalAdmins: 0 });
  const [recentShops, setRecentShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, shopsRes] = await Promise.all([
          fetch(apiUrl('/api/master/dashboard-stats'), { headers: authHeaders() }),
          fetch(apiUrl('/api/master/shops'), { headers: authHeaders() }),
        ]);
        if (statsRes.ok) setStats(await statsRes.json());
        if (shopsRes.ok) setRecentShops((await shopsRes.json()).slice(0, 5));
        if (!statsRes.ok || !shopsRes.ok) setError('Some dashboard data could not be loaded.');
      } catch {
        setError('Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <div className="flex flex-col gap-6 animate-fadeIn">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-9 font-bold">Dashboard</h1>
          <p className="text-sm text-ink-2 mt-1.5">Welcome back! Here’s your system overview</p>
        </div>
        <div className="flex items-center gap-2 bg-surface border border-line rounded-[10px] px-3 py-2 text-[13px] text-ink-2">
          <Calendar className="size-4" />
          {today}
        </div>
      </div>

      <Alert onClose={() => setError('')}>{error}</Alert>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard label="Total Shops" value={stats.totalShops} icon={Store} tone="brand" loading={loading} />
        <StatCard label="Active Shops" value={stats.activeShops} icon={CheckCircle2} tone="success" loading={loading} />
        <StatCard label="Blocked Shops" value={stats.blockedShops} icon={Ban} tone="danger" loading={loading} />
        <StatCard label="Shop Admins" value={stats.totalAdmins} icon={Users} tone="info" loading={loading} />
      </div>

      <Card className="p-6 flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {quickActions.map((a) => (
            <Link
              key={a.to}
              to={a.to}
              className="group bg-surface border border-line rounded-xl p-[18px] flex flex-col gap-3.5 hover:border-brand/50 hover:shadow-card transition"
            >
              <div className="flex items-center justify-between">
                <IconTile icon={a.icon} tone={a.tone} size="sm" />
                <ArrowRight className="size-[18px] text-ink-2 group-hover:text-brand group-hover:translate-x-0.5 transition" />
              </div>
              <div>
                <p className="text-[15px] font-semibold">{a.title}</p>
                <p className="text-[13px] text-ink-2 mt-1">{a.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </Card>

      <Card className="px-6 pt-6 pb-2.5">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold">Recent Shops</h2>
          <Link to="/master/shops" className="flex items-center gap-1.5 text-sm font-medium text-brand hover:underline">
            View All <ArrowRight className="size-4" />
          </Link>
        </div>
        {loading ? (
          <Spinner />
        ) : recentShops.length === 0 ? (
          <EmptyState icon={Store} title="No shops yet" description="Create your first shop to get started." />
        ) : (
          <ul>
            {recentShops.map((shop, i) => (
              <li
                key={shop._id}
                className={`flex items-center gap-3.5 py-3.5 ${i < recentShops.length - 1 ? 'border-b border-line' : ''}`}
              >
                <IconTile icon={Store} tone="brand" size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-[15px] font-semibold truncate">{shop.name}</p>
                  <p className="text-[13px] text-ink-2 truncate">
                    {shop.ownerName} • {shop.email}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <Badge tone={shop.status === 'active' ? 'success' : 'danger'}>
                    {shop.status === 'active' ? 'Active' : 'Blocked'}
                  </Badge>
                  <p className="text-xs text-ink-3">{formatDate(shop.createdAt, { month: 'numeric', day: 'numeric', year: 'numeric' })}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
};

export default MasterDashboard;
