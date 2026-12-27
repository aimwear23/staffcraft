const store = new Map();

export async function cached(key, seconds, make) {
  const hit = store.get(key);
  if (hit && hit.until > Date.now()) return hit.value;
  const value = await make();
  store.set(key, { value, until: Date.now() + seconds * 1000 });
  return value;
}
