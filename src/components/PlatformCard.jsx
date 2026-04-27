import { formatCurrency, formatDelivery } from '../utils/helpers';

export default function PlatformCard({ platform, rank, isBest }) {
  return (
    <div
      className={`platform-card ${isBest ? 'platform-card-best' : ''}`}
      style={{ '--platform-color': platform.color, '--platform-bg': platform.bgColor }}
    >
      {isBest && <div className="best-ribbon">🏆 Best Choice</div>}
      {rank && <span className="platform-rank">#{rank}</span>}

      <div className="platform-card-header">
        <span className="platform-card-icon">{platform.icon}</span>
        <div>
          <h3 className="platform-card-name">{platform.name}</h3>
          <span className="platform-card-tagline">{platform.tagline}</span>
        </div>
      </div>

      <div className="platform-card-stats">
        <div className="stat">
          <span className="stat-label">Total Cost</span>
          <span className="stat-value stat-price">{formatCurrency(platform.total)}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Avg. Delivery</span>
          <span className="stat-value">{formatDelivery(platform.avgDelivery)}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Items Available</span>
          <span className="stat-value">
            {platform.availableCount}/{platform.totalItems}
            {platform.allAvailable && ' ✅'}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">Active Offers</span>
          <span className="stat-value">{platform.offerCount} 🎫</span>
        </div>
      </div>

      {!platform.allAvailable && (
        <div className="platform-card-warning">
          ⚠️ {platform.totalItems - platform.availableCount} item(s) not available
        </div>
      )}
    </div>
  );
}
