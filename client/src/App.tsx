import { useAuth } from './hooks/useAuth';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import LoadingSpinner from './components/LoadingSpinner';
export default function App() {
  const { user, loading, error } = useAuth();
  if (loading) return <LoadingSpinner />;
  if (error) return <div className="text-red-400 text-center mt-20">{error}</div>;
  if (!user) return <Login />;
  return <Dashboard user={user} onLogout={() => window.location.reload()} />;
}
