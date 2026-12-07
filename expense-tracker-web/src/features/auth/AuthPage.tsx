import { useState, type FormEvent } from "react";
import { api, setToken } from "../../api/api";

type Props = { onLogin: () => void };

export default function AuthPage({ onLogin }: Props) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const data = await api<{ token: string }>(`/api/auth/${mode}`, {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setToken(data.token);
      onLogin();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Errore sconosciuto");
    }
  }

  return (
    <div className="auth-wrap">
      <form className="card auth-card" onSubmit={handleSubmit}>
        <h1>Expense Tracker</h1>
        <h2>{mode === "login" ? "Accedi" : "Registrati"}</h2>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password (min. 8 caratteri)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">
          {mode === "login" ? "Accedi" : "Crea account"}
        </button>
        {error && <p className="error">{error}</p>}
        <button
          type="button"
          className="link"
          onClick={() => setMode(mode === "login" ? "register" : "login")}
        >
          {mode === "login"
            ? "Non hai un account? Registrati"
            : "Hai già un account? Accedi"}
        </button>
        {mode === "login" && (
          <button
            type="button"
            className="link"
            onClick={() => {
              setEmail("demo@demo.it");
              setPassword("demo1234");
            }}
          >
            Usa l'account demo
          </button>
        )}
      </form>
    </div>
  );
}