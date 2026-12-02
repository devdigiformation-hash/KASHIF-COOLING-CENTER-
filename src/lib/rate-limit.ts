const store = new Map<string, number[]>();

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const cutoff = now - windowMs;
  const timestamps = (store.get(key) ?? []).filter((t) => t > cutoff);

  if (timestamps.length >= limit) {
    store.set(key, timestamps);
    return { allowed: false, remaining: 0 };
  }

  timestamps.push(now);
  store.set(key, timestamps);
  return { allowed: true, remaining: Math.max(0, limit - timestamps.length) };
}
