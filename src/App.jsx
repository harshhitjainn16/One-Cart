import { useState } from 'react';
import { CartProvider, useCart } from './context/CartContext';
import Header from './components/Header';
import SearchBar from './components/SearchBar';
import CartPanel from './components/CartPanel';
import ComparisonTable from './components/ComparisonTable';
import RecommendationPanel from './components/RecommendationPanel';
import FilterBar from './components/FilterBar';

function AppContent({ darkMode, setDarkMode }) {
  const [sortBy, setSortBy] = useState('default');
  const cart = useCart();

  return (
    <div className="app">
      <Header darkMode={darkMode} setDarkMode={setDarkMode} />

      <main className="main">
        <SearchBar />

        <div className="content-grid">
          <aside className="sidebar">
            <CartPanel />
          </aside>

          <div className="main-content">
            {cart.length > 0 && (
              <FilterBar sortBy={sortBy} setSortBy={setSortBy} />
            )}
            <ComparisonTable sortBy={sortBy} />
            <RecommendationPanel />
          </div>
        </div>
      </main>

      <footer className="footer">
        <p>SmartCart © 2026 — Compare prices. Save money. Shop smart.</p>
      </footer>
    </div>
  );
}

export default function App() {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('smartcart_theme');
    return saved ? saved === 'dark' : true;
  });

  const toggleDark = (val) => {
    setDarkMode(val);
    localStorage.setItem('smartcart_theme', val ? 'dark' : 'light');
  };

  return (
    <div className={darkMode ? 'theme-dark' : 'theme-light'}>
      <CartProvider>
        <AppContent darkMode={darkMode} setDarkMode={toggleDark} />
      </CartProvider>
    </div>
  );
}
