import { Navigate } from "react-router-dom";
import { useAuth } from "./auth_context.jsx";

export default function AdminRoute({ children }) {
  const { usuario } = useAuth();
  if (!usuario || usuario.rol !== "admin") return <Navigate to="/" replace />;
  return children;
}