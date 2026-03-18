import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBagIcon } from '@heroicons/react/24/outline';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import CartItem from '../components/cart/CartItem';
import toast from 'react-hot-toast';

const CartPage = () => {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!isAuthenticated) {
      toast.error('Please login to checkout');
      navigate('/login', { state: { from: { pathname: '/checkout' } } });
      return;
    }
    navigate('/checkout');
  };

  if (cartItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-28 text-center animate-fade-in">
        <ShoppingBagIcon className="w-12 h-12 text-stone-300 mx-auto mb-4" />
        <h2 className="font-display text-2xl font-light text-stone-500 mb-2">Your cart is empty</h2>
        <p className="text-sm text-stone-400 mb-8">Discover pieces you'll love</p>
        <Link to="/products" className="btn-primary inline-block text-xs tracking-widest uppercase">
          Start Shopping
        </Link>
      </div>
    );
  }

  const shipping = cartTotal >= 2000 ? 0 : 150;
  const tax = cartTotal * 0.18;
  const grandTotal = cartTotal + shipping + tax;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <h1 className="section-title">Shopping Cart</h1>
        <span className="text-sm text-stone-400">{cartItems.length} item{cartItems.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Cart Items */}
        <div className="lg:col-span-2">
          {cartItems.map(item => <CartItem key={item.id} item={item} />)}
          <button
            onClick={clearCart}
            className="mt-4 text-xs text-stone-400 hover:text-red-400 transition-colors"
          >
            Clear Cart
          </button>
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="bg-stone-50 border border-stone-200 p-6 sticky top-24">
            <h2 className="text-sm font-medium tracking-wide text-stone-800 mb-5 uppercase">Order Summary</h2>

            <div className="space-y-3 text-sm text-stone-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{cartTotal.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className={shipping === 0 ? 'text-green-600' : ''}>
                  {shipping === 0 ? 'Free' : `₹${shipping}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span>GST (18%)</span>
                <span>₹{tax.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
              </div>
              {shipping !== 0 && (
                <p className="text-xs text-stone-400">
                  Add ₹{(2000 - cartTotal).toLocaleString('en-IN')} more for free shipping
                </p>
              )}
            </div>

            <div className="border-t border-stone-200 mt-5 pt-5 flex justify-between font-medium text-stone-900">
              <span>Total</span>
              <span>₹{grandTotal.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
            </div>

            <button
              onClick={handleCheckout}
              className="btn-primary w-full mt-6 text-xs tracking-widest uppercase"
            >
              {isAuthenticated ? 'Proceed to Checkout' : 'Login to Checkout'}
            </button>

            <Link to="/products" className="block text-center mt-4 text-xs text-stone-400 hover:text-stone-700 transition-colors">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
