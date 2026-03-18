import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Squares2X2Icon, ShoppingBagIcon, ClipboardDocumentListIcon,
  UsersIcon, ArrowRightOnRectangleIcon, Bars3Icon, XMarkIcon,
  ArrowUturnLeftIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: Squares2X2Icon },
  { label: 'Products',  to: '/admin/products',  icon: ShoppingBagIcon },
  { label: 'Orders',    to: '/admin/orders',    icon: ClipboardDocumentListIcon },
  { label: 'Returns',   to: '/admin/returns',   icon: ArrowUturnLeftIcon },
  { label: 'Users',     to: '/admin/users',     icon: UsersIcon },
];

const AdminLayout = ({ children }) => {
  const { logout, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-stone-700">
        <h1 className="font-display text-xl font-light tracking-widest text-white">DRAPE</h1>
        <p className="text-xs text-stone-500 mt-0.5 tracking-widest uppercase">Admin</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-5 space-y-1">
        {navItems.map(({ label, to, icon: Icon }) => {
          const active = location.pathname === to;
          return (
            <Link
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 text-sm transition-colors ${
                active
                  ? 'bg-stone-700 text-white'
                  : 'text-stone-400 hover:text-white hover:bg-stone-700/50'
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* User & Logout */}
      <div className="px-4 py-4 border-t border-stone-700">
        <p className="text-xs text-stone-500 mb-3 truncate">{user?.email}</p>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-stone-400 hover:text-white text-sm transition-colors w-full"
        >
          <ArrowRightOnRectangleIcon className="w-4 h-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-stone-100 overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-56 bg-stone-900 flex-shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="w-56 bg-stone-900 flex-shrink-0">
            <SidebarContent />
          </div>
          <div className="flex-1 bg-black/50" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-stone-200 px-4 sm:px-6 h-14 flex items-center justify-between flex-shrink-0">
          <button
            className="md:hidden text-stone-500 hover:text-stone-900"
            onClick={() => setSidebarOpen(true)}
          >
            <Bars3Icon className="w-5 h-5" />
          </button>
          <h2 className="text-sm font-medium text-stone-700">
            {navItems.find(n => n.to === location.pathname)?.label || 'Admin'}
          </h2>
          <span className="text-xs text-stone-400 hidden sm:block">{user?.name}</span>
        </header>

        {/* Page */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
