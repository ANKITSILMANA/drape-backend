import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ClockIcon, CheckCircleIcon, TruckIcon, XCircleIcon,
  ShoppingBagIcon, ChevronDownIcon, ChevronUpIcon,
  ArrowPathIcon, XMarkIcon, ArrowUturnLeftIcon
} from '@heroicons/react/24/outline';
import { orderService } from '../services/orderService';
import { returnService } from '../services/returnService';
import { PageLoader } from '../components/common/Spinner';
import toast from 'react-hot-toast';

const STATUS_STEPS = ['pending', 'processing', 'shipped', 'completed'];

const STATUS_META = {
  pending:    { label: 'Order Placed', icon: ClockIcon,        color: 'text-amber-600',  bg: 'bg-amber-50',  border: 'border-amber-200'  },
  processing: { label: 'Processing',  icon: ShoppingBagIcon,  color: 'text-blue-600',   bg: 'bg-blue-50',   border: 'border-blue-200'   },
  shipped:    { label: 'Shipped',      icon: TruckIcon,        color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200' },
  completed:  { label: 'Delivered',   icon: CheckCircleIcon,  color: 'text-green-600',  bg: 'bg-green-50',  border: 'border-green-200'  },
  cancelled:  { label: 'Cancelled',   icon: XCircleIcon,      color: 'text-red-500',    bg: 'bg-red-50',    border: 'border-red-200'    },
};

const CANCEL_REASONS = [
  'Changed my mind', 'Ordered by mistake', 'Found a better price',
  'Delivery time too long', 'Want to change size/colour', 'Other'
];
const RETURN_REASONS = [
  'Wrong item received', 'Item damaged/defective', 'Not as described',
  'Wrong size', 'Quality not satisfactory', 'Other'
];

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=300&q=80';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const key  = STATUS_META[status] ? status : 'pending';
  const meta = STATUS_META[key];
  const Icon = meta.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium border ${meta.bg} ${meta.color} ${meta.border}`}>
      <Icon className="w-3.5 h-3.5" />{meta.label}
    </span>
  );
};

const RequestBadge = ({ type, status }) => {
  const colors = {
    pending:   'bg-yellow-50 text-yellow-700 border-yellow-200',
    approved:  'bg-green-50 text-green-700 border-green-200',
    rejected:  'bg-red-50 text-red-600 border-red-200',
    completed: 'bg-stone-100 text-stone-600 border-stone-200',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium border uppercase tracking-wide ${colors[status] || colors.pending}`}>
      {type === 'cancel' ? '✕ Cancel' : type === 'return' ? '↩ Return' : '↩ Refund'} · {status}
    </span>
  );
};

const OrderTimeline = ({ status }) => {
  if (status === 'cancelled') return (
    <div className="flex items-center gap-2 py-4">
      <XCircleIcon className="w-5 h-5 text-red-400" />
      <p className="text-sm text-red-400 font-medium">This order was cancelled</p>
    </div>
  );
  const currentIdx = Math.max(0, STATUS_STEPS.indexOf(status));
  return (
    <div className="py-4">
      <div className="flex items-center">
        {STATUS_STEPS.map((step, idx) => {
          const meta = STATUS_META[step];
          const Icon = meta.icon;
          const done = idx <= currentIdx;
          const current = idx === currentIdx;
          return (
            <React.Fragment key={step}>
              <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
                  done ? (current ? 'bg-stone-900 border-stone-900' : 'bg-stone-600 border-stone-600') : 'bg-white border-stone-200'
                }`}>
                  <Icon className={`w-4 h-4 ${done ? 'text-white' : 'text-stone-300'}`} />
                </div>
                <span className={`text-[10px] tracking-wide text-center leading-tight max-w-[56px] ${
                  current ? 'text-stone-900 font-semibold' : done ? 'text-stone-600 font-medium' : 'text-stone-300'
                }`}>{meta.label}</span>
              </div>
              {idx < STATUS_STEPS.length - 1 && (
                <div className={`flex-1 h-0.5 mx-1 mb-5 ${idx < currentIdx ? 'bg-stone-600' : 'bg-stone-200'}`} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

// ─── Cancel Modal ─────────────────────────────────────────────────────────────
const CancelModal = ({ order, onClose, onSuccess }) => {
  const [reason, setReason]   = useState('');
  const [custom, setCustom]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    const finalReason = reason === 'Other' ? custom : reason;
    if (!finalReason.trim()) { toast.error('Please select a reason'); return; }
    setLoading(true);
    try {
      await returnService.cancelOrder(order.id, finalReason);
      toast.success('Order cancelled successfully');
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel order');
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="bg-white w-full max-w-md shadow-xl animate-slide-up">
        <div className="flex items-center justify-between p-5 border-b border-stone-200">
          <h3 className="text-sm font-medium text-stone-800">Cancel Order</h3>
          <button onClick={onClose} className="text-stone-400 hover:text-stone-800"><XMarkIcon className="w-5 h-5" /></button>
        </div>
        <div className="p-5">
          {/* Order summary */}
          <div className="bg-stone-50 border border-stone-100 p-3 mb-5 text-xs text-stone-600">
            <p className="font-medium text-stone-800 mb-1">Order #{order.id.slice(0,12)}…</p>
            <p>₹{Number(order.total_price).toLocaleString('en-IN')} · {order.order_items?.length} item(s)</p>
          </div>

          <p className="text-xs text-stone-500 mb-3 font-medium uppercase tracking-wide">Reason for cancellation *</p>
          <div className="space-y-2 mb-4">
            {CANCEL_REASONS.map(r => (
              <label key={r} className={`flex items-center gap-3 p-3 border cursor-pointer transition-colors ${
                reason === r ? 'border-stone-900 bg-stone-50' : 'border-stone-200 hover:border-stone-400'
              }`}>
                <input type="radio" name="reason" value={r} checked={reason === r} onChange={() => setReason(r)} className="accent-stone-900" />
                <span className="text-sm text-stone-700">{r}</span>
              </label>
            ))}
          </div>

          {reason === 'Other' && (
            <textarea
              value={custom}
              onChange={e => setCustom(e.target.value)}
              placeholder="Please describe your reason..."
              rows={3}
              className="input-field resize-none mb-4"
            />
          )}

          <div className="bg-amber-50 border border-amber-200 p-3 text-xs text-amber-700 mb-5">
            ⚠️ Cancellations are only possible for <strong>pending</strong> and <strong>processing</strong> orders.
            Once cancelled, this action cannot be undone.
          </div>

          <div className="flex gap-3">
            <button onClick={onClose} className="btn-outline flex-1 text-xs">Keep Order</button>
            <button
              onClick={handleSubmit}
              disabled={loading || !reason}
              className="flex-1 bg-red-600 text-white py-3 text-xs tracking-widest uppercase hover:bg-red-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Cancelling...' : 'Cancel Order'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Return/Refund Modal ──────────────────────────────────────────────────────
const ReturnModal = ({ order, onClose, onSuccess }) => {
  const [type, setType]       = useState('return');
  const [reason, setReason]   = useState('');
  const [custom, setCustom]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    const finalReason = reason === 'Other' ? custom : reason;
    if (!finalReason.trim()) { toast.error('Please select a reason'); return; }
    setLoading(true);
    try {
      await returnService.requestReturn(order.id, { type, reason: finalReason });
      toast.success(`${type === 'return' ? 'Return' : 'Refund'} request submitted! We'll review it within 24-48 hours.`);
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit request');
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="bg-white w-full max-w-md shadow-xl animate-slide-up max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-stone-200">
          <h3 className="text-sm font-medium text-stone-800">Return / Refund Request</h3>
          <button onClick={onClose} className="text-stone-400 hover:text-stone-800"><XMarkIcon className="w-5 h-5" /></button>
        </div>
        <div className="p-5">
          {/* Order summary */}
          <div className="bg-stone-50 border border-stone-100 p-3 mb-5 text-xs text-stone-600">
            <p className="font-medium text-stone-800 mb-1">Order #{order.id.slice(0,12)}…</p>
            <p>₹{Number(order.total_price).toLocaleString('en-IN')} · {order.order_items?.length} item(s)</p>
          </div>

          {/* Type selection */}
          <p className="text-xs text-stone-500 mb-3 font-medium uppercase tracking-wide">Request Type *</p>
          <div className="grid grid-cols-2 gap-3 mb-5">
            {[
              { id: 'return', icon: '📦', label: 'Return Item', sub: 'Send item back' },
              { id: 'refund', icon: '💰', label: 'Refund Only', sub: 'Keep item, get refund' },
            ].map(opt => (
              <label key={opt.id} className={`flex flex-col items-center gap-1 p-4 border cursor-pointer transition-colors text-center ${
                type === opt.id ? 'border-stone-900 bg-stone-50' : 'border-stone-200 hover:border-stone-400'
              }`}>
                <input type="radio" name="type" value={opt.id} checked={type === opt.id} onChange={() => setType(opt.id)} className="sr-only" />
                <span className="text-2xl">{opt.icon}</span>
                <span className="text-sm font-medium text-stone-800">{opt.label}</span>
                <span className="text-xs text-stone-400">{opt.sub}</span>
              </label>
            ))}
          </div>

          {/* Reason */}
          <p className="text-xs text-stone-500 mb-3 font-medium uppercase tracking-wide">Reason *</p>
          <div className="space-y-2 mb-4">
            {RETURN_REASONS.map(r => (
              <label key={r} className={`flex items-center gap-3 p-3 border cursor-pointer transition-colors ${
                reason === r ? 'border-stone-900 bg-stone-50' : 'border-stone-200 hover:border-stone-400'
              }`}>
                <input type="radio" name="returnReason" value={r} checked={reason === r} onChange={() => setReason(r)} className="accent-stone-900" />
                <span className="text-sm text-stone-700">{r}</span>
              </label>
            ))}
          </div>

          {reason === 'Other' && (
            <textarea
              value={custom}
              onChange={e => setCustom(e.target.value)}
              placeholder="Please describe the issue..."
              rows={3}
              className="input-field resize-none mb-4"
            />
          )}

          <div className="bg-blue-50 border border-blue-200 p-3 text-xs text-blue-700 mb-5">
            ℹ️ Our team will review your request within <strong>24–48 hours</strong>.
            Approved refunds are processed within <strong>5–7 business days</strong>.
          </div>

          <div className="flex gap-3">
            <button onClick={onClose} className="btn-outline flex-1 text-xs">Cancel</button>
            <button
              onClick={handleSubmit}
              disabled={loading || !reason}
              className="btn-primary flex-1 text-xs tracking-widest uppercase disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Order Card ───────────────────────────────────────────────────────────────
const OrderCard = ({ order, isNew, existingRequests, onActionDone }) => {
  const [expanded, setExpanded]     = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const [showReturn, setShowReturn] = useState(false);

  const status      = order.status || 'pending';
  const isCancelled = status === 'cancelled';
  const isCompleted = status === 'completed';
  const isActive    = !isCancelled && !isCompleted;
  const canCancel   = ['pending', 'processing'].includes(status);
  const canReturn   = status === 'completed';

  // Check if a request already exists
  const orderRequests = existingRequests.filter(r => r.order_id === order.id);
  const hasCancelReq  = orderRequests.some(r => r.type === 'cancel');
  const hasReturnReq  = orderRequests.some(r => ['return','refund'].includes(r.type));

  const date = new Date(order.created_at).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  });

  return (
    <>
      <div className={`bg-white border transition-all ${
        isNew       ? 'border-stone-400 ring-1 ring-stone-300' :
        isCancelled ? 'border-red-100' :
        isCompleted ? 'border-green-100' : 'border-stone-200'
      }`}>
        {isNew && (
          <div className="bg-stone-900 text-white text-xs px-4 py-1.5 flex items-center gap-2">
            <ArrowPathIcon className="w-3.5 h-3.5" />Status recently updated by store
          </div>
        )}

        {/* Header */}
        <div className="p-4 sm:p-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <StatusBadge status={status} />
              {isActive && <span className="text-[10px] bg-stone-900 text-white px-2 py-0.5 font-medium uppercase tracking-wider">Active</span>}
            </div>
            <p className="text-xs text-stone-400 mt-1.5">{date} · <span className="font-mono">{order.id?.slice(0,12)}…</span></p>
            {/* Existing requests badges */}
            {orderRequests.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {orderRequests.map(r => <RequestBadge key={r.id} type={r.type} status={r.status} />)}
              </div>
            )}
          </div>
          <div className="text-right">
            <p className="text-base font-medium text-stone-900">₹{Number(order.total_price).toLocaleString('en-IN')}</p>
            <p className="text-xs text-stone-400">{order.order_items?.length ?? 0} item{order.order_items?.length !== 1 ? 's' : ''}</p>
          </div>
        </div>

        {/* Timeline */}
        <div className="px-4 sm:px-5 border-t border-stone-50">
          <OrderTimeline status={status} />
        </div>

        {/* Actions + items strip */}
        <div className="px-4 sm:px-5 pb-4 border-t border-stone-50">
          <div className="flex items-center gap-2 mt-3 flex-wrap">
            {/* Item thumbnails */}
            {order.order_items?.slice(0, 3).map(item => (
              <div key={item.id} className="w-10 h-12 bg-stone-100 flex-shrink-0 overflow-hidden">
                <img src={item.products?.image_url || FALLBACK_IMG} alt={item.products?.name}
                  className="w-full h-full object-cover" onError={e => { e.target.src = FALLBACK_IMG; }} />
              </div>
            ))}
            {(order.order_items?.length ?? 0) > 3 && (
              <div className="w-10 h-12 bg-stone-100 flex items-center justify-center flex-shrink-0">
                <span className="text-xs text-stone-500">+{order.order_items.length - 3}</span>
              </div>
            )}

            {/* Action buttons */}
            <div className="ml-auto flex items-center gap-2">
              {canCancel && !hasCancelReq && (
                <button
                  onClick={() => setShowCancel(true)}
                  className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 border border-red-200 hover:border-red-400 px-3 py-1.5 transition-colors"
                >
                  <XMarkIcon className="w-3.5 h-3.5" /> Cancel
                </button>
              )}
              {canReturn && !hasReturnReq && (
                <button
                  onClick={() => setShowReturn(true)}
                  className="flex items-center gap-1 text-xs text-stone-600 hover:text-stone-900 border border-stone-200 hover:border-stone-500 px-3 py-1.5 transition-colors"
                >
                  <ArrowUturnLeftIcon className="w-3.5 h-3.5" /> Return / Refund
                </button>
              )}
              <button
                onClick={() => setExpanded(e => !e)}
                className="flex items-center gap-1 text-xs text-stone-400 hover:text-stone-700 transition-colors"
              >
                {expanded ? 'Hide' : 'Details'}
                {expanded ? <ChevronUpIcon className="w-3.5 h-3.5" /> : <ChevronDownIcon className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Expanded details */}
        {expanded && (
          <div className="border-t border-stone-100 px-4 sm:px-5 py-4 bg-stone-50 animate-fade-in">
            <p className="text-[10px] tracking-widest uppercase text-stone-400 mb-3">Order Items</p>
            <div className="space-y-3">
              {order.order_items?.map(item => (
                <div key={item.id} className="flex items-center gap-3">
                  <div className="w-14 h-16 bg-stone-100 flex-shrink-0 overflow-hidden">
                    <img src={item.products?.image_url || FALLBACK_IMG} alt={item.products?.name}
                      className="w-full h-full object-cover" onError={e => { e.target.src = FALLBACK_IMG; }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-stone-800 truncate">{item.products?.name}</p>
                    <p className="text-xs text-stone-400 mt-0.5 capitalize">{item.products?.category}</p>
                    <p className="text-xs text-stone-500 mt-0.5">Qty: {item.quantity} × ₹{Number(item.price).toLocaleString('en-IN')}</p>
                  </div>
                  <p className="text-sm font-medium text-stone-800 flex-shrink-0">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                </div>
              ))}
            </div>

            {order.shipping_address && (
              <div className="mt-4 pt-4 border-t border-stone-200">
                <p className="text-[10px] tracking-widest uppercase text-stone-400 mb-1">Shipping To</p>
                <p className="text-xs text-stone-600">{order.shipping_address}</p>
              </div>
            )}

            <div className="mt-3 pt-3 border-t border-stone-200 flex justify-between items-center">
              <div>
                <p className="text-[10px] tracking-widest uppercase text-stone-400 mb-1">Payment</p>
                <p className="text-xs text-stone-600">
                  {order.payment_status === 'paid' ? '✓ Paid online (Razorpay)' : 'Cash on Delivery'}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] tracking-widest uppercase text-stone-400 mb-1">Total</p>
                <p className="text-sm font-semibold text-stone-900">₹{Number(order.total_price).toLocaleString('en-IN')}</p>
              </div>
            </div>

            {/* Request history */}
            {orderRequests.length > 0 && (
              <div className="mt-4 pt-4 border-t border-stone-200">
                <p className="text-[10px] tracking-widest uppercase text-stone-400 mb-2">Request History</p>
                <div className="space-y-2">
                  {orderRequests.map(r => (
                    <div key={r.id} className="flex items-start justify-between text-xs">
                      <div>
                        <RequestBadge type={r.type} status={r.status} />
                        <p className="text-stone-500 mt-1">{r.reason}</p>
                        {r.admin_note && <p className="text-stone-400 mt-0.5 italic">Admin: {r.admin_note}</p>}
                      </div>
                      <span className="text-stone-300">{new Date(r.created_at).toLocaleDateString('en-IN')}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {showCancel && <CancelModal order={order} onClose={() => setShowCancel(false)} onSuccess={onActionDone} />}
      {showReturn && <ReturnModal order={order} onClose={() => setShowReturn(false)} onSuccess={onActionDone} />}
    </>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const MyOrdersPage = () => {
  const [orders, setOrders]           = useState([]);
  const [requests, setRequests]       = useState([]);
  const [loading, setLoading]         = useState(true);
  const [refreshing, setRefreshing]   = useState(false);
  const [filter, setFilter]           = useState('all');
  const [lastRefresh, setLastRefresh] = useState(Date.now());
  const [updatedOrders, setUpdatedOrders] = useState({});
  const prevStatusRef = useRef({});
  const location      = useLocation();

  const fetchAll = useCallback(async (silent = false) => {
    if (!silent) setRefreshing(true);
    try {
      const [ordersData, requestsData] = await Promise.all([
        orderService.getMyOrders(),
        returnService.getMyRequests().catch(() => ({ requests: [] }))
      ]);
      const fresh = ordersData.orders || [];

      // Detect status changes
      const changed = {};
      fresh.forEach(o => {
        const prev = prevStatusRef.current[o.id];
        if (prev && prev !== o.status) changed[o.id] = true;
        prevStatusRef.current[o.id] = o.status;
      });
      if (Object.keys(changed).length > 0) {
        setUpdatedOrders(changed);
        setTimeout(() => setUpdatedOrders({}), 12000);
      }

      setOrders(fresh);
      setRequests(requestsData.requests || []);
      setLastRefresh(Date.now());
    } catch (err) {
      console.error('Failed to fetch:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { setLoading(true); fetchAll(false); }, [location.pathname, fetchAll]);
  useEffect(() => { const t = setInterval(() => fetchAll(true), 15000); return () => clearInterval(t); }, [fetchAll]);
  useEffect(() => {
    const onFocus = () => fetchAll(true);
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [fetchAll]);

  const tabs = [
    { key: 'all',       label: 'All Orders' },
    { key: 'active',    label: 'Active',    match: ['pending', 'processing', 'shipped'] },
    { key: 'completed', label: 'Delivered', match: ['completed'] },
    { key: 'cancelled', label: 'Cancelled', match: ['cancelled'] },
  ];

  const filtered = filter === 'all'
    ? orders
    : orders.filter(o => tabs.find(t => t.key === filter)?.match?.includes(o.status));

  const timeAgo = () => {
    const s = Math.floor((Date.now() - lastRefresh) / 1000);
    if (s < 10) return 'just now';
    if (s < 60) return `${s}s ago`;
    return `${Math.floor(s / 60)}m ago`;
  };

  const hasActive = orders.some(o => ['pending','processing','shipped'].includes(o.status));
  const pendingRequests = requests.filter(r => r.status === 'pending').length;

  if (loading) return <PageLoader />;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="section-title">My Orders</h1>
          <p className="text-xs text-stone-400 mt-1">
            {orders.length} total · updated {timeAgo()}
            {hasActive && <span className="ml-2 text-green-600">● live</span>}
          </p>
        </div>
        <button
          onClick={() => fetchAll(false)}
          disabled={refreshing}
          className="flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-900 border border-stone-200 px-3 py-2 hover:border-stone-400 transition-colors disabled:opacity-40"
        >
          <ArrowPathIcon className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      {/* Pending requests notice */}
      {pendingRequests > 0 && (
        <div className="mb-5 bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-700 flex items-center gap-2">
          <span className="font-medium">⏳ {pendingRequests} request{pendingRequests > 1 ? 's' : ''} pending review</span>
          — our team will respond within 24–48 hours.
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-1 mb-6 border-b border-stone-200 overflow-x-auto">
        {tabs.map(tab => {
          const count = tab.key === 'all' ? orders.length
            : orders.filter(o => tab.match?.includes(o.status)).length;
          return (
            <button key={tab.key} onClick={() => setFilter(tab.key)}
              className={`flex-shrink-0 px-4 py-2.5 text-xs font-medium tracking-wide transition-colors relative ${
                filter === tab.key
                  ? 'text-stone-900 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-stone-900'
                  : 'text-stone-400 hover:text-stone-700'
              }`}
            >
              {tab.label}
              {count > 0 && (
                <span className={`ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                  filter === tab.key ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-500'
                }`}>{count}</span>
              )}
            </button>
          );
        })}
      </div>

      {filter !== 'all' && (
        <p className="text-xs text-stone-400 mb-4 bg-stone-50 border border-stone-100 px-3 py-2">
          💡 Orders move between tabs when their status changes. &nbsp;
          <button onClick={() => setFilter('all')} className="underline hover:text-stone-700">View all orders</button>
        </p>
      )}

      {/* Orders */}
      {filtered.length === 0 ? (
        <div className="py-20 text-center">
          <ShoppingBagIcon className="w-10 h-10 text-stone-200 mx-auto mb-4" />
          <p className="font-display text-xl text-stone-400 font-light">
            {filter === 'all' ? 'No orders yet' : `No ${tabs.find(t => t.key === filter)?.label.toLowerCase()} orders`}
          </p>
          {filter !== 'all'
            ? <button onClick={() => setFilter('all')} className="btn-outline inline-block mt-4 text-xs tracking-widest uppercase">View All Orders</button>
            : <Link to="/products" className="btn-primary inline-block mt-6 text-xs tracking-widest uppercase">Start Shopping</Link>
          }
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(order => (
            <OrderCard
              key={order.id}
              order={order}
              isNew={!!updatedOrders[order.id]}
              existingRequests={requests}
              onActionDone={() => fetchAll(false)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrdersPage;
