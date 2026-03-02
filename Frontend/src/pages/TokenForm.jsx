import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

const API = "http://127.0.0.1:8000/api";

export default function TokenForm() {
  const { token } = useParams();

  const [loading, setLoading] = useState(true);
  const [info, setInfo] = useState(null);
  const [error, setError] = useState("");

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  const [result, setResult] = useState({ type: "", text: "" });

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${API}/t/${token}/`);
        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          setError(data.error || `Xatolik (status: ${res.status})`);
          return;
        }

        setInfo(data);
      } catch {
        setError("Serverga ulanish bo‘lmadi (CORS yoki server ishlamayapti)");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [token]);

  async function handleSubmit(e) {
    e.preventDefault();
    setResult({ type: "", text: "" });

    try {
      const res = await fetch(`${API}/t/${token}/submit/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          phone,
          message,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.ok) {
        setResult({ type: "ok", text: "Yuborildi ✅" });
        setFullName("");
        setPhone("");
        setMessage("");
      } else {
        setResult({
          type: "err",
          text: data.error_detail || data.error || `Xatolik (status: ${res.status})`,
        });
      }
    } catch {
      setResult({ type: "err", text: "Ulanishda xatolik" });
    }
  }

  if (loading) return <div style={{ padding: 20 }}>Yuklanmoqda...</div>;
  if (error) return <div style={{ padding: 20, color: "red" }}>{error}</div>;

  return (
    <div style={{ padding: 20, fontFamily: "Arial", maxWidth: 520 }}>
      <h2>Driver Form</h2>
      <p>
        Kampaniya: <b>{info?.campaign?.name}</b>
      </p>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 10 }}>
        <input
          placeholder="Ism-familiya"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />

        <input
          placeholder="Telefon"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />

        <textarea
          placeholder="Izoh (ixtiyoriy)"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />

        <button type="submit">Yuborish</button>

        {result.text && (
          <div style={{ color: result.type === "ok" ? "green" : "red" }}>
            {result.text}
          </div>
        )}
      </form>
    </div>
  );
}