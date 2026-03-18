import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      toast.error('Passwords do not match');
      return;
    }
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password });
      toast.success('Account created!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 animate-fade-in">
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <Link to="/" className="font-display text-3xl font-light tracking-widest text-stone-900">DRAPE</Link>
          <h2 className="mt-6 text-xl font-light text-stone-700">Create an account</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-stone-500 mb-1.5 tracking-wide">Full Name</label>
            <input type="text" name="name" value={form.name} onChange={handleChange} required className="input-field" placeholder="Your name" />
          </div>
          <div>
            <label className="block text-xs text-stone-500 mb-1.5 tracking-wide">Email</label>
            <input type="email" name="email" value={form.email} onChange={handleChange} required className="input-field" placeholder="you@example.com" />
          </div>
          <div>
            <label className="block text-xs text-stone-500 mb-1.5 tracking-wide">Password</label>
            <input type="password" name="password" value={form.password} onChange={handleChange} required className="input-field" placeholder="Min. 6 characters" />
          </div>
          <div>
            <label className="block text-xs text-stone-500 mb-1.5 tracking-wide">Confirm Password</label>
            <input type="password" name="confirm" value={form.confirm} onChange={handleChange} required className="input-field" placeholder="••••••••" />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full text-xs tracking-widest uppercase mt-2">
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-stone-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-stone-800 hover:underline font-medium">Sign In</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
