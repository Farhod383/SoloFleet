import { useState } from "react";
import { Link, useParams } from "react-router-dom";

const API_BASE = "http://127.0.0.1:8000/api";

export default function Form() {
  const { slug } = useParams();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState({ type: "", text: "" });

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setResult({ type: "", text: "" });

    try {
      const res = await fetch(`${API_BASE}/submit/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          campaign_slug: slug,
          full_name: fullName,
          phone,
          message,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.ok) {
        setResult({ type: "success", text: "Yuborildi ✅" });
        setFullName("");
        setPhone("");
        setMessage("");
      } else {
        setResult({
          type: "error",
          text: data.error || `Backend rad etdi (status: ${res.status})`,
        });
      }
    } catch {
      setResult({ type: "error", text: "Ulanishda xatolik (CORS/Server) ❌" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <div className="topbar">
        <Link className="link" to="/">← Kampaniyalarga qaytish</Link>
      </div>

      <div className="card">
        <h1 className="title">Driver Form</h1>
        <p className="muted">
          Kampaniya: <span className="badge">{slug}</span>
        </p>

        <form className="form" onSubmit={handleSubmit}>
          <label className="label">
            Ism-familiya
            <input
              className="input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Masalan: Ali Valiyev"
              required
            />
          </label>

          <label className="label">
            Telefon
            <input
              className="input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+998 90 123 45 67"
              required
            />
          </label>

          <label className="label">
            Izoh (ixtiyoriy)
            <textarea
              className="textarea"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Masalan: bugun 18:00 da chiqaman"
              rows={4}
            />
          </label>

          <button className="btn" type="submit" disabled={loading}>
            {loading ? "Yuborilyapti..." : "Yuborish"}
          </button>

          {result.text && (
            <div className={result.type === "success" ? "alert ok" : "alert err"}>
              {result.text}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}