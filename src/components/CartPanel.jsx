import { useCart, useCartDispatch } from '../context/CartContext';

export default function CartPanel() {
  const cart = useCart();
  const dispatch = useCartDispatch();

  if (cart.length === 0) {
    return (
      <section className="cart-panel">
        <h2 className="section-title">
          <span className="section-icon">🛒</span> Your Cart
        </h2>
        <div className="cart-empty">
          <div className="cart-empty-icon">🛍️</div>
          <p>Your cart is empty</p>
          <span className="cart-empty-hint">Search and add items above to get started</span>
        </div>
      </section>
    );
  }

  const totalItems = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <section className="cart-panel">
      <div className="cart-header">
        <h2 className="section-title">
          <span className="section-icon">🛒</span> Your Cart
          <span className="cart-count">{totalItems} item{totalItems !== 1 ? 's' : ''}</span>
        </h2>
        <button className="btn-clear" onClick={() => dispatch({ type: 'CLEAR_CART' })}>
          Clear All
        </button>
      </div>

      <ul className="cart-list">
        {cart.map((item) => (
          <li key={item.id} className="cart-item">
            <span className="cart-item-icon">{item.image}</span>
            <div className="cart-item-info">
              <span className="cart-item-name">{item.name}</span>
              <span className="cart-item-variant">{item.variant}</span>
            </div>
            <div className="cart-item-controls">
              <button
                className="qty-btn"
                onClick={() => dispatch({ type: 'UPDATE_QUANTITY', id: item.id, quantity: item.quantity - 1 })}
                disabled={item.quantity <= 1}
              >
                −
              </button>
              <span className="qty-value">{item.quantity}</span>
              <button
                className="qty-btn"
                onClick={() => dispatch({ type: 'UPDATE_QUANTITY', id: item.id, quantity: item.quantity + 1 })}
              >
                +
              </button>
            </div>
            <button
              className="btn-remove"
              onClick={() => dispatch({ type: 'REMOVE_ITEM', id: item.id })}
              title="Remove item"
            >
              🗑️
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
