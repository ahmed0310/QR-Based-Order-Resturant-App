import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Ban, CheckCircle2, Plus, Store, Trash2, Unlock } from 'lucide-react';
import { apiUrl } from '../../utils/api';
import { Alert, Badge, Button, Card, Dialog, EmptyState, Notice, PageHeader, SearchInput, Spinner, StatCard } from '../../components/ui';
import { useNotice } from '../../components/useNotice';
import { authHeaders } from '../../utils/format';

const ManageShopsPage = () => {
  const navigate = useNavigate();
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleted, setDeleted] = useState(false);

  const fetchShops = async () => {
    try {
      const response = await fetch(apiUrl('/api/master/shops'), { headers: authHeaders() });
      if (!response.ok) throw new Error('Failed to fetch shops');
      setShops(await response.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShops();
  }, []);

  const [toBlock, setToBlock] = useState(null);
  const [notice, notify, closeNotice] = useNotice();

  const setStatus = async (shop) => {
    setBusyId(shop._id);
    try {
      const response = await fetch(apiUrl(`/api/master/shop/${shop._id}/toggle-status`), {
        method: 'PATCH',
        headers: authHeaders(true),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.msg || 'Failed to update shop status');
      setShops((prev) => prev.map((s) => (s._id === shop._id ? { ...s, status: data.status } : s)));
      return data.status;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setBusyId(null);
    }
  };

  /* Blocking asks first (Figma M-03 Block Confirm), then offers Undo */
  const confirmBlock = async () => {
    const shop = toBlock;
    setToBlock(null);
    const status = await setStatus(shop);
    if (status === 'blocked') {
      notify({
        title: 'Shop blocked',
        description: `${shop.name} can’t take orders until you unblock it.`,
        action: {
          label: 'Undo',
          onClick: async () => {
            if ((await setStatus({ ...shop, status: 'blocked' })) === 'active') notify({ title: 'Block undone', description: `${shop.name} is active again.` });
          },
        },
      });
    }
  };

  const handleUnblock = async (shop) => {
    if ((await setStatus(shop)) === 'active') notify({ title: 'Shop unblocked', description: `${shop.name} can take orders again.` });
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const response = await fetch(apiUrl(`/api/master/shop/${toDelete._id}`), {
        method: 'DELETE',
        headers: authHeaders(true),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.msg || 'Failed to delete shop');
      setShops((prev) => prev.filter((s) => s._id !== toDelete._id));
      setToDelete(null);
      setDeleted(true);
    } catch (err) {
      setToDelete(null);
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const total = shops.length;
  const active = shops.filter((s) => s.status === 'active').length;
  const q = query.trim().toLowerCase();
  const visible = q
    ? shops.filter((s) => [s.name, s.ownerName, s.email, s.phone, s.address].some((v) => v?.toLowerCase().includes(q)))
    : shops;

  return (
    <div className="flex flex-col gap-6 animate-fadeIn">
      <PageHeader
        icon={Store}
        title="Manage Shops"
        subtitle="View and manage all shops in the system"
        actions={
          <Button icon={Plus} onClick={() => navigate('/master/create-shop')}>
            Create New Shop
          </Button>
        }
      />

      <Alert onClose={() => setError('')}>{error}</Alert>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatCard label="Total Shops" value={total} icon={Store} tone="brand" loading={loading} />
        <StatCard label="Active Shops" value={active} icon={CheckCircle2} tone="success" loading={loading} />
        <StatCard label="Blocked Shops" value={total - active} icon={Ban} tone="danger" loading={loading} />
      </div>

      <Card className="overflow-hidden">
        {shops.length > 0 && (
          <div className="p-4 border-b border-line flex justify-end">
            <SearchInput
              className="w-full sm:w-72"
              placeholder="Search shops…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search shops"
            />
          </div>
        )}
        {loading ? (
          <Spinner label="Loading shops…" />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={Store}
            title={shops.length ? 'No shops match your search' : 'No shops yet'}
            description={shops.length ? 'Try a different name, owner or email.' : 'Create your first shop to get started.'}
            action={!shops.length && <Button icon={Plus} onClick={() => navigate('/master/create-shop')}>Create New Shop</Button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left">
              <thead className="bg-subtle">
                <tr className="text-xs font-medium text-ink-2">
                  <th className="px-5 py-3.5 font-medium">Shop Name</th>
                  <th className="px-5 py-3.5 font-medium">Owner</th>
                  <th className="px-5 py-3.5 font-medium">Contact</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                  <th className="px-5 py-3.5 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((shop) => {
                  const isActive = shop.status === 'active';
                  return (
                    <tr key={shop._id} className="border-t border-line hover:bg-subtle/40">
                      <td className="px-5 py-3.5">
                        <p className="text-sm font-medium">{shop.name}</p>
                        <p className="text-xs text-ink-2 mt-0.5">{shop.address || '—'}</p>
                      </td>
                      <td className="px-5 py-3.5 text-sm">{shop.ownerName}</td>
                      <td className="px-5 py-3.5">
                        <p className="text-sm">{shop.phone}</p>
                        <p className="text-xs text-ink-2 mt-0.5">{shop.email}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={isActive ? 'success' : 'danger'}>{isActive ? 'Active' : 'Blocked'}</Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex gap-2">
                          <Button
                            size="xs"
                            variant={isActive ? 'soft-warning' : 'soft-success'}
                            icon={isActive ? Ban : Unlock}
                            loading={busyId === shop._id}
                            onClick={() => (isActive ? setToBlock(shop) : handleUnblock(shop))}
                          >
                            {isActive ? 'Block' : 'Unblock'}
                          </Button>
                          <Button size="xs" variant="soft-danger" icon={Trash2} onClick={() => setToDelete(shop)}>
                            Delete
                          </Button>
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

      <Dialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        icon={Trash2}
        tone="danger"
        title="Delete this shop?"
        description={`This action cannot be undone. ${toDelete?.name || 'The shop'}, its menu, tables and admin account will be permanently removed. Past sales records are kept.`}
        cancelLabel="Cancel"
        confirmLabel="Delete Shop"
        confirmVariant="danger"
        confirmIcon={Trash2}
        onConfirm={handleDelete}
        loading={deleting}
      />
      <Dialog
        open={Boolean(toBlock)}
        onClose={() => setToBlock(null)}
        icon={Ban}
        tone="danger"
        title={`Block ${toBlock?.name}?`}
        description="Customers won’t be able to order and its admin can’t log in until you unblock it. Nothing is deleted."
        cancelLabel="Cancel"
        confirmLabel="Block Shop"
        confirmVariant="danger"
        confirmIcon={Ban}
        onConfirm={confirmBlock}
      />
      <Notice notice={notice} onClose={closeNotice} />
      <Dialog
        open={deleted}
        onClose={() => setDeleted(false)}
        icon={CheckCircle2}
        tone="success"
        title="Shop deleted"
        description="The shop and its admin account have been removed from the system."
      />
    </div>
  );
};

export default ManageShopsPage;
