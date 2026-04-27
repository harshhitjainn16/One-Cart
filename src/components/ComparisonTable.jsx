import { useCart } from '../context/CartContext';
import { PLATFORMS, GROCERY_CATALOG } from '../data/mockData';
import { findCheapestPerItem, findMostExpensivePerItem } from '../utils/comparisonEngine';
import { formatCurrency, formatDelivery } from '../utils/helpers';

export default function ComparisonTable({ sortBy }) {
  const cart = useCart();

  if (cart.length === 0) {
    return null;
  }

  const catalogItems = cart
    .map((ci) => GROCERY_CATALOG.find((g) => g.id === ci.id))
    .filter(Boolean);

  // Sort platforms based on filter
  let sortedPlatforms = [...PLATFORMS];
  if (sortBy === 'cheapest') {
    sortedPlatforms.sort((a, b) => {
      const totalA = catalogItems.reduce((sum, item) => {
        const d = item.platforms[a.id];
        return sum + (d && d.available ? d.price : 9999);
      }, 0);
      const totalB = catalogItems.reduce((sum, item) => {
        const d = item.platforms[b.id];
        return sum + (d && d.available ? d.price : 9999);
      }, 0);
      return totalA - totalB;
    });
  } else if (sortBy === 'fastest') {
    sortedPlatforms.sort((a, b) => {
      const avgA = catalogItems.reduce((sum, item) => {
        const d = item.platforms[a.id];
        return sum + (d && d.available ? d.delivery : 999);
      }, 0) / catalogItems.length;
      const avgB = catalogItems.reduce((sum, item) => {
        const d = item.platforms[b.id];
        return sum + (d && d.available ? d.delivery : 999);
      }, 0) / catalogItems.length;
      return avgA - avgB;
    });
  }

  return (
    <section className="comparison-section">
      <h2 className="section-title">
        <span className="section-icon">📊</span> Price Comparison
      </h2>

      <div className="comparison-table-wrapper">
        <table className="comparison-table">
          <thead>
            <tr>
              <th className="sticky-col">Item</th>
              {sortedPlatforms.map((p) => (
                <th key={p.id}>
                  <div className="platform-header" style={{ '--platform-color': p.color }}>
                    <span className="platform-header-icon">{p.icon}</span>
                    <span className="platform-header-name">{p.name}</span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {catalogItems.map((item) => {
              const cartItem = cart.find((c) => c.id === item.id);
              const qty = cartItem?.quantity || 1;
              const cheapest = findCheapestPerItem(item);
              const expensive = findMostExpensivePerItem(item);

              return (
                <tr key={item.id}>
                  <td className="sticky-col item-cell">
                    <span className="item-cell-icon">{item.image}</span>
                    <div className="item-cell-info">
                      <span className="item-cell-name">{item.name}</span>
                      <span className="item-cell-variant">{item.variant}{qty > 1 ? ` × ${qty}` : ''}</span>
                    </div>
                  </td>
                  {sortedPlatforms.map((platform) => {
                    const data = item.platforms[platform.id];
                    if (!data || !data.available) {
                      return (
                        <td key={platform.id} className="price-cell unavailable-cell">
                          <span className="unavailable-badge">Not Available</span>
                        </td>
                      );
                    }

                    const isCheapest = cheapest.platformId === platform.id;
                    const isExpensive = expensive.platformId === platform.id && cheapest.platformId !== expensive.platformId;

                    return (
                      <td
                        key={platform.id}
                        className={`price-cell ${isCheapest ? 'cheapest-cell' : ''} ${isExpensive ? 'expensive-cell' : ''}`}
                      >
                        <span className="price-value">
                          {formatCurrency(data.price * qty)}
                          {isCheapest && <span className="best-badge">Best</span>}
                        </span>
                        <span className="delivery-value">🕐 {formatDelivery(data.delivery)}</span>
                        {data.offer && <span className="offer-badge">{data.offer}</span>}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="totals-row">
              <td className="sticky-col"><strong>Total</strong></td>
              {sortedPlatforms.map((platform) => {
                const total = catalogItems.reduce((sum, item) => {
                  const cartItem = cart.find((c) => c.id === item.id);
                  const qty = cartItem?.quantity || 1;
                  const data = item.platforms[platform.id];
                  return sum + (data && data.available ? data.price * qty : 0);
                }, 0);
                return (
                  <td key={platform.id} className="price-cell total-cell">
                    <span className="total-value">{formatCurrency(total)}</span>
                  </td>
                );
              })}
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
