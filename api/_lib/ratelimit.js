// Basic limit per server instance: 5 requests a minute per IP
const hits = new Map();

export function isLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((time) => now - time < 60000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}