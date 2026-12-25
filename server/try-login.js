// Quick check: run "node try-login.js" while the server is running
async function post(url, body) {
  const res = await fetch('http://localhost:4000' + url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  console.log(res.status, await res.json());
}

async function main() {
  const user = { name: 'Test', email: 'test@example.com', password: 'secret123' };
  await post('/auth/register', user);
  await post('/auth/login', user);
}
main();
