import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingBagIcon, ArrowLeftIcon, CheckIcon } from '@heroicons/react/24/outline';
import { useCart } from '../context/CartContext';
import { productService } from '../services/productService';
import { PageLoader } from '../components/common/Spinner';
import toast from 'react-hot-toast';

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800&q=80';

const ProductDetailsPage = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    productService.getById(id)
      .then(d => setProduct(d.product))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const handleAdd = () => {
    addToCart(product, qty);
    setAdded(true);
    toast.success('Added to cart!');
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) return <PageLoader />;
  if (!product) return (
    <div className="max-w-7xl mx-auto px-4 py-20 text-center">
      <p className="font-display text-2xl text-stone-400">Product not found</p>
      <Link to="/products" className="btn-outline inline-block mt-6 text-xs">Back to Products</Link>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      {/* Breadcrumb */}
      <Link to="/products" className="inline-flex items-center gap-1.5 text-xs text-stone-400 hover:text-stone-700 mb-8 transition-colors">
        <ArrowLeftIcon className="w-3.5 h-3.5" /> Back to Products
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">
        {/* Image */}
        <div className="product-img-wrap aspect-[4/5] bg-stone-100">
          <img
            src={product.image_url || FALLBACK_IMG}
            alt={product.name}
            className="w-full h-full object-cover"
            onError={e => { e.target.src = FALLBACK_IMG; }}
          />
        </div>

        {/* Info */}
        <div className="flex flex-col justify-center">
          <span className="text-xs tracking-widest uppercase text-stone-400 mb-2">{product.category}</span>
          <h1 className="font-display text-3xl md:text-4xl font-light text-stone-900 mb-4 leading-tight">
            {product.name}
          </h1>
          <p className="text-2xl font-light text-stone-800 mb-6">
            ₹{Number(product.price).toLocaleString('en-IN')}
          </p>

          {product.description && (
            <p className="text-sm text-stone-500 leading-relaxed mb-8 max-w-md">
              {product.description}
            </p>
          )}

          {/* Quantity */}
          <div className="mb-6">
            <label className="text-xs tracking-widest uppercase text-stone-400 mb-2 block">Quantity</label>
            <div className="flex items-center border border-stone-200 w-fit">
              <button
                onClick={() => setQty(q => Math.max(1, q - 1))}
                className="w-10 h-10 flex items-center justify-center text-stone-500 hover:bg-stone-100 text-lg"
              >−</button>
              <span className="w-12 text-center text-sm font-medium">{qty}</span>
              <button
                onClick={() => setQty(q => q + 1)}
                className="w-10 h-10 flex items-center justify-center text-stone-500 hover:bg-stone-100 text-lg"
              >+</button>
            </div>
          </div>

          {/* Add to Cart */}
          <button
            onClick={handleAdd}
            className={`w-full sm:w-72 flex items-center justify-center gap-2 py-4 text-sm tracking-widest uppercase font-medium transition-all duration-300 ${
              added
                ? 'bg-stone-600 text-white'
                : 'bg-stone-900 text-white hover:bg-stone-700'
            }`}
          >
            {added ? (
              <><CheckIcon className="w-4 h-4" /> Added to Cart</>
            ) : (
              <><ShoppingBagIcon className="w-4 h-4" /> Add to Cart</>
            )}
          </button>

          {/* Meta */}
          <div className="mt-8 pt-8 border-t border-stone-100 space-y-2 text-xs text-stone-400">
            <p>Free shipping on orders over ₹2,000</p>
            <p>Easy returns within 30 days</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsPage;
