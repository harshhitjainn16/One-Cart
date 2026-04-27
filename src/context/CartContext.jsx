import { createContext, useContext, useReducer, useEffect } from 'react';

const CartContext = createContext(null);
const CartDispatchContext = createContext(null);

const STORAGE_KEY = 'smartcart_items';

function loadCart() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function cartReducer(items, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const exists = items.find((i) => i.id === action.item.id);
      if (exists) {
        return items.map((i) =>
          i.id === action.item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...items, { ...action.item, quantity: 1 }];
    }
    case 'REMOVE_ITEM':
      return items.filter((i) => i.id !== action.id);
    case 'UPDATE_QUANTITY':
      return items.map((i) =>
        i.id === action.id ? { ...i, quantity: Math.max(1, action.quantity) } : i
      );
    case 'CLEAR_CART':
      return [];
    default:
      return items;
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, null, loadCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  return (
    <CartContext.Provider value={items}>
      <CartDispatchContext.Provider value={dispatch}>
        {children}
      </CartDispatchContext.Provider>
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}

export function useCartDispatch() {
  return useContext(CartDispatchContext);
}
