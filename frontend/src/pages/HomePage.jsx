import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import ProductGrid from '../components/product/ProductGrid';
import { productService } from '../services/productService';

const CATEGORIES = [
  { label: 'Tops', value: 'tops', img: 'https://images.unsplash.com/photo-1554568218-0f1715e72254?w=600&q=80' },
  { label: 'Bottoms', value: 'bottoms', img: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&q=80' },
  { label: 'Outerwear', value: 'outerwear', img: 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=600&q=80' },
  { label: 'Accessories', value: 'accessories', img: 'https://images.unsplash.com/photo-1523380677598-64d85d1a2253?w=600&q=80' },
];

const HomePage = () => {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    productService.getAll({ limit: 8 })
      .then(d => setFeatured(d.products || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-stone-900 text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1600&q=80"
            alt="hero"
            className="w-full h-full object-cover opacity-30"
          />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-36 md:py-52">
          <p className="text-xs tracking-[0.3em] uppercase text-stone-400 mb-4">New Collection 2025</p>
          <h1 className="font-display text-5xl md:text-7xl font-light leading-[1.1] mb-6 max-w-xl">
            Dressed in<br />
            <em className="italic">Simplicity</em>
          </h1>
          <p className="text-stone-400 text-sm max-w-sm leading-relaxed mb-10">
            Thoughtfully crafted pieces for the modern wardrobe. Clean lines, quality fabrics.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 bg-white text-stone-900 px-8 py-3.5 text-xs tracking-widest uppercase font-medium hover:bg-stone-100 transition-colors"
          >
            Shop Now <ArrowRightIcon className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="section-title mb-10">Shop by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {CATEGORIES.map(cat => (
            <Link
              key={cat.value}
              to={`/products?category=${cat.value}`}
              className="group relative aspect-square overflow-hidden bg-stone-100"
            >
              <img
                src={cat.img}
                alt={cat.label}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-stone-900/30 group-hover:bg-stone-900/40 transition-colors" />
              <span className="absolute bottom-4 left-4 text-white font-display text-xl font-light tracking-wide">
                {cat.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="flex items-end justify-between mb-10">
          <h2 className="section-title">Featured Pieces</h2>
          <Link to="/products" className="text-xs tracking-widest uppercase text-stone-500 hover:text-stone-900 transition-colors flex items-center gap-1">
            View All <ArrowRightIcon className="w-3.5 h-3.5" />
          </Link>
        </div>
        <ProductGrid products={featured} loading={loading} />
      </section>

      {/* Banner */}
      <section className="bg-stone-100 py-20">
        <div className="max-w-2xl mx-auto text-center px-4">
          <h2 className="font-display text-3xl md:text-4xl font-light text-stone-800 mb-4">
            Free shipping on orders over ₹2,000
          </h2>
          <p className="text-stone-500 text-sm mb-8">Sustainable packaging. Easy returns within 30 days.</p>
          <Link to="/products" className="btn-primary inline-block text-xs tracking-widest uppercase">
            Start Shopping
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
