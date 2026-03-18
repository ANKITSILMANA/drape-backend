import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AdjustmentsHorizontalIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import ProductGrid from '../components/product/ProductGrid';
import { productService } from '../services/productService';

const CATEGORIES = ['All', 'tops', 'bottoms', 'outerwear', 'accessories', 'dresses', 'new'];

const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const page = parseInt(searchParams.get('page') || '1');

  const [searchInput, setSearchInput] = useState(search);

  const fetchProducts = useCallback(() => {
    setLoading(true);
    const params = { page, limit: 12 };
    if (category) params.category = category;
    if (search) params.search = search;

    productService.getAll(params)
      .then(d => {
        setProducts(d.products || []);
        setTotal(d.total || 0);
        setTotalPages(d.totalPages || 1);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [category, search, page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const setFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value); else next.delete(key);
    next.delete('page');
    setSearchParams(next);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setFilter('search', searchInput);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="section-title">
            {category ? category.charAt(0).toUpperCase() + category.slice(1) : 'All Products'}
          </h1>
          <p className="text-sm text-stone-400 mt-1">{total} items</p>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex border border-stone-200 bg-white overflow-hidden">
          <input
            type="text"
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            placeholder="Search products..."
            className="px-4 py-2 text-sm text-stone-700 placeholder-stone-400 focus:outline-none w-52"
          />
          <button type="submit" className="px-3 bg-stone-100 text-stone-500 hover:text-stone-900 hover:bg-stone-200 transition-colors">
            <MagnifyingGlassIcon className="w-4 h-4" />
          </button>
        </form>
      </div>

      <div className="flex gap-8">
        {/* Sidebar Filters */}
        <aside className="hidden md:block w-44 flex-shrink-0">
          <div className="sticky top-24">
            <div className="flex items-center gap-2 mb-5">
              <AdjustmentsHorizontalIcon className="w-4 h-4 text-stone-500" />
              <span className="text-xs tracking-widest uppercase font-medium text-stone-500">Filters</span>
            </div>

            <div>
              <p className="text-[10px] tracking-widest uppercase text-stone-400 mb-3">Category</p>
              <ul className="space-y-1">
                {CATEGORIES.map(cat => {
                  const value = cat === 'All' ? '' : cat;
                  const active = category === value;
                  return (
                    <li key={cat}>
                      <button
                        onClick={() => setFilter('category', value)}
                        className={`w-full text-left text-sm py-1 px-2 transition-colors ${
                          active
                            ? 'bg-stone-900 text-white'
                            : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                        }`}
                      >
                        {cat.charAt(0).toUpperCase() + cat.slice(1)}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </aside>

        {/* Mobile filter bar */}
        <div className="md:hidden mb-4 flex gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map(cat => {
            const value = cat === 'All' ? '' : cat;
            const active = category === value;
            return (
              <button
                key={cat}
                onClick={() => setFilter('category', value)}
                className={`flex-shrink-0 text-xs px-3 py-1.5 border transition-colors ${
                  active ? 'bg-stone-900 text-white border-stone-900' : 'border-stone-300 text-stone-600 hover:border-stone-500'
                }`}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            );
          })}
        </div>

        {/* Grid */}
        <div className="flex-1 min-w-0">
          <ProductGrid products={products} loading={loading} />

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-12">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  onClick={() => {
                    const next = new URLSearchParams(searchParams);
                    next.set('page', p);
                    setSearchParams(next);
                  }}
                  className={`w-9 h-9 text-sm border transition-colors ${
                    page === p
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'border-stone-300 text-stone-600 hover:border-stone-600'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;
