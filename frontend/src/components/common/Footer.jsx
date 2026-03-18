import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="bg-stone-900 text-stone-400 mt-24">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        <div>
          <h3 className="font-display text-2xl font-light text-white mb-3 tracking-widest">DRAPE</h3>
          <p className="text-sm leading-relaxed text-stone-500">
            Minimal clothing for the modern wardrobe. Thoughtfully designed, sustainably sourced.
          </p>
        </div>
        <div>
          <h4 className="text-xs font-medium tracking-widest uppercase text-stone-300 mb-4">Shop</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/products" className="hover:text-white transition-colors">All Products</Link></li>
            <li><Link to="/products?category=tops" className="hover:text-white transition-colors">Tops</Link></li>
            <li><Link to="/products?category=bottoms" className="hover:text-white transition-colors">Bottoms</Link></li>
            <li><Link to="/products?category=outerwear" className="hover:text-white transition-colors">Outerwear</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-xs font-medium tracking-widest uppercase text-stone-300 mb-4">Help</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/login" className="hover:text-white transition-colors">My Account</Link></li>
            <li><span className="text-stone-500">Shipping & Returns</span></li>
            <li><span className="text-stone-500">Size Guide</span></li>
            <li><span className="text-stone-500">Contact Us</span></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-stone-800 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-2">
        <p className="text-xs text-stone-600">© {new Date().getFullYear()} DRAPE. All rights reserved.</p>
        <p className="text-xs text-stone-700">Built with React & Node.js</p>
      </div>
    </div>
  </footer>
);

export default Footer;
