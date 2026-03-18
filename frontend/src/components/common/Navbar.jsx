import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBagIcon, UserIcon, Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const Navbar = () => {
  const { isAuthenticated, logout, user } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileOpen(false);
  };

  const navLinks = [
    { label: 'Products', to: '/products' },
    { label: 'New In', to: '/products?category=new' },
    { label: 'About', to: '/about' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 bg-stone-50/95 backdrop-blur-sm border-b border-stone-200">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="font-display text-2xl font-light tracking-widest text-stone-900 hover:text-stone-600 transition-colors">
            DRAPE
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`nav-link ${isActive(link.to) ? 'text-stone-900 font-medium' : ''}`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1">
            {/* Cart */}
            <Link to="/cart" className="relative p-2 text-stone-500 hover:text-stone-900 transition-colors">
              <ShoppingBagIcon className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-stone-900 text-white text-[10px] flex items-center justify-center rounded-full font-medium">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </Link>

            {/* User */}
            {isAuthenticated ? (
              <div className="hidden md:flex items-center gap-2 ml-2">
                <span className="text-xs text-stone-400">Hi, {user?.name?.split(' ')[0]}</span>
                <Link to="/my-orders" className="btn-ghost text-xs">My Orders</Link>
                <button onClick={handleLogout} className="btn-ghost text-xs">Logout</button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2 ml-2">
                <Link to="/login" className="btn-ghost text-xs">Login</Link>
                <Link to="/register" className="btn-primary text-xs px-4 py-2">Register</Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              className="md:hidden p-2 text-stone-500 hover:text-stone-900 ml-1"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <XMarkIcon className="w-5 h-5" /> : <Bars3Icon className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-stone-100 py-4 space-y-1 animate-slide-up">
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className="block px-2 py-2 text-sm text-stone-600 hover:text-stone-900 hover:bg-stone-100"
              >
                {link.label}
              </Link>
            ))}
            <div className="border-t border-stone-100 pt-3 mt-3">
              {isAuthenticated ? (
                <>
                  <span className="block px-2 py-1 text-xs text-stone-400">Signed in as {user?.name}</span>
                  <Link to="/my-orders" onClick={() => setMobileOpen(false)} className="block px-2 py-2 text-sm text-stone-600 hover:text-stone-900 hover:bg-stone-100">My Orders</Link>
                  <button onClick={handleLogout} className="block w-full text-left px-2 py-2 text-sm text-stone-600 hover:text-stone-900 hover:bg-stone-100">
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="block px-2 py-2 text-sm text-stone-600 hover:text-stone-900 hover:bg-stone-100">Login</Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="block px-2 py-2 text-sm text-stone-600 hover:text-stone-900 hover:bg-stone-100">Register</Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
