export function advertisedPrices(items, state, weight, now = Date.now()) {
  const target = Number(weight);
  if (!Number.isFinite(target) || target <= 0) return [];
  const since = now - 90 * 86400000;
  return items.filter(item => item.kind === 'sell' && item.status === 'open' && item.state === state && Number(item.priceKg) > 0 && Math.abs(Number(item.weightG) - target) <= 2 && (item.createdAt?.seconds || 0) * 1000 >= since);
}
