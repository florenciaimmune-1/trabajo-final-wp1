import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth_context.jsx";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();

  const [email, setEmail] = useState("admin@comercios.com");
  const [contrasena, setContrasena] = useState("admin123");
  const [msg, setMsg] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setMsg("");
    try {
      await login(email.trim(), contrasena.trim());
      nav("/");
    } catch (err) {
      setMsg("Email o contrasena incorrectos");
    }
  }

  return (
    <div className="flex items-center justify-center min-h-[80vh]">
      <div className="card max-w-md w-full">
        <h2 className="text-2xl font-bold text-emerald-800 mb-3 text-center">iniciar sesion</h2>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="label">Email</label>
            <input className="input" value={email} onChange={e=>setEmail(e.target.value)} />
          </div>
          <div>
            <label className="label">Contrasena</label>
            <input className="input" type="password" value={contrasena} onChange={e=>setContrasena(e.target.value)} />
          </div>
          <button type="submit" className="btn bg-emerald-600 hover:bg-emerald-700 text-white w-full">
            Entrar
          </button>
        </form>

        {msg && <div className="mt-3 text-center text-red-600 text-sm">{msg}</div>}

        <p className="text-gray-500 text-sm mt-4">
          <br />admin@comercios.com / admin123 (admin)
          <br />pepa@panaderia.com / pepa123 (commerce)
          <br />juanperez@gmail.com / juan123 (registrado)
        </p>
      </div>
    </div>
  );
}
