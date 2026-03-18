import React from 'react';
import { TrashIcon, PlusIcon, MinusIcon } from '@heroicons/react/24/outline';
import { useCart } from '../../context/CartContext';

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=300&q=80';

const CartItem = ({ item }) => {
  const { removeFromCart, updateQuantity } = useCart();

  return (
    <div className="flex gap-4 py-5 border-b border-stone-100 animate-fade-in">
      {/* Image */}
      <div className="w-20 h-24 flex-shrink-0 bg-stone-100 overflow-hidden">
        <img
          src={item.image_url || FALLBACK_IMG}
          alt={item.name}
          className="w-full h-full object-cover"
          onError={e => { e.target.src = FALLBACK_IMG; }}
        />
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-start">
          <div>
            <span className="text-[10px] tracking-widest uppercase text-stone-400">{item.category}</span>
            <h3 className="text-sm font-medium text-stone-800 leading-snug">{item.name}</h3>
          </div>
          <button
            onClick={() => removeFromCart(item.id)}
            className="text-stone-300 hover:text-red-400 transition-colors ml-2 flex-shrink-0"
          >
            <TrashIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-between mt-3">
          {/* Quantity control */}
          <div className="flex items-center border border-stone-200">
            <button
              onClick={() => updateQuantity(item.id, item.quantity - 1)}
              disabled={item.quantity <= 1}
              className="w-7 h-7 flex items-center justify-center text-stone-500 hover:text-stone-900 hover:bg-stone-100 disabled:opacity-30 transition-colors"
            >
              <MinusIcon className="w-3 h-3" />
            </button>
            <span className="w-8 text-center text-sm font-medium text-stone-700">{item.quantity}</span>
            <button
              onClick={() => updateQuantity(item.id, item.quantity + 1)}
              className="w-7 h-7 flex items-center justify-center text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors"
            >
              <PlusIcon className="w-3 h-3" />
            </button>
          </div>

          {/* Price */}
          <p className="text-sm font-medium text-stone-800">
            ₹{(item.price * item.quantity).toLocaleString('en-IN')}
          </p>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
