import { useEffect, useMemo, useState } from 'react';
import { BarChart3, Receipt } from 'lucide-react';
import { apiUrl } from '../../utils/api';
import { RotateCcw } from 'lucide-react';
import { Alert, Badge, Button, Card, Dropdown, EmptyState, PageHeader, SearchInput, SkeletonRows } from '../../components/ui';
import { authHeaders, formatDate, formatPKR, formatTime } from '../../utils/format';

const PAGE = 10;

const startOfDay = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

const buildRanges = () => {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const short = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return [
    { value: 'month', label: `${short(monthStart)} – ${short(now)}, ${now.getFullYear()}`, from: monthStart },
    { value: 'today', label: 'Today', from: startOfDay(now) },
    { value: '7d', label: 'Last 7 days', from: startOfDay(new Date(now - 6 * 864e5)) },
    { value: '30d', label: 'Last 30 days', from: startOfDay(new Date(now - 29 * 864e5)) },
    { value: 'all', label: 'All time', from: null },
  ];
};

const MasterSales = () => {
  const ranges = useMemo(buildRanges, []);
  const [shops, setShops] = useState([]);
  const [sales, setSales] = useState([]);
  const [branch, setBranch] = useState('all');
  const [range, setRange] = useState('month');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(apiUrl('/api/master/shops'), { headers: authHeaders() })
      .then((r) => (r.ok ? r.json() : []))
      .then(setShops)
      .catch(() => {});
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      setPage(1);
      try {
        const params = new URLSearchParams();
        if (branch !== 'all') params.set('shopId', branch);
        const from = ranges.find((r) => r.value === range)?.from;
        if (from) params.set('from', from.toISOString());
        const res = await fetch(apiUrl(`/api/master/sales?${params}`), { headers: authHeaders() });
        const json = await res.json();
        if (!res.ok) throw new Error(json.msg || 'Failed to load sales');
        setSales(json);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [branch, range, ranges]);

  const q = query.trim().toLowerCase().replace(/^#/, '');
  const filtered = q ? sales.filter((s) => s.orderNumber?.toLowerCase().includes(q)) : sales;
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE));
  const rows = filtered.slice((page - 1) * PAGE, page * PAGE);
  const total = filtered.reduce((sum, s) => sum + s.totalAmount, 0);

  const isFiltered = branch !== 'all' || range !== 'all' || Boolean(q);
  const resetFilters = () => {
    setBranch('all');
    setRange('all');
    setQuery('');
    setPage(1);
  };
  const branchName = branch === 'all' ? 'any branch' : shops.find((s) => s._id === branch)?.name || 'this branch';
  const currentRange = ranges.find((r) => r.value === range);
  const rangeText = range === 'all' ? '' : range === 'today' ? 'today' : `for ${currentRange?.label.toLowerCase().startsWith('last') ? 'the ' + currentRange.label.toLowerCase() : currentRange?.label}`;

  const branchOptions = [{ value: 'all', label: 'All branches' }, ...shops.map((s) => ({ value: s._id, label: s.name }))];

  return (
    <div className="flex flex-col gap-6 animate-fadeIn">
      <PageHeader icon={BarChart3} title="Branch Sales" subtitle="View sales records for each branch" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-3">
          <Dropdown value={branch} options={branchOptions} onChange={setBranch} />
          <Dropdown value={range} options={ranges} onChange={setRange} />
        </div>
        <SearchInput
          className="w-full sm:w-[280px]"
          placeholder="Search order ID..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
          aria-label="Search order ID"
        />
      </div>

      <Alert onClose={() => setError('')}>{error}</Alert>

      <Card className="overflow-hidden">
        {loading ? (
          <SkeletonRows label="Loading sales records…" rows={6} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title={q ? 'No orders match this ID' : range === 'all' ? 'No sales yet' : 'No sales in this date range'}
            description={
              q
                ? `No order ID contains “${query.trim()}” for the selected filters.`
                : `No orders match ${branchName} ${rangeText}. Try a wider date range or another branch.`
            }
            action={
              isFiltered && (
                <Button icon={RotateCcw} onClick={resetFilters}>
                  Reset Filters
                </Button>
              )
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left">
                <thead className="bg-subtle">
                  <tr className="text-xs text-ink-2">
                    {['Order ID', 'Branch', 'Date & Time', 'Items', 'Payment', 'Amount'].map((h) => (
                      <th key={h} className="px-5 py-3.5 font-medium">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((s) => (
                    <tr key={s._id} className="border-t border-line text-sm hover:bg-subtle/40">
                      <td className="px-5 py-4 font-medium whitespace-nowrap">#{s.orderNumber}</td>
                      <td className="px-5 py-4">{s.shopName}</td>
                      <td className="px-5 py-4 text-[13px] text-ink-2 whitespace-nowrap">
                        {formatDate(s.createdAt, { month: 'short', day: 'numeric', year: 'numeric' })} • {formatTime(s.createdAt)}
                      </td>
                      <td className="px-5 py-4">{s.itemCount}</td>
                      <td className="px-5 py-4">
                        <Badge tone={s.paymentMethod === 'card' ? 'info' : 'success'} dot={false}>
                          {s.paymentMethod === 'card' ? 'Card' : 'Cash'}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 font-medium whitespace-nowrap">{formatPKR(s.totalAmount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-t border-line text-[13px] text-ink-2">
              <span>
                Showing {(page - 1) * PAGE + 1}–{Math.min(page * PAGE, filtered.length)} of {filtered.length} records
                <span className="mx-2">·</span>
                Total <span className="font-semibold text-ink">{formatPKR(total)}</span>
              </span>
              {pageCount > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page === 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="h-8 px-3 rounded-lg border border-line bg-surface disabled:opacity-50 cursor-pointer disabled:cursor-default"
                  >
                    Previous
                  </button>
                  <span>
                    {page} / {pageCount}
                  </span>
                  <button
                    type="button"
                    disabled={page === pageCount}
                    onClick={() => setPage((p) => p + 1)}
                    className="h-8 px-3 rounded-lg border border-line bg-surface disabled:opacity-50 cursor-pointer disabled:cursor-default"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </Card>
    </div>
  );
};

export default MasterSales;
