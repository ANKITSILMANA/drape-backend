import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBagIcon } from '@heroicons/react/24/outline';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&q=80';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();

  const handleAdd = (e) => {
    e.preventDefault();
    addToCart(product, 1);
    toast.success(`${product.name} added to cart`, { duration: 1800 });
  };

  return (
    <Link to={`/products/${product.id}`} className="group block animate-fade-in">
      <div className="card overflow-hidden">
        {/* Image */}
        <div className="product-img-wrap aspect-[3/4] bg-stone-100 relative">
          <img
            src={product.image_url || FALLBACK_IMG}
            alt={product.name}
            className="w-full h-full object-cover"
            onError={(e) => { e.target.src = FALLBACK_IMG; }}
          />
          {/* Quick add overlay */}
          <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <button
              onClick={handleAdd}
              className="w-full bg-stone-900/90 text-white text-xs tracking-widest uppercase py-3 flex items-center justify-center gap-2 hover:bg-stone-900 transition-colors"
            >
              <ShoppingBagIcon className="w-4 h-4" />
              Quick Add
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="p-3">
          <span className="text-[10px] tracking-widest uppercase text-stone-400">{product.category}</span>
          <h3 className="text-sm font-medium text-stone-800 mt-0.5 truncate group-hover:text-stone-600 transition-colors">
            {product.name}
          </h3>
          <p className="text-sm text-stone-700 mt-1 font-medium">₹{Number(product.price).toLocaleString('en-IN')}</p>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
