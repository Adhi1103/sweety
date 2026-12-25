// Run "node try-reports.js" while the server is running
const URL = 'http://localhost:4000';

async function call(method, path, body, token) {
  const res = await fetch(URL + path, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: body && JSON.stringify(body),
  });
  return res.status === 204 ? null : res.json();
}

async function main() {
  const { token } = await call('POST', '/auth/login', { email: 'test@example.com', password: 'secret123' });
  const samples = [
    { date: '2026-12-10', slot: 'fasting', value: 100 },
    { date: '2026-12-10', slot: 'after_lunch', value: 151 },
    { date: '2026-11-20', slot: 'after_dinner', value: 180 },
  ];
  const saved = [];
  for (const s of samples) saved.push(await call('POST', '/readings', s, token));

  console.dir(await call('GET', '/reports?date=2026-12-10', undefined, token), { depth: null });

  for (const r of saved) if (r.id) await call('DELETE', `/readings/${r.id}`, undefined, token);
}
main();
