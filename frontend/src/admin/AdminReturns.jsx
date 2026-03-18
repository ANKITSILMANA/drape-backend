import React, { useEffect, useState } from 'react';
import AdminLayout from './AdminLayout';
import api from '../services/api';
import toast from 'react-hot-toast';

const TYPE_COLORS  = { cancel:'bg-red-50 text-red-700', return:'bg-blue-50 text-blue-700', refund:'bg-purple-50 text-purple-700' };
const STATUS_COLORS = { pending:'bg-yellow-50 text-yellow-700', approved:'bg-green-50 text-green-700', rejected:'bg-red-50 text-red-600', completed:'bg-stone-100 text-stone-600' };

const AdminReturns = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [modal, setModal]       = useState(null); // { request }
  const [form, setForm]         = useState({ status: '', adminNote: '' });
  const [saving, setSaving]     = useState(false);

  const fetchRequests = () => {
    setLoading(true);
    api.get('/returns/all-requests')
      .then(r => setRequests(r.data.requests || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchRequests(); }, []);

  const openModal = (req) => {
    setModal(req);
    setForm({ status: req.status, adminNote: req.admin_note || '' });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put(`/returns/requests/${modal.id}/status`, form);
      toast.success('Request updated');
      setModal(null);
      fetchRequests();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally { setSaving(false); }
  };

  const pending = requests.filter(r => r.status === 'pending').length;

  return (
    <AdminLayout>
      <div className="animate-fade-in">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-medium text-stone-800">Returns & Cancellations</h1>
            <p className="text-sm text-stone-400">
              {requests.length} total
              {pending > 0 && <span className="ml-2 bg-yellow-100 text-yellow-700 text-xs px-2 py-0.5 font-medium">{pending} pending</span>}
            </p>
          </div>
        </div>

        <div className="bg-white border border-stone-200">
          {loading ? (
            <div className="p-10 text-center text-stone-400 text-sm">Loading...</div>
          ) : requests.length === 0 ? (
            <div className="py-12 text-center text-stone-400 text-sm">No requests yet</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-stone-50 border-b border-stone-200">
                  <tr>
                    {['Customer', 'Order', 'Type', 'Reason', 'Status', 'Date', 'Action'].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-medium text-stone-500 tracking-widest uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {requests.map(req => (
                    <tr key={req.id} className="hover:bg-stone-50 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-medium text-stone-800">{req.users?.name}</p>
                        <p className="text-xs text-stone-400">{req.users?.email}</p>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-stone-500">{req.order_id?.slice(0,10)}…</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 font-medium uppercase tracking-wide ${TYPE_COLORS[req.type] || 'bg-stone-100 text-stone-600'}`}>
                          {req.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-stone-600 max-w-[180px] truncate text-xs">{req.reason}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 font-medium uppercase tracking-wide ${STATUS_COLORS[req.status] || ''}`}>
                          {req.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-stone-400">
                        {new Date(req.created_at).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={() => openModal(req)} className="text-xs text-stone-600 hover:text-stone-900 border border-stone-200 hover:border-stone-500 px-3 py-1.5 transition-colors">
                          Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Review Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white w-full max-w-md shadow-xl animate-slide-up">
            <div className="flex items-center justify-between p-5 border-b border-stone-200">
              <h3 className="text-sm font-medium text-stone-800">Review Request</h3>
              <button onClick={() => setModal(null)} className="text-stone-400 hover:text-stone-800">✕</button>
            </div>
            <div className="p-5 space-y-4">
              <div className="bg-stone-50 p-3 text-xs space-y-1 text-stone-600">
                <p><span className="font-medium">Customer:</span> {modal.users?.name} ({modal.users?.email})</p>
                <p><span className="font-medium">Type:</span> {modal.type}</p>
                <p><span className="font-medium">Reason:</span> {modal.reason}</p>
                <p><span className="font-medium">Order total:</span> ₹{Number(modal.orders?.total_price).toLocaleString('en-IN')}</p>
              </div>
              <div>
                <label className="block text-xs text-stone-500 mb-1.5">Update Status</label>
                <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="input-field">
                  {['pending','approved','rejected','completed'].map(s => (
                    <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-stone-500 mb-1.5">Note to Customer (optional)</label>
                <textarea
                  value={form.adminNote}
                  onChange={e => setForm(f => ({ ...f, adminNote: e.target.value }))}
                  rows={3}
                  className="input-field resize-none"
                  placeholder="e.g. Refund processed to original payment method within 5-7 days"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setModal(null)} className="btn-outline flex-1 text-xs">Cancel</button>
                <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 text-xs tracking-widest uppercase">
                  {saving ? 'Saving...' : 'Update'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminReturns;
