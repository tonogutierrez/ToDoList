import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import Icon from "../components/Icon";

// One screen for both login and register: "mode" switches between them.
export default function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isLogin = mode === "login";

  // One handler for every input, using the input's "name" attribute.
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  function switchMode(next) {
    setMode(next);
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault(); // stop the browser from reloading the page
    setError("");
    setLoading(true);
    try {
      if (isLogin) await login(form.email, form.password);
      else await register(form.name.trim(), form.email.trim(), form.password);
      // On success AuthContext sets the user and App shows TodosPage.
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <div className="auth-screen">
      <section className="auth-hero">
        <div className="brand brand-lg">
          <span className="brand-logo"><Icon name="lock" size={26} /></span>
          LockedIn
        </div>
        <h1>Enfócate en lo que importa.</h1>
        <p>Organiza tus tareas, márcalas como hechas y mantén el ritmo todos los días.</p>
      </section>

      <section className="card auth-card">
        <div className="tabs" role="tablist">
          <button type="button" className={isLogin ? "tab active" : "tab"} onClick={() => switchMode("login")}>
            Iniciar sesión
          </button>
          <button type="button" className={!isLogin ? "tab active" : "tab"} onClick={() => switchMode("register")}>
            Crear cuenta
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form">
          {!isLogin && (
            <label className="field">
              <span>Nombre</span>
              <input name="name" value={form.name} onChange={handleChange} placeholder="Tu nombre"
                required maxLength={100} autoComplete="name" />
            </label>
          )}
          <label className="field">
            <span>Email</span>
            <input name="email" type="email" value={form.email} onChange={handleChange}
              placeholder="tu@email.com" required autoComplete="email" />
          </label>
          <label className="field">
            <span>Contraseña</span>
            <div className="input-with-button">
              <input name="password" type={showPassword ? "text" : "password"} value={form.password}
                onChange={handleChange} placeholder={isLogin ? "Tu contraseña" : "Mínimo 8 caracteres"}
                required minLength={isLogin ? undefined : 8}
                autoComplete={isLogin ? "current-password" : "new-password"} />
              <button type="button" className="icon-btn" onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}>
                <Icon name={showPassword ? "eyeOff" : "eye"} size={18} />
              </button>
            </div>
          </label>

          {error && <p className="form-error"><Icon name="alert" size={16} /> {error}</p>}

          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? "Un momento..." : isLogin ? "Entrar" : "Crear cuenta"}
          </button>
        </form>
      </section>
    </div>
  );
}
