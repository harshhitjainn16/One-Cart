import { useState } from 'react';
import { useCart } from '../context/CartContext';

export default function Header({ darkMode, setDarkMode }) {
  const cart = useCart();
  const itemCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <header className="header">
      <div className="header-inner">
        <div className="header-brand">
          <div className="header-logo">
            <span className="logo-icon">🛒</span>
            <h1 className="logo-text">
              Smart<span className="logo-accent">Cart</span>
            </h1>
          </div>
          <p className="header-tagline">Compare prices. Save money. Shop smart.</p>
        </div>

        <div className="header-actions">
          <div className="cart-badge-wrapper">
            <span className="cart-icon">🛍️</span>
            {itemCount > 0 && (
              <span className="cart-badge">{itemCount}</span>
            )}
          </div>
          <button
            className="theme-toggle"
            onClick={() => setDarkMode(!darkMode)}
            aria-label="Toggle theme"
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? '☀️' : '🌙'}
          </button>
        </div>
      </div>
    </header>
  );
}
