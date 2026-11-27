import { useEffect, useMemo, useState } from 'react';
import { MessageSquare, Star } from 'lucide-react';
import { apiUrl } from '../../utils/api';
import { Alert, Card, Dropdown, EmptyState, Spinner, Stars, PageHeader } from '../../components/ui';
import RatingDistribution from '../../components/RatingDistribution';
import { authHeaders, formatDate, formatTime, reviewerName } from '../../utils/format';

const RATING_OPTIONS = [
  { value: 'all', label: 'All ratings' },
  { value: '5', label: '5 stars' },
  { value: '4', label: '4 stars' },
  { value: '3', label: '3 stars' },
  { value: '2', label: '2 stars' },
  { value: '1', label: '1 star' },
];

const PAGE = 10;

const whenLabel = (d) => {
  const date = new Date(d);
  const today = new Date();
  const yesterday = new Date(Date.now() - 864e5);
  const day =
    date.toDateString() === today.toDateString()
      ? 'Today'
      : date.toDateString() === yesterday.toDateString()
        ? 'Yesterday'
        : formatDate(date);
  return `${day}, ${formatTime(date)}`;
};

const ShopFeedback = () => {
  const [data, setData] = useState({ avgRating: 0, totalReviews: 0, distribution: {}, reviews: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rating, setRating] = useState('all');
  const [shown, setShown] = useState(PAGE);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(apiUrl('/api/feedback/shop'), { headers: authHeaders() });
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

  const reviews = useMemo(
    () => (rating === 'all' ? data.reviews : data.reviews.filter((r) => r.rating === Number(rating))),
    [data.reviews, rating]
  );

  return (
    <div className="flex flex-col gap-6 animate-fadeIn">
      <PageHeader icon={Star} title="Feedback & Ratings" subtitle="See what customers are saying about your restaurant" />

      <Alert onClose={() => setError('')}>{error}</Alert>

      {loading ? (
        <Spinner label="Loading feedback…" />
      ) : (
        <>
          <Card className="p-6 grid grid-cols-1 md:grid-cols-[auto_1fr] gap-6 md:gap-10 items-center">
            <div className="flex items-center gap-5">
              <p className="text-[44px] leading-[52px] font-bold">{data.totalReviews ? data.avgRating.toFixed(1) : '—'}</p>
              <div>
                <Stars value={data.avgRating} size={20} />
                <p className="text-[13px] text-ink-2 mt-1.5">
                  Overall rating · based on {data.totalReviews} review{data.totalReviews === 1 ? '' : 's'}
                </p>
              </div>
            </div>
            {data.totalReviews > 0 && (
              <div className="md:border-l md:border-line md:pl-10 max-w-xl w-full">
                <RatingDistribution distribution={data.distribution} total={data.totalReviews} />
              </div>
            )}
          </Card>

          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-line">
              <h2 className="text-lg font-semibold">All Feedback ({reviews.length})</h2>
              {data.totalReviews > 0 && <Dropdown value={rating} options={RATING_OPTIONS} onChange={setRating} align="right" />}
            </div>
            {reviews.length === 0 ? (
              <EmptyState
                icon={MessageSquare}
                title={data.totalReviews ? 'No reviews with this rating' : 'No feedback yet'}
                description={
                  data.totalReviews ? 'Choose another rating filter.' : 'Reviews customers leave after ordering will appear here.'
                }
              />
            ) : (
              <>
                <ul>
                  {reviews.slice(0, shown).map((r) => (
                    <li key={r._id} className="flex justify-between gap-4 px-5 py-5 border-b border-line last:border-b-0">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">{reviewerName(r)}</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <Stars value={r.rating} size={14} />
                          <span className="text-[13px] font-medium">{r.rating.toFixed(1)}</span>
                        </div>
                        {r.comment && <p className="text-sm mt-2">{r.comment}</p>}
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
                      <div className="text-right shrink-0 text-xs text-ink-2 leading-5">
                        <p>{whenLabel(r.createdAt)}</p>
                        {r.tableNo && <p>Table {r.tableNo}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
                {shown < reviews.length && (
                  <div className="flex justify-center py-4 border-t border-line">
                    <button
                      type="button"
                      onClick={() => setShown((s) => s + PAGE)}
                      className="text-sm font-medium text-brand hover:underline cursor-pointer"
                    >
                      Load more
                    </button>
                  </div>
                )}
              </>
            )}
          </Card>
        </>
      )}
    </div>
  );
};

export default ShopFeedback;
