import { createContext, useContext, useEffect, useState } from "react";
import { login as apiLogin } from "./api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);

  useEffect(() => {
    const raw = localStorage.getItem("session_user");
    if (raw) {
      try {
        setUsuario(JSON.parse(raw));
      } catch (_) {}
    }
  }, []);

  async function login(email, contrasena) {
    const found = await apiLogin(email, contrasena);
    if (!found) {
      throw new Error("Credenciales no validas");
    }
    setUsuario(found);
    localStorage.setItem("session_user", JSON.stringify(found));
  }

  function logout() {
    setUsuario(null);
    localStorage.removeItem("session_user");
  }

  return (
    <AuthContext.Provider value={{ usuario, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}