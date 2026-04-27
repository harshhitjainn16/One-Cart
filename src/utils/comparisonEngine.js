import { PLATFORMS } from '../data/mockData';

/**
 * Find the cheapest platform for a single item
 */
export function findCheapestPerItem(item) {
  let cheapest = null;
  let minPrice = Infinity;

  for (const platform of PLATFORMS) {
    const data = item.platforms[platform.id];
    if (data && data.available && data.price < minPrice) {
      minPrice = data.price;
      cheapest = platform.id;
    }
  }
  return { platformId: cheapest, price: minPrice };
}

/**
 * Find the most expensive platform for a single item
 */
export function findMostExpensivePerItem(item) {
  let expensive = null;
  let maxPrice = -Infinity;

  for (const platform of PLATFORMS) {
    const data = item.platforms[platform.id];
    if (data && data.available && data.price > maxPrice) {
      maxPrice = data.price;
      expensive = platform.id;
    }
  }
  return { platformId: expensive, price: maxPrice };
}

/**
 * Compute total cart cost per platform
 */
export function computePlatformTotals(cartItems, catalogItems) {
  const totals = {};
  const availability = {};
  const deliveryAvg = {};

  for (const platform of PLATFORMS) {
    totals[platform.id] = 0;
    availability[platform.id] = { available: 0, total: cartItems.length };
    deliveryAvg[platform.id] = [];
  }

  for (const cartItem of cartItems) {
    const catalogItem = catalogItems.find((c) => c.id === cartItem.id);
    if (!catalogItem) continue;

    for (const platform of PLATFORMS) {
      const data = catalogItem.platforms[platform.id];
      if (data && data.available) {
        totals[platform.id] += data.price * (cartItem.quantity || 1);
        availability[platform.id].available++;
        deliveryAvg[platform.id].push(data.delivery);
      }
    }
  }

  const results = PLATFORMS.map((platform) => {
    const deliveries = deliveryAvg[platform.id];
    const avgDelivery = deliveries.length > 0
      ? Math.round(deliveries.reduce((a, b) => a + b, 0) / deliveries.length)
      : null;

    return {
      ...platform,
      total: totals[platform.id],
      availableCount: availability[platform.id].available,
      totalItems: availability[platform.id].total,
      allAvailable: availability[platform.id].available === availability[platform.id].total,
      avgDelivery,
      offerCount: countOffers(cartItems, catalogItems, platform.id),
    };
  });

  return results;
}

/**
 * Count offers for a platform across cart items
 */
function countOffers(cartItems, catalogItems, platformId) {
  let count = 0;
  for (const cartItem of cartItems) {
    const catalogItem = catalogItems.find((c) => c.id === cartItem.id);
    if (!catalogItem) continue;
    const data = catalogItem.platforms[platformId];
    if (data && data.available && data.offer) count++;
  }
  return count;
}

/**
 * Find the best overall platform using weighted scoring
 */
export function findBestOverallPlatform(platformTotals) {
  if (!platformTotals || platformTotals.length === 0) return null;

  const withAllItems = platformTotals.filter((p) => p.allAvailable);
  const candidates = withAllItems.length > 0 ? withAllItems : platformTotals;

  const maxTotal = Math.max(...candidates.map((p) => p.total || 1));
  const maxDelivery = Math.max(...candidates.map((p) => p.avgDelivery || 1));
  const maxOffers = Math.max(...candidates.map((p) => p.offerCount || 1));

  const scored = candidates.map((p) => {
    const costScore = 1 - (p.total / maxTotal);
    const deliveryScore = 1 - ((p.avgDelivery || maxDelivery) / maxDelivery);
    const offerScore = (p.offerCount || 0) / (maxOffers || 1);
    const availPenalty = p.allAvailable ? 0 : 0.3;

    const score = (costScore * 0.6) + (deliveryScore * 0.2) + (offerScore * 0.2) - availPenalty;

    return { ...p, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0];
}

/**
 * Rank all platforms by score
 */
export function rankPlatforms(platformTotals) {
  if (!platformTotals || platformTotals.length === 0) return [];

  const maxTotal = Math.max(...platformTotals.map((p) => p.total || 1));
  const maxDelivery = Math.max(...platformTotals.map((p) => p.avgDelivery || 1));
  const maxOffers = Math.max(...platformTotals.map((p) => p.offerCount || 1));

  return platformTotals
    .map((p) => {
      const costScore = 1 - (p.total / maxTotal);
      const deliveryScore = 1 - ((p.avgDelivery || maxDelivery) / maxDelivery);
      const offerScore = (p.offerCount || 0) / (maxOffers || 1);
      const availPenalty = p.allAvailable ? 0 : 0.3;
      const score = (costScore * 0.6) + (deliveryScore * 0.2) + (offerScore * 0.2) - availPenalty;
      return { ...p, score };
    })
    .sort((a, b) => b.score - a.score);
}

/**
 * Compute savings vs most expensive platform
 */
export function computeSavings(platformTotals) {
  if (!platformTotals || platformTotals.length === 0) return 0;
  const totals = platformTotals.map((p) => p.total);
  return Math.max(...totals) - Math.min(...totals);
}
