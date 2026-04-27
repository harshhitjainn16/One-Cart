import { GROCERY_CATALOG } from './mockData';

// Simulate network delay
const simulateDelay = (min = 200, max = 600) =>
  new Promise((resolve) => setTimeout(resolve, Math.random() * (max - min) + min));

/**
 * Fuzzy search items in the catalog
 */
export async function searchItems(query, category = 'All') {
  await simulateDelay(150, 400);

  const q = query.toLowerCase().trim();

  let results = GROCERY_CATALOG;

  if (category && category !== 'All') {
    results = results.filter((item) => item.category === category);
  }

  if (q) {
    results = results.filter((item) => {
      const searchable = `${item.name} ${item.variant} ${item.category}`.toLowerCase();
      // Simple fuzzy: check if all characters of query appear in order
      let idx = 0;
      for (const char of q) {
        idx = searchable.indexOf(char, idx);
        if (idx === -1) return false;
        idx++;
      }
      return true;
    });
  }

  return results;
}

/**
 * Get pricing data for a specific item
 */
export async function getItemPricing(itemId) {
  await simulateDelay();
  const item = GROCERY_CATALOG.find((i) => i.id === itemId);
  if (!item) return null;
  return item;
}

/**
 * Get pricing data for multiple items (batch)
 */
export async function getBulkPricing(itemIds) {
  await simulateDelay(300, 800);
  return itemIds
    .map((id) => GROCERY_CATALOG.find((i) => i.id === id))
    .filter(Boolean);
}

/**
 * Get all categories
 */
export async function getCategories() {
  await simulateDelay(100, 200);
  const cats = new Set(GROCERY_CATALOG.map((item) => item.category));
  return ['All', ...cats];
}
