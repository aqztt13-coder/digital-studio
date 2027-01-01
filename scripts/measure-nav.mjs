const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const ROUTES = ['/', '/projects', '/services', '/contact', '/admin/login'];

async function measureRoute(route) {
  const url = `${BASE_URL}${route}`;
  const start = performance.now();
  const res = await fetch(url, { redirect: 'manual' });
  await res.text();
  const durationMs = Math.round((performance.now() - start) * 10) / 10;
  return {
    route,
    status: res.status,
    cache: res.headers.get('x-nextjs-cache') || res.headers.get('cache-control') || 'n/a',
    durationMs,
  };
}

async function run() {
  console.log(`\nMeasuring navigation response times against ${BASE_URL}\n`);
  console.log('--- Pass 1 (Cold / Initial Request) ---');
  for (const route of ROUTES) {
    const r = await measureRoute(route);
    console.log(`${r.route.padEnd(16)} | status: ${r.status} | ${String(r.durationMs).padStart(6)} ms | cache: ${r.cache}`);
  }

  console.log('\n--- Pass 2 (Warm / Repeated Navigation) ---');
  for (const route of ROUTES) {
    const r = await measureRoute(route);
    console.log(`${r.route.padEnd(16)} | status: ${r.status} | ${String(r.durationMs).padStart(6)} ms | cache: ${r.cache}`);
  }
}

run().catch((err) => {
  console.error('Measurement failed:', err.message);
  process.exit(1);
});