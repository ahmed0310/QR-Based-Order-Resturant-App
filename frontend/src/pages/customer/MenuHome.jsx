import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Plus, Star, UtensilsCrossed } from 'lucide-react';
import { useCustomer } from '../../customer/context';
import { capitalize, dishImage, money } from '../../customer/helpers';
import { BottomNav, CenterState, GradientBar, Hero, OfflineBanner, Snackbar } from '../../components/customer/ui';
import { useSnack } from '../../customer/useSnack';
import { cx } from '../../utils/format';
import ItemSheet from './ItemSheet';

/* Figma: Customer Panel › Home (menu) */
const TrendingCard = ({ product, onOpen }) => (
  <button
    type="button"
    onClick={onOpen}
    className="w-[182px] h-[216px] shrink-0 snap-start bg-c-surface rounded-[20px] overflow-hidden text-left flex flex-col c-card-shadow cursor-pointer transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-c-primary"
  >
    <img src={dishImage(product)} alt="" className="h-[100px] w-full object-cover" loading="lazy" />
    <span className="flex-1 flex flex-col items-center text-center gap-1 px-3 pt-3 pb-3.5">
      <span className="font-display font-bold text-[15px] leading-5 line-clamp-1">{product.name}</span>
      <span className="text-[12px] leading-[15px] text-c-grey line-clamp-2">{product.description || capitalize(product.category)}</span>
      <span className="mt-auto text-[15px] leading-[18px] font-bold text-c-primary">{money(product.price)}</span>
    </span>
  </button>
);

const DishCard = ({ product, trending, onOpen, onQuickAdd, added }) => (
  <article className="bg-c-surface rounded-3xl overflow-hidden c-card-shadow">
    <button type="button" onClick={onOpen} className="relative block w-full cursor-pointer" aria-label={`View ${product.name}`}>
      <img src={dishImage(product)} alt="" className="h-60 w-full object-cover" loading="lazy" />
      {trending && (
        <span className="absolute top-4 left-4 c-gradient text-c-bg rounded-full px-2.5 py-1 text-[10px] leading-3 font-bold tracking-[0.5px] flex items-center gap-1">
          <Star className="size-3 fill-current" /> TRENDING
        </span>
      )}
    </button>
    <div className="px-5 pt-4 pb-5 flex flex-col gap-2">
      <button type="button" onClick={onOpen} className="text-left cursor-pointer">
        <h3 className="font-display font-bold text-[18px] leading-6">{product.name}</h3>
        {product.description && <p className="text-[16px] leading-[22px] text-c-grey mt-1 line-clamp-2">{product.description}</p>}
      </button>
      <div className="h-px bg-c-line my-1.5" />
      <div className="flex items-center justify-between">
        <span className="text-[17px] leading-[22px] font-bold text-c-primary">{money(product.price)}</span>
        <button
          type="button"
          onClick={onQuickAdd}
          aria-label={`Add ${product.name} to cart`}
          className="size-11 rounded-full c-gradient c-glow text-c-bg flex items-center justify-center cursor-pointer transition active:scale-90"
        >
          {added ? <Check className="size-5" strokeWidth={2.5} /> : <Plus className="size-5" strokeWidth={2.5} />}
        </button>
      </div>
    </div>
  </article>
);

const MenuHome = () => {
  const { shop, table, menu, trendingIds, productsById, addToCart, undoAdd, offline } = useCustomer();
  const [tab, setTab] = useState('all');
  const [selected, setSelected] = useState(null);
  const [justAdded, setJustAdded] = useState(null);
  const [snack, showSnack, closeSnack] = useSnack();

  const categories = useMemo(() => [...new Set(menu.map((p) => p.category).filter(Boolean))], [menu]);
  const trending = useMemo(() => trendingIds.map((id) => productsById.get(id)).filter(Boolean), [trendingIds, productsById]);
  const trendingSet = useMemo(() => new Set(trendingIds), [trendingIds]);
  const visible = tab === 'all' ? menu : menu.filter((p) => p.category === tab);

  useEffect(() => {
    if (!justAdded) return undefined;
    const t = setTimeout(() => setJustAdded(null), 1500);
    return () => clearTimeout(t);
  }, [justAdded]);

  /* Figma C-03 "Item Added (Snackbar)" with Undo */
  const add = (id, qty, notes) => {
    const key = addToCart(id, qty, notes);
    setJustAdded(id);
    const name = productsById.get(id)?.name;
    showSnack({
      text: `${qty > 1 ? `${qty}× ` : ''}${name} added to cart.`,
      action: { label: 'Undo', onClick: () => undoAdd(key, qty) },
    });
  };
  const close = useCallback(() => setSelected(null), []);

  return (
    <div className="pb-32 animate-fadeIn">
      <Hero shop={shop} table={table} className="pt-14 pb-12" />
      {offline && (
        <div className="-mt-6 mb-6 relative">
          <OfflineBanner />
        </div>
      )}

      {menu.length === 0 ? (
        <div className="px-6">
          <CenterState icon={UtensilsCrossed} title="Menu coming soon">
            This restaurant hasn&apos;t published any dishes yet. Please call a waiter to order.
          </CenterState>
        </div>
      ) : (
        <>
          {trending.length > 0 && (
            <section className="pt-2" aria-labelledby="trending-h">
              <div className="px-6 flex flex-col gap-1.5">
                <h2 id="trending-h" className="font-display font-bold text-[22px] leading-7">
                  Chef&apos;s Trending Dishes
                </h2>
                <p className="text-[13px] leading-[18px] text-c-grey">Popular selections, expertly prepared</p>
                <GradientBar width={56} />
              </div>
              <div className="flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory px-6 pt-5 pb-6 scroll-px-6">
                {trending.map((p) => (
                  <TrendingCard key={p._id} product={p} onOpen={() => setSelected(p)} />
                ))}
              </div>
            </section>
          )}

          <section className="pt-2" aria-labelledby="menu-h">
            <h2 id="menu-h" className="px-6 font-display font-bold text-[22px] leading-7">
              Our Menu
            </h2>
            <div role="tablist" className="sticky top-0 z-20 bg-c-bg/95 backdrop-blur flex gap-6 overflow-x-auto no-scrollbar px-6 pt-4 border-b border-c-line">
              {['all', ...categories].map((c) => (
                <button
                  key={c}
                  type="button"
                  role="tab"
                  aria-selected={tab === c}
                  onClick={() => setTab(c)}
                  className={cx(
                    'pb-3 -mb-px border-b-2 text-[14px] leading-[18px] font-medium whitespace-nowrap cursor-pointer transition',
                    tab === c ? 'text-white border-c-primary' : 'text-c-grey border-transparent hover:text-c-light'
                  )}
                >
                  {c === 'all' ? 'All' : capitalize(c)}
                </button>
              ))}
            </div>
            <div className="px-6 pt-6 flex flex-col gap-6">
              {visible.map((p) => (
                <DishCard
                  key={p._id}
                  product={p}
                  trending={trendingSet.has(p._id)}
                  added={justAdded === p._id}
                  onOpen={() => setSelected(p)}
                  onQuickAdd={() => add(p._id, 1, '')}
                />
              ))}
            </div>
          </section>
        </>
      )}

      <Snackbar snack={snack} onClose={closeSnack} />

      {selected && (
        <ItemSheet
          product={selected}
          onClose={close}
          onAdd={(id, qty, notes) => {
            add(id, qty, notes);
            setSelected(null);
          }}
        />
      )}
      <BottomNav />
    </div>
  );
};

export default MenuHome;
