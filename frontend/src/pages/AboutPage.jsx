import React from 'react';
import { Link } from 'react-router-dom';

const values = [
  { title: 'Minimal by Design', desc: 'Every piece is stripped back to its essence. No excess, no noise — just clean, considered clothing.' },
  { title: 'Quality First', desc: 'We source only the finest natural fabrics — organic cotton, linen, and wool blends built to last.' },
  { title: 'Sustainably Made', desc: 'Ethical manufacturing, low-waste packaging, and carbon-neutral shipping on every order.' },
  { title: 'Timeless Style', desc: 'We do not follow trends. Our collections are designed to be worn for years, not seasons.' },
];

const stats = [
  { value: '2019', label: 'Founded' },
  { value: '12,000+', label: 'Happy Customers' },
  { value: '100%', label: 'Organic Fabrics' },
  { value: '30 Days', label: 'Free Returns' },
];

const AboutPage = () => (
  <div className="animate-fade-in">

    {/* Hero */}
    <section className="relative bg-stone-900 text-white py-32 md:py-48 overflow-hidden">
      <div className="absolute inset-0">
        <img src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1600&q=80" alt="About DRAPE" className="w-full h-full object-cover opacity-20" />
      </div>
      <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-xs tracking-[0.3em] uppercase text-stone-400 mb-4">Our Story</p>
        <h1 className="font-display text-5xl md:text-6xl font-light leading-tight mb-6">
          Dressed in <em className="italic">Simplicity</em>
        </h1>
        <p className="text-stone-400 text-sm leading-relaxed max-w-xl mx-auto">
          DRAPE was born from a single belief — that the best wardrobe is one you never have to think about.
          Clean lines, honest fabrics, and clothes that simply work.
        </p>
      </div>
    </section>

    {/* Story */}
    <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div>
          <h2 className="section-title mb-6">How It Started</h2>
          <div className="space-y-4 text-sm text-stone-500 leading-relaxed">
            <p>We started DRAPE because we were tired of fast fashion — clothes that fall apart after three washes, trends that are outdated before they arrive, and wardrobes stuffed with things that never get worn.</p>
            <p>So we did the opposite. We built a small collection of essentials — the kind of pieces that anchor every outfit. Designed in-house, made in ethical factories, using fabrics we can stand behind.</p>
            <p>Today, thousands of customers trust DRAPE as their everyday wardrobe. Not because we are trendy, but because we are reliable.</p>
          </div>
        </div>
        <div className="aspect-[4/5] bg-stone-100 overflow-hidden">
          <img src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=800&q=80" alt="Our story" className="w-full h-full object-cover" />
        </div>
      </div>
    </section>

    {/* Stats */}
    <section className="bg-stone-900 py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map(stat => (
            <div key={stat.label}>
              <p className="font-display text-4xl font-light text-white mb-1">{stat.value}</p>
              <p className="text-xs tracking-widest uppercase text-stone-400">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Values */}
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div className="text-center mb-12">
        <h2 className="section-title">What We Stand For</h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {values.map(v => (
          <div key={v.title} className="border border-stone-100 p-8 hover:border-stone-300 transition-colors">
            <h3 className="font-display text-xl font-light text-stone-800 mb-3">{v.title}</h3>
            <p className="text-sm text-stone-500 leading-relaxed">{v.desc}</p>
          </div>
        ))}
      </div>
    </section>

    {/* Photos */}
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
      <div className="grid grid-cols-3 gap-3">
        <div className="aspect-square bg-stone-100 overflow-hidden">
          <img src="https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&q=80" alt="" className="w-full h-full object-cover" />
        </div>
        <div className="aspect-square bg-stone-100 overflow-hidden">
          <img src="https://images.unsplash.com/photo-1554568218-0f1715e72254?w=600&q=80" alt="" className="w-full h-full object-cover" />
        </div>
        <div className="aspect-square bg-stone-100 overflow-hidden">
          <img src="https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=600&q=80" alt="" className="w-full h-full object-cover" />
        </div>
      </div>
    </section>

    {/* CTA */}
    <section className="bg-stone-100 py-20 text-center">
      <h2 className="font-display text-3xl font-light text-stone-800 mb-4">Ready to simplify your wardrobe?</h2>
      <p className="text-stone-500 text-sm mb-8">Free shipping on orders over Rs.2,000. Easy 30-day returns.</p>
      <Link to="/products" className="btn-primary inline-block text-xs tracking-widest uppercase">Shop the Collection</Link>
    </section>

  </div>
);

export default AboutPage;
