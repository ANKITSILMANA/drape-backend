import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const AdminLoginPage = () => {
  const { adminLogin } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await adminLogin(form);
      toast.success('Welcome, Admin');
      navigate('/admin/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Access denied');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-900 flex items-center justify-center px-4">
      <div className="w-full max-w-sm animate-fade-in">
        <div className="text-center mb-10">
          <h1 className="font-display text-3xl font-light tracking-widest text-white">DRAPE</h1>
          <p className="text-stone-400 text-sm mt-2 tracking-widest uppercase">Admin Portal</p>
        </div>

        <div className="bg-stone-800 border border-stone-700 p-8">
          <h2 className="text-sm font-medium text-stone-300 mb-6 tracking-wide">Sign in to continue</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-stone-500 mb-1.5">Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                className="w-full bg-stone-900 border border-stone-600 text-stone-200 px-4 py-3 text-sm focus:outline-none focus:border-stone-400 placeholder-stone-600"
                placeholder="admin@example.com"
              />
            </div>
            <div>
              <label className="block text-xs text-stone-500 mb-1.5">Password</label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                required
                className="w-full bg-stone-900 border border-stone-600 text-stone-200 px-4 py-3 text-sm focus:outline-none focus:border-stone-400 placeholder-stone-600"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white text-stone-900 py-3 text-xs tracking-widest uppercase font-medium hover:bg-stone-100 transition-colors mt-2 disabled:opacity-50"
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
