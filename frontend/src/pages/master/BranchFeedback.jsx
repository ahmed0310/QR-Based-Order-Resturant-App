import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, MessageSquare, Store } from 'lucide-react';
import { apiUrl } from '../../utils/api';
import { Alert, Card, Dropdown, EmptyState, IconTile, SearchInput, Spinner, Stars } from '../../components/ui';
import RatingDistribution from '../../components/RatingDistribution';
import { authHeaders, formatDate, reviewerName } from '../../utils/format';

const RATING_OPTIONS = [
  { value: 'all', label: 'All ratings' },
  { value: '5', label: '5 stars' },
  { value: '4', label: '4 stars' },
  { value: '3', label: '3 stars' },
  { value: '2', label: '2 stars' },
  { value: '1', label: '1 star' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'highest', label: 'Highest rated' },
  { value: 'lowest', label: 'Lowest rated' },
];

const PAGE = 10;

const BranchFeedback = () => {
  const { shopId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [rating, setRating] = useState('all');
  const [sort, setSort] = useState('newest');
  const [shown, setShown] = useState(PAGE);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError('');
      setShown(PAGE);
      try {
        const [res, listRes] = await Promise.all([
          fetch(apiUrl(`/api/master/feedback/${shopId}`), { headers: authHeaders() }),
          fetch(apiUrl('/api/master/shops'), { headers: authHeaders() }),
        ]);
        const json = await res.json();
        if (!res.ok) throw new Error(json.msg || 'Failed to load branch feedback');
        if (cancelled) return;
        setData(json);
        if (listRes.ok) setBranches(await listRes.json());
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [shopId]);

  const reviews = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();
    const list = data.reviews.filter(
      (r) =>
        (rating === 'all' || r.rating === Number(rating)) &&
        (!q || r.comment?.toLowerCase().includes(q) || reviewerName(r).toLowerCase().includes(q))
    );
    const sorters = {
      newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
      oldest: (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
      highest: (a, b) => b.rating - a.rating,
      lowest: (a, b) => a.rating - b.rating,
    };
    return [...list].sort(sorters[sort]);
  }, [data, query, rating, sort]);

  const branchOptions = [
    { value: '', label: 'Switch branch' },
    ...branches.filter((b) => b._id !== shopId).map((b) => ({ value: b._id, label: b.name })),
  ];

  return (
    <div className="flex flex-col gap-6 animate-fadeIn">
      <Link to="/master/feedback" className="inline-flex items-center gap-2 text-[13px] text-ink-2 hover:text-ink w-fit">
        <ArrowLeft className="size-4" /> Back to all branches
      </Link>

      {loading ? (
        <Spinner label="Loading feedback…" />
      ) : error ? (
        <Alert>{error}</Alert>
      ) : (
        <>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4 min-w-0">
              <IconTile icon={Store} tone="brand" size="lg" />
              <div className="min-w-0">
                <h1 className="text-[28px] leading-9 font-bold">{data.shop.name}</h1>
                <p className="text-sm text-ink-2 mt-1">
                  Feedback & ratings{data.shop.address ? ` • ${data.shop.address}` : ''}
                </p>
              </div>
            </div>
            {branchOptions.length > 1 && (
              <Dropdown
                value=""
                options={branchOptions}
                onChange={(id) => id && navigate(`/master/feedback/${id}`)}
                align="right"
                className="w-auto"
              />
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-5">
            <Card className="p-6 flex flex-col items-center justify-center text-center">
              <p className="text-[13px] text-ink-2">Average Rating</p>
              <p className="text-[44px] leading-[52px] font-bold my-1">{data.totalReviews ? data.avgRating.toFixed(1) : '—'}</p>
              <Stars value={data.avgRating} size={18} />
              <p className="text-xs text-ink-2 mt-2">
                Based on {data.totalReviews} review{data.totalReviews === 1 ? '' : 's'}
              </p>
            </Card>
            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4">Rating Distribution</h2>
              <RatingDistribution distribution={data.distribution} total={data.totalReviews} />
            </Card>
          </div>

          <Card className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
              <h2 className="text-lg font-semibold">Customer Reviews</h2>
              <div className="flex flex-wrap gap-2.5">
                <SearchInput
                  className="w-full sm:w-[220px]"
                  placeholder="Search reviews..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Search reviews"
                />
                <Dropdown value={rating} options={RATING_OPTIONS} onChange={setRating} />
                <Dropdown value={sort} options={SORT_OPTIONS} onChange={setSort} align="right" />
              </div>
            </div>

            {reviews.length === 0 ? (
              <EmptyState
                icon={MessageSquare}
                title={data.totalReviews ? 'No reviews match your filters' : 'No reviews yet'}
                description={data.totalReviews ? 'Try a different rating or search term.' : 'Customer reviews for this branch will appear here.'}
              />
            ) : (
              <>
                <ul>
                  {reviews.slice(0, shown).map((r) => {
                    const name = reviewerName(r);
                    return (
                      <li key={r._id} className="flex gap-3.5 py-4 border-b border-line">
                        <div className="size-10 rounded-full bg-brand-tint text-brand flex items-center justify-center text-sm font-semibold shrink-0">
                          {name.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                            <p className="text-sm font-medium">{name}</p>
                            <Stars value={r.rating} />
                            {r.tableNo && <span className="text-xs text-ink-3">Table {r.tableNo}</span>}
                          </div>
                          {r.comment && <p className="text-[13px] text-ink-2 mt-1.5">{r.comment}</p>}
                        {(r.tags?.length > 0 || r.foodRating || r.serviceRating || r.ambienceRating) && (
                          <div className="flex flex-wrap items-center gap-1.5 mt-2">
                            {[['Food', r.foodRating], ['Service', r.serviceRating], ['Ambience', r.ambienceRating]]
                              .filter(([, v]) => v)
                              .map(([k, v]) => (
                                <span key={k} className="text-xs text-ink-2 bg-subtle rounded-md px-2 py-0.5">
                                  {k} {v}★
                                </span>
                              ))}
                            {r.tags?.map((t) => (
                              <span key={t} className="text-xs text-brand bg-brand-tint rounded-md px-2 py-0.5">
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                        </div>
                        <p className="text-xs text-ink-3 shrink-0">{formatDate(r.createdAt)}</p>
                      </li>
                    );
                  })}
                </ul>
                <div className="flex flex-col items-center gap-3 pt-4">
                  <p className="text-xs text-ink-3">
                    Showing {Math.min(shown, reviews.length)} of {reviews.length} reviews
                  </p>
                  {shown < reviews.length && (
                    <button
                      type="button"
                      onClick={() => setShown((s) => s + PAGE)}
                      className="text-sm font-medium text-brand hover:underline cursor-pointer"
                    >
                      Load more
                    </button>
                  )}
                </div>
              </>
            )}
          </Card>
        </>
      )}
    </div>
  );
};

export default BranchFeedback;
