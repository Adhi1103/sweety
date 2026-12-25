const URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

// One place for all server calls
export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token');
  const res = await fetch(URL + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  }).catch(() => {
    throw new Error('Cannot reach the server. Is it running?');
  });

  if (res.status === 204) return null;
  const data = await res.json();
  if (!res.ok) {
    // Login expired: go back to the login screen
    if (res.status === 401 && token) {
      localStorage.clear();
      window.location.reload();
    }
    throw new Error(data.error);
  }
  return data;
}
