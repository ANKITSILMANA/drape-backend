import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBagIcon, ClipboardDocumentListIcon, UsersIcon, CurrencyRupeeIcon } from '@heroicons/react/24/outline';
import AdminLayout from './AdminLayout';
import { adminService } from '../services/adminService';

const StatCard = ({ label, value, icon: Icon, color, to }) => (
  <Link to={to} className="bg-white border border-stone-200 p-6 hover:shadow-md transition-shadow block group">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs text-stone-400 tracking-widest uppercase mb-2">{label}</p>
        <p className="text-3xl font-light text-stone-900">{value ?? '—'}</p>
      </div>
      <div className={`w-10 h-10 flex items-center justify-center rounded-full ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
  </Link>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getStats()
      .then(d => setStats(d.stats))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminLayout>
      <div className="animate-fade-in">
        <h1 className="text-xl font-medium text-stone-800 mb-1">Dashboard</h1>
        <p className="text-sm text-stone-400 mb-8">Overview of your store</p>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-28 bg-white border border-stone-200 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Products" value={stats?.products} icon={ShoppingBagIcon} color="bg-blue-50 text-blue-500" to="/admin/products" />
            <StatCard label="Orders" value={stats?.orders} icon={ClipboardDocumentListIcon} color="bg-amber-50 text-amber-500" to="/admin/orders" />
            <StatCard label="Users" value={stats?.users} icon={UsersIcon} color="bg-green-50 text-green-500" to="/admin/users" />
            <StatCard
              label="Revenue"
              value={`₹${(stats?.revenue || 0).toLocaleString('en-IN')}`}
              icon={CurrencyRupeeIcon}
              color="bg-purple-50 text-purple-500"
              to="/admin/orders"
            />
          </div>
        )}

        {/* Quick Links */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Add New Product', to: '/admin/products', sub: 'Add items to your catalogue' },
            { label: 'View All Orders', to: '/admin/orders', sub: 'Process and manage orders' },
            { label: 'Manage Users', to: '/admin/users', sub: 'View registered customers' },
          ].map(item => (
            <Link key={item.to} to={item.to} className="bg-white border border-stone-200 p-5 hover:shadow-md transition-shadow group">
              <p className="text-sm font-medium text-stone-800 group-hover:text-stone-600">{item.label} →</p>
              <p className="text-xs text-stone-400 mt-1">{item.sub}</p>
            </Link>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
