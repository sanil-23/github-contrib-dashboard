const API = '/api';

export async function fetchUser(token: string) {
  const res = await fetch(`${API}/user`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.json();
}

export async function fetchContributions(token: string) {
  const res = await fetch(`${API}/contributions`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.json();
}
