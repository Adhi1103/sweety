// Run "node try-readings.js" while the server is running
const URL = 'http://localhost:4000';

async function call(method, path, body, token) {
  const res = await fetch(URL + path, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: body && JSON.stringify(body),
  });
  const data = res.status === 204 ? null : await res.json();
  console.log(method, path, res.status, data?.token ? 'logged in' : data);
  return data;
}

async function main() {
  const { token } = await call('POST', '/auth/login', { email: 'test@example.com', password: 'secret123' });
  const reading = { date: '2026-12-01', slot: 'after_lunch', value: 140 };
  const saved = await call('POST', '/readings', reading, token);
  await call('POST', '/readings', reading, token); // should fail: duplicate
  await call('POST', '/readings', { ...reading, value: 20 }, token); // should fail: too low
  await call('PUT', `/readings/${saved.id}`, { ...reading, value: 150 }, token);
  await call('GET', '/readings', undefined, token);
  await call('DELETE', `/readings/${saved.id}`, undefined, token);
}
main();
