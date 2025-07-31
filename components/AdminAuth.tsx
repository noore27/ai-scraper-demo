import { useState, useEffect } from "react";

export default function AdminAuth({ children }: { children: React.ReactNode }) {
  const [ok, setOk] = useState<boolean | null>(null);
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");

  // Giriş olup olmadığını (cookie üzerinden) kontrol et
  useEffect(() => {
    fetch("/api/admin-auth")
      .then((res) => res.json())
      .then((data) => {
        setOk(data.ok);
      });
  }, []);

  // Giriş işlemi (cookie server tarafında set edilir)
  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admin-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pass }),
    });
    if (res.ok) {
      setOk(true);
      setPass("");
    } else {
      setError("Wrong password!");
    }
  }

  if (ok === null) return <div>Loading...</div>;
  if (!ok) {
    return (
      <div style={{
        maxWidth: 340, margin: "80px auto", background: "#fff", borderRadius: 14, boxShadow: "0 6px 32px rgba(30,38,62,0.07)", padding: 32
      }}>
        <h2 style={{ marginBottom: 24 }}>Admin Login</h2>
        <form onSubmit={handleLogin}>
          <input
            type="password"
            placeholder="Admin password"
            value={pass}
            onChange={e => setPass(e.target.value)}
            style={{
              width: "100%", padding: 12, border: "1px solid #d6d6d6", borderRadius: 6, fontSize: "1rem"
            }}
          />
          <button
            type="submit"
            style={{
              width: "100%", marginTop: 18, padding: 11, background: "#378be6", color: "#fff", border: "none", borderRadius: 7, fontWeight: 600
            }}
          >Login</button>
          {error && <div style={{ color: "#e53935", marginTop: 16 }}>{error}</div>}
        </form>
      </div>
    );
  }
  return <>{children}</>;
}
