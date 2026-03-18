import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircleIcon, XCircleIcon, LockClosedIcon } from '@heroicons/react/24/outline';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { paymentService } from '../services/paymentService';
import { orderService } from '../services/orderService';
import toast from 'react-hot-toast';

const PAYMENT_METHODS = [
  { id: 'razorpay', label: 'Pay Online',        sub: 'UPI · Cards · Net Banking · Wallets', icon: '💳' },
  { id: 'cod',      label: 'Cash on Delivery',  sub: 'Pay when your order arrives',          icon: '📦' },
];

const CheckoutPage = () => {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading]             = useState(false);
  const [success, setSuccess]             = useState(false);
  const [failed, setFailed]               = useState(false);
  const [failMessage, setFailMessage]     = useState('');
  const [orderId, setOrderId]             = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');

  const [form, setForm] = useState({
    fullName: user?.name  || '',
    email:    user?.email || '',
    address: '', city: '', state: '', pincode: '', phone: '',
  });

  const shipping   = cartTotal >= 2000 ? 0 : 150;
  const tax        = cartTotal * 0.18;
  const grandTotal = cartTotal + shipping + tax;

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const shippingAddr = `${form.address}, ${form.city}, ${form.state} - ${form.pincode}`;

  const handleCOD = async () => {
    setLoading(true);
    try {
      const res = await orderService.create({
        items: cartItems.map(i => ({ productId: i.id, quantity: i.quantity })),
        shippingAddress: shippingAddr,
      });
      setOrderId(res.order.id);
      setSuccess(true);
      clearCart();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRazorpay = async () => {
    setLoading(true);
    try {
      const loaded = await paymentService.loadScript();
      if (!loaded) {
        toast.error('Failed to load payment gateway. Check your internet connection.');
        setLoading(false);
        return;
      }
      const { razorpayOrderId, amount, currency, keyId } =
        await paymentService.createRazorpayOrder({
          amount: grandTotal,
          items:  cartItems.map(i => ({ productId: i.id, quantity: i.quantity })),
        });

      setLoading(false);

      paymentService.openCheckout({
        razorpayOrderId, amount, currency, keyId, user,
        onSuccess: async (response) => {
          setLoading(true);
          try {
            const res = await paymentService.verifyPayment({
              razorpay_order_id:   response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature:  response.razorpay_signature,
              items:               cartItems.map(i => ({ productId: i.id, quantity: i.quantity })),
              shippingAddress:     shippingAddr,
              totalAmount:         grandTotal,
            });
            setOrderId(res.order.id);
            setSuccess(true);
            clearCart();
          } catch (err) {
            setFailed(true);
            setFailMessage(err.response?.data?.message || 'Payment verified but order failed. Contact support.');
          } finally {
            setLoading(false);
          }
        },
        onFailure: (err) => {
          if (err.message === 'Payment cancelled by user') toast.error('Payment cancelled');
          else { setFailed(true); setFailMessage(err.message || 'Payment failed. Please try again.'); }
        },
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not initiate payment.');
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.address || !form.city || !form.pincode) { toast.error('Please fill all required shipping fields'); return; }
    if (!form.phone) { toast.error('Phone number is required'); return; }
    if (paymentMethod === 'razorpay') await handleRazorpay();
    else await handleCOD();
  };

  if (success) return (
    <div className="max-w-md mx-auto px-4 py-28 text-center animate-fade-in">
      <CheckCircleIcon className="w-16 h-16 text-green-500 mx-auto mb-6" />
      <h2 className="font-display text-3xl font-light text-stone-800 mb-2">
        {paymentMethod === 'razorpay' ? 'Payment Successful!' : 'Order Placed!'}
      </h2>
      <p className="text-stone-500 text-sm mb-2">
        {paymentMethod === 'razorpay' ? 'Your payment was confirmed. Order is being processed.' : 'Pay on delivery when your order arrives.'}
      </p>
      <p className="text-xs text-stone-400 font-mono mb-8 bg-stone-100 px-3 py-2 inline-block">
        Order ID: {orderId?.slice(0, 16)}…
      </p>
      <button onClick={() => navigate('/products')} className="btn-primary text-xs tracking-widest uppercase">
        Continue Shopping
      </button>
    </div>
  );

  if (failed) return (
    <div className="max-w-md mx-auto px-4 py-28 text-center animate-fade-in">
      <XCircleIcon className="w-16 h-16 text-red-400 mx-auto mb-6" />
      <h2 className="font-display text-3xl font-light text-stone-800 mb-2">Payment Failed</h2>
      <p className="text-stone-500 text-sm mb-8">{failMessage}</p>
      <button onClick={() => setFailed(false)} className="btn-primary text-xs tracking-widest uppercase">
        Try Again
      </button>
    </div>
  );

  if (!cartItems.length) { navigate('/cart'); return null; }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      <h1 className="section-title mb-8">Checkout</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

        <form onSubmit={handleSubmit} className="space-y-5">
          <h2 className="text-xs tracking-widest uppercase font-medium text-stone-500">Shipping Information</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-xs text-stone-500 mb-1.5">Full Name *</label>
              <input name="fullName" value={form.fullName} onChange={handleChange} required className="input-field" />
            </div>
            <div className="col-span-2">
              <label className="block text-xs text-stone-500 mb-1.5">Email *</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} required className="input-field" />
            </div>
            <div className="col-span-2">
              <label className="block text-xs text-stone-500 mb-1.5">Phone *</label>
              <input name="phone" value={form.phone} onChange={handleChange} required className="input-field" placeholder="+91 XXXXX XXXXX" />
            </div>
            <div className="col-span-2">
              <label className="block text-xs text-stone-500 mb-1.5">Address *</label>
              <input name="address" value={form.address} onChange={handleChange} required className="input-field" placeholder="House no, Street, Area" />
            </div>
            <div>
              <label className="block text-xs text-stone-500 mb-1.5">City *</label>
              <input name="city" value={form.city} onChange={handleChange} required className="input-field" />
            </div>
            <div>
              <label className="block text-xs text-stone-500 mb-1.5">State</label>
              <input name="state" value={form.state} onChange={handleChange} className="input-field" placeholder="Uttarakhand" />
            </div>
            <div>
              <label className="block text-xs text-stone-500 mb-1.5">Pincode *</label>
              <input name="pincode" value={form.pincode} onChange={handleChange} required className="input-field" maxLength={6} />
            </div>
          </div>

          <div className="pt-2">
            <h2 className="text-xs tracking-widest uppercase font-medium text-stone-500 mb-4">Payment Method</h2>
            <div className="space-y-3">
              {PAYMENT_METHODS.map(method => (
                <label key={method.id} className={`flex items-center gap-4 p-4 border cursor-pointer transition-colors ${paymentMethod === method.id ? 'border-stone-900 bg-stone-50' : 'border-stone-200 hover:border-stone-400'}`}>
                  <input type="radio" name="paymentMethod" value={method.id} checked={paymentMethod === method.id} onChange={() => setPaymentMethod(method.id)} className="accent-stone-900" />
                  <span className="text-xl">{method.icon}</span>
                  <div>
                    <p className="text-sm font-medium text-stone-800">{method.label}</p>
                    <p className="text-xs text-stone-400">{method.sub}</p>
                  </div>
                  {method.id === 'razorpay' && (
                    <span className="ml-auto text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 font-medium uppercase tracking-wide">Recommended</span>
                  )}
                </label>
              ))}
            </div>
          </div>

          {paymentMethod === 'razorpay' && (
            <div className="flex items-center gap-2 text-xs text-stone-400 border border-stone-100 p-3 bg-stone-50">
              <LockClosedIcon className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
              <span>256-bit SSL secured · Powered by Razorpay · UPI, Cards, Net Banking &amp; Wallets accepted</span>
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full text-xs tracking-widest uppercase">
            {loading ? 'Processing...' : paymentMethod === 'razorpay'
              ? `Pay ₹${grandTotal.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
              : `Place Order — ₹${grandTotal.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`}
          </button>
        </form>

        <div>
          <h2 className="text-xs tracking-widest uppercase font-medium text-stone-500 mb-5">Order Summary</h2>
          <div className="space-y-3 mb-6">
            {cartItems.map(item => (
              <div key={item.id} className="flex items-center gap-3">
                <div className="w-12 h-14 bg-stone-100 flex-shrink-0 overflow-hidden">
                  <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" onError={e => { e.target.style.display = 'none'; }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-stone-800 truncate">{item.name}</p>
                  <p className="text-xs text-stone-400">Qty: {item.quantity}</p>
                </div>
                <p className="text-sm text-stone-700">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
              </div>
            ))}
          </div>
          <div className="border-t border-stone-200 pt-4 space-y-2 text-sm text-stone-600">
            <div className="flex justify-between"><span>Subtotal</span><span>₹{cartTotal.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span className={shipping === 0 ? 'text-green-600 font-medium' : ''}>{shipping === 0 ? 'Free' : `₹${shipping}`}</span></div>
            <div className="flex justify-between"><span>GST (18%)</span><span>₹{tax.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span></div>
            <div className="flex justify-between font-semibold text-stone-900 border-t border-stone-200 pt-3 mt-1 text-base">
              <span>Total</span><span>₹{grandTotal.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
            </div>
          </div>
          {shipping > 0 && (
            <p className="text-xs text-stone-400 mt-3">Add ₹{(2000 - cartTotal).toLocaleString('en-IN')} more for free shipping</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
