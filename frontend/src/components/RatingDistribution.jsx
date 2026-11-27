import { Star } from 'lucide-react';

const RatingDistribution = ({ distribution, total }) => (
  <div className="flex flex-col gap-3">
    {[5, 4, 3, 2, 1].map((n) => {
      const count = distribution?.[n] || 0;
      const pct = total ? (count / total) * 100 : 0;
      return (
        <div key={n} className="flex items-center gap-3 text-[13px]">
          <span className="w-7 flex items-center gap-1 shrink-0">
            {n} <Star className="size-3.5 text-star fill-star" />
          </span>
          <div className="flex-1 h-1.5 rounded-full bg-subtle overflow-hidden">
            <div className="h-full rounded-full bg-star transition-all" style={{ width: `${pct}%`, minWidth: count ? 6 : 0 }} />
          </div>
          <span className="w-10 text-right text-ink-2 tabular-nums">{count}</span>
        </div>
      );
    })}
  </div>
);

export default RatingDistribution;
