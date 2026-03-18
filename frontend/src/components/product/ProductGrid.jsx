import React from 'react';
import ProductCard from './ProductCard';

const ProductGrid = ({ products, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="aspect-[3/4] bg-stone-200 mb-3" />
            <div className="h-3 bg-stone-200 w-1/2 mb-2" />
            <div className="h-4 bg-stone-200 w-3/4 mb-2" />
            <div className="h-4 bg-stone-200 w-1/3" />
          </div>
        ))}
      </div>
    );
  }

  if (!products?.length) {
    return (
      <div className="py-24 text-center">
        <p className="font-display text-2xl text-stone-400 font-light">No products found</p>
        <p className="text-sm text-stone-400 mt-2">Try adjusting your filters</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
      {products.map(product => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
};

export default ProductGrid;
