import { useState, useEffect } from 'react';
import { GitHubUser } from '../types';
import { getUser } from '../api';
export function useAuth() {
  const [user, setUser] = useState<GitHubUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    getUser().then(setUser).catch(err => { if (err.message === 'Not authenticated') setUser(null); else setError(err.message); }).finally(() => setLoading(false));
  }, []);
  const logout = () => { window.location.reload(); };
  return { user, loading, error, logout };
}
