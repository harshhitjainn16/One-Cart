import { useCart } from '../context/CartContext';
import { GROCERY_CATALOG } from '../data/mockData';
import { computePlatformTotals, rankPlatforms, computeSavings } from '../utils/comparisonEngine';
import { formatCurrency } from '../utils/helpers';
import PlatformCard from './PlatformCard';

export default function RecommendationPanel() {
  const cart = useCart();

  if (cart.length === 0) return null;

  const catalogItems = cart
    .map((ci) => GROCERY_CATALOG.find((g) => g.id === ci.id))
    .filter(Boolean);

  const platformTotals = computePlatformTotals(cart, catalogItems);
  const ranked = rankPlatforms(platformTotals);
  const savings = computeSavings(platformTotals);

  if (ranked.length === 0) return null;

  const best = ranked[0];

  return (
    <section className="recommendation-section">
      <h2 className="section-title">
        <span className="section-icon">🎯</span> Smart Recommendation
      </h2>

      {savings > 0 && (
        <div className="savings-banner">
          <span className="savings-icon">💰</span>
          <div>
            <strong>You can save up to {formatCurrency(savings)}</strong>
            <p>by choosing the right platform for your cart</p>
          </div>
        </div>
      )}

      <div className="platform-cards-grid">
        {ranked.map((platform, idx) => (
          <PlatformCard
            key={platform.id}
            platform={platform}
            rank={idx + 1}
            isBest={idx === 0}
          />
        ))}
      </div>

      <div className="smart-tips">
        <h3 className="tips-title">💡 Smart Tips</h3>
        <ul className="tips-list">
          {best.allAvailable ? (
            <li className="tip">
              <strong>{best.name}</strong> has all {best.totalItems} items at the best overall value of {formatCurrency(best.total)}
            </li>
          ) : (
            <li className="tip tip-warning">
              No single platform has all your items — consider splitting your order
            </li>
          )}
          {(() => {
            const fastest = [...ranked].sort((a, b) => (a.avgDelivery || 999) - (b.avgDelivery || 999))[0];
            if (fastest.id !== best.id) {
              return (
                <li className="tip">
                  Need it faster? <strong>{fastest.name}</strong> delivers in ~{fastest.avgDelivery} min
                  {fastest.total > best.total && ` (costs ${formatCurrency(fastest.total - best.total)} more)`}
                </li>
              );
            }
            return (
              <li className="tip">
                <strong>{best.name}</strong> is also the fastest with ~{best.avgDelivery} min delivery!
              </li>
            );
          })()}
          {(() => {
            const mostOffers = [...ranked].sort((a, b) => b.offerCount - a.offerCount)[0];
            if (mostOffers.offerCount > 0) {
              return (
                <li className="tip">
                  <strong>{mostOffers.name}</strong> has the most offers ({mostOffers.offerCount} active coupons)
                </li>
              );
            }
            return null;
          })()}
        </ul>
      </div>
    </section>
  );
}
