import { useAuth } from './AuthContext';

export default function RoleGate({ roles, fallback = null, children }) {
  const { user } = useAuth();
  return user && roles.includes(user.role) ? children : fallback;
}
