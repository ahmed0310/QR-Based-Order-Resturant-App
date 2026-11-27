import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageSquare, Star, Store } from 'lucide-react';
import { apiUrl } from '../../utils/api';
import { Alert, Card, EmptyState, PageHeader, SearchInput, Spinner, StatCard } from '../../components/ui';
import { authHeaders } from '../../utils/format';

const MasterFeedback = () => {
  const [data, setData] = useState({ totalBranches: 0, totalReviews: 0, overallAvg: 0, branches: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(apiUrl('/api/master/feedback'), { headers: authHeaders() });
        const json = await res.json();
        if (!res.ok) throw new Error(json.msg || 'Failed to load feedback');
        setData(json);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const q = query.trim().toLowerCase();
  const branches = q
    ? data.branches.filter((b) => b.name.toLowerCase().includes(q) || b.address?.toLowerCase().includes(q))
    : data.branches;

  return (
    <div className="flex flex-col gap-6 animate-fadeIn">
      <PageHeader icon={Star} title="Feedback & Ratings" subtitle="Select a branch to view its customer feedback and ratings" />

      <Alert onClose={() => setError('')}>{error}</Alert>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatCard label="Total Branches" value={data.totalBranches} icon={Store} tone="brand" loading={loading} />
        <StatCard label="Total Reviews" value={data.totalReviews} icon={MessageSquare} tone="info" loading={loading} />
        <StatCard
          label="Overall Avg. Rating"
          value={data.totalReviews ? data.overallAvg.toFixed(1) : '—'}
          icon={Star}
          tone="warning"
          loading={loading}
        />
      </div>

      <Card className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
          <div>
            <h2 className="text-lg font-semibold">Select a Branch</h2>
            <p className="text-[13px] text-ink-2 mt-0.5">Choose one branch to open its reviews</p>
          </div>
          <SearchInput
            className="w-full sm:w-[280px]"
            placeholder="Search branches..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search branches"
          />
        </div>

        {loading ? (
          <Spinner label="Loading branches…" />
        ) : branches.length === 0 ? (
          <EmptyState
            icon={Store}
            title={data.branches.length ? 'No branches match your search' : 'No branches yet'}
            description={data.branches.length ? 'Try a different name or address.' : 'Create a shop to start collecting feedback.'}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {branches.map((b) => (
              <div key={b._id} className="border border-line rounded-xl p-4 flex flex-col">
                <div className="h-[120px] rounded-lg bg-brand-tint flex items-center justify-center mb-4">
                  <Store className="size-9 text-brand" strokeWidth={1.75} />
                </div>
                <p className="text-[15px] font-semibold truncate">{b.name}</p>
                <p className="text-[13px] text-ink-2 mt-1 truncate">{b.address || 'No address added'}</p>
                <div className="flex items-center gap-1.5 mt-3 mb-4">
                  <Star className="size-4 text-star fill-star" />
                  <span className="text-[15px] font-medium">{b.reviewCount ? b.avgRating.toFixed(1) : '—'}</span>
                  <span className="text-xs text-ink-2">
                    {b.reviewCount} review{b.reviewCount === 1 ? '' : 's'}
                  </span>
                </div>
                <Link
                  to={`/master/feedback/${b._id}`}
                  className="mt-auto h-11 rounded-[10px] bg-brand hover:bg-brand-hover text-white text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  View Feedback <ArrowRight className="size-4" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default MasterFeedback;
