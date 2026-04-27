import { useState, useEffect, useRef, useCallback } from 'react';
import { searchItems } from '../data/mockApi';
import { CATEGORIES } from '../data/mockData';
import { useCart, useCartDispatch } from '../context/CartContext';
import { debounce } from '../utils/helpers';

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [results, setResults] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [addedId, setAddedId] = useState(null);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);
  const cart = useCart();
  const dispatch = useCartDispatch();

  const doSearch = useCallback(
    debounce(async (q, cat) => {
      setLoading(true);
      const items = await searchItems(q, cat);
      setResults(items);
      setLoading(false);
      if (q.length > 0 || cat !== 'All') setShowDropdown(true);
    }, 250),
    []
  );

  useEffect(() => {
    if (query.length > 0 || category !== 'All') {
      doSearch(query, category);
    } else {
      setShowDropdown(false);
      setResults([]);
    }
  }, [query, category]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target) &&
        inputRef.current &&
        !inputRef.current.contains(e.target)
      ) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function handleAdd(item) {
    dispatch({
      type: 'ADD_ITEM',
      item: { id: item.id, name: item.name, variant: item.variant, category: item.category, image: item.image },
    });
    setAddedId(item.id);
    setTimeout(() => setAddedId(null), 800);
  }

  function isInCart(itemId) {
    return cart.some((i) => i.id === itemId);
  }

  return (
    <section className="search-section">
      <div className="search-container">
        <div className="search-input-wrapper" ref={inputRef}>
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="search-input"
            placeholder="Search groceries... (milk, bread, eggs)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => { if (query.length > 0) setShowDropdown(true); }}
            id="search-input"
          />
          {query && (
            <button className="search-clear" onClick={() => { setQuery(''); setShowDropdown(false); }}>
              ✕
            </button>
          )}
        </div>

        <div className="category-chips">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`chip ${category === cat ? 'chip-active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {showDropdown && (
          <div className="search-dropdown" ref={dropdownRef}>
            {loading ? (
              <div className="dropdown-loading">
                <div className="shimmer-line" />
                <div className="shimmer-line short" />
                <div className="shimmer-line" />
              </div>
            ) : results.length === 0 ? (
              <div className="dropdown-empty">
                <span>😕</span>
                <p>No items found for "{query}"</p>
              </div>
            ) : (
              <ul className="dropdown-list">
                {results.map((item) => (
                  <li key={item.id} className={`dropdown-item ${addedId === item.id ? 'item-added-flash' : ''}`}>
                    <span className="dropdown-item-icon">{item.image}</span>
                    <div className="dropdown-item-info">
                      <span className="dropdown-item-name">{item.name}</span>
                      <span className="dropdown-item-meta">{item.variant} · {item.category}</span>
                    </div>
                    <button
                      className={`btn-add ${isInCart(item.id) ? 'btn-add-in-cart' : ''}`}
                      onClick={() => handleAdd(item)}
                    >
                      {isInCart(item.id) ? '✓ Added' : '+ Add'}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
