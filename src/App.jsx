import {
  BrowserRouter,
  useLocation,
  useNavigate,
  Routes,
  Route,
  Link,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./auth_context.jsx";
import Home from "./pages/home.jsx";
import Login from "./pages/login.jsx";
import PerfilUsuario from "./pages/perfil_usuario.jsx";
import DetalleComercio from "./pages/detalle_comercio.jsx";
import EditarComercio from "./pages/editar_comercio.jsx";
import { useEffect, useState } from "react";
import { getComerciosByOwner } from "./api.js";
import AdminRoute from "./admin_route.jsx";
import AdminNuevoComercio from "./pages/admin_nuevo_comercio.jsx";

function Navbar() {
  const { usuario, logout } = useAuth();
  const [myComercioId, setMyComercioId] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    async function load() {
      setMyComercioId(null);
      if (usuario?.rol === "commerce") {
        try {
          const arr = await getComerciosByOwner(usuario.id);
          if (arr.length) setMyComercioId(arr[0].id);
        } catch {}
      }
    }
    load();
  }, [usuario]);

  const isLoginPage = location.pathname === "/login";

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-emerald-200 shadow-sm w-full fixed top-0 left-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
        <Link
          to="/"
          className="text-2xl font-extrabold tracking-tight text-emerald-700 hover:text-emerald-800 transition"
        >
          Trabajo final
        </Link>

        {!isLoginPage && (
          <nav className="flex items-center gap-5 text-sm">
            <Link to="/" className="hover:text-emerald-700 transition">
              Home
            </Link>

            {usuario ? (
              <>
                <span className="text-gray-500">
                  {usuario.nombre} ({usuario.rol})
                </span>

                {usuario.rol === "registrado" && (
                  <Link
                    to="/perfil"
                    className="hover:text-emerald-700 transition"
                  >
                    Mi perfil
                  </Link>
                )}

                {usuario.rol === "commerce" && myComercioId && (
                  <Link
                    to={`/editar-comercio/${myComercioId}`}
                    className="hover:text-emerald-700 transition"
                  >
                    Editar comercio
                  </Link>
                )}

                {usuario?.rol === "admin" && (
                  <Link
                    to="/admin/nuevo-comercio"
                    className="hover:text-emerald-700 transition"
                  >
                    Nuevo comercio
                  </Link>
                )}

                <button
                  onClick={handleLogout}
                  className="btn border-gray-300 hover:bg-emerald-50 transition"
                >
                  Salir
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="btn bg-emerald-600 text-white hover:bg-emerald-700 transition"
              >
                Entrar
              </Link>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-gradient-to-br from-emerald-100 via-teal-100 to-emerald-200">
          <div className="max-w-6xl mx-auto p-6">
            <Navbar />
            <main className="mt-6">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/comercios/:id" element={<DetalleComercio />} />
                <Route path="/login" element={<Login />} />
                <Route path="/perfil" element={<PerfilUsuario />} />
                <Route
                  path="/editar-comercio/:id"
                  element={<EditarComercio />}
                />
                <Route
                  path="/admin/nuevo-comercio"
                  element={
                    <AdminRoute>
                      <AdminNuevoComercio />
                    </AdminRoute>
                  }
                />
              </Routes>
            </main>
          </div>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
