import React, { useEffect, useState } from 'react';
import AdminLayout from './AdminLayout';
import { orderService } from '../services/orderService';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  pending: 'bg-yellow-50 text-yellow-700',
  processing: 'bg-blue-50 text-blue-700',
  shipped: 'bg-purple-50 text-purple-700',
  completed: 'bg-green-50 text-green-700',
  cancelled: 'bg-red-50 text-red-700',
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = () => {
    setLoading(true);
    orderService.getAll()
      .then(d => setOrders(d.orders || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleStatusChange = async (orderId, status) => {
    setUpdatingId(orderId);
    try {
      await orderService.updateStatus(orderId, status);
      toast.success('Status updated');
      fetchOrders();
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <AdminLayout>
      <div className="animate-fade-in">
        <h1 className="text-xl font-medium text-stone-800 mb-1">Orders</h1>
        <p className="text-sm text-stone-400 mb-6">{orders.length} total orders</p>

        <div className="bg-white border border-stone-200">
          {loading ? (
            <div className="p-10 text-center text-stone-400 text-sm">Loading orders...</div>
          ) : orders.length === 0 ? (
            <div className="py-12 text-center text-stone-400 text-sm">No orders yet</div>
          ) : (
            <div className="divide-y divide-stone-100">
              {orders.map(order => (
                <div key={order.id}>
                  {/* Order Row */}
                  <div
                    className="flex flex-wrap items-center gap-4 px-4 py-4 hover:bg-stone-50 cursor-pointer transition-colors"
                    onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-mono text-stone-500 truncate">{order.id.slice(0, 12)}…</p>
                      <p className="text-sm font-medium text-stone-800 mt-0.5">{order.users?.name || 'Guest'}</p>
                      <p className="text-xs text-stone-400">{order.users?.email}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-stone-800">₹{Number(order.total_price).toLocaleString('en-IN')}</p>
                      <p className="text-xs text-stone-400">{new Date(order.created_at).toLocaleDateString('en-IN')}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <select
                        value={order.status}
                        onChange={e => { e.stopPropagation(); handleStatusChange(order.id, e.target.value); }}
                        disabled={updatingId === order.id}
                        className={`text-xs px-2 py-1 border-0 rounded focus:outline-none font-medium ${STATUS_COLORS[order.status] || ''}`}
                        onClick={e => e.stopPropagation()}
                      >
                        {['pending', 'processing', 'shipped', 'completed', 'cancelled'].map(s => (
                          <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                        ))}
                      </select>
                      <span className="text-stone-300 text-xs">{expanded === order.id ? '▲' : '▼'}</span>
                    </div>
                  </div>

                  {/* Expanded Items */}
                  {expanded === order.id && (
                    <div className="bg-stone-50 px-4 pb-4 pt-2 border-t border-stone-100">
                      <p className="text-xs tracking-widest uppercase text-stone-400 mb-3">Order Items</p>
                      <div className="space-y-2">
                        {order.order_items?.map(item => (
                          <div key={item.id} className="flex items-center gap-3">
                            {item.products?.image_url && (
                              <div className="w-10 h-10 bg-stone-100 flex-shrink-0 overflow-hidden">
                                <img src={item.products.image_url} alt={item.products.name} className="w-full h-full object-cover" />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm text-stone-800 truncate">{item.products?.name}</p>
                              <p className="text-xs text-stone-400">Qty: {item.quantity}</p>
                            </div>
                            <p className="text-sm text-stone-600">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                          </div>
                        ))}
                      </div>
                      {order.shipping_address && (
                        <p className="text-xs text-stone-400 mt-3">📍 {order.shipping_address}</p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminOrders;
