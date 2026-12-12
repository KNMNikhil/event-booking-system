/**
 * Post-deployment check: `npm run smoke -- https://your-app.vercel.app`
 * Registers a throwaway user, books one ticket, cancels it and confirms the seats came back.
 */
const base = process.argv[2]?.replace(/\/$/, '');
if (!base) {
  console.error('Usage: npm run smoke -- <base url>');
  process.exit(1);
}

let token;
async function call(method, path, body) {
  const response = await fetch(`${base}/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  console.log(`${response.ok ? '✓' : '✗'} ${method} ${path} → ${response.status}`);
  if (!response.ok) throw new Error(JSON.stringify(data));
  return data;
}

await call('GET', '/health');
({ token } = await call('POST', '/auth/register', {
  name: 'Smoke Test',
  email: `smoke.${Date.now()}@example.com`,
  password: 'smoke-test-passphrase',
}));
const { data: events } = await call('GET', '/events');
const event = events.find((item) => item.seatsAvailable > 0);
if (!event) throw new Error('No bookable event. Seed the database first.');

const booking = await call('POST', `/events/${event.id}/book`, { tickets: 1 });
await call('GET', '/bookings/me');
await call('POST', `/bookings/${booking.id}/cancel`);
const after = await call('GET', `/events/${event.id}`);
if (after.seatsAvailable !== event.seatsAvailable) throw new Error('Seats were not returned.');
console.log('Smoke test passed.');
