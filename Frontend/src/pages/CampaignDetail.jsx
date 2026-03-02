import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

const API = "http://127.0.0.1:8000/api";

export default function CampaignDetail() {
  const { slug } = useParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        setErr("");
        const res = await fetch(`${API}/campaigns/${slug}/submissions/`);
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Submissions olinmadi");
        setItems(data.submissions || []);
      } catch (e) {
        setErr(e.message || "Xatolik");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [slug]);

  return (
    <div style={{ padding: 20, color: "#e8e8e8" }}>
      <Link to="/" style={{ color: "#9aa7ff" }}>← Orqaga</Link>
      <h2 style={{ marginTop: 10 }}>Kampaniya: {slug}</h2>
      <p style={{ color: "#b7bed3" }}>Bu yerda driver yuborgan applicationlar (submissionlar) turadi.</p>

      {loading && <div>Yuklanmoqda...</div>}
      {err && <div style={{ color: "salmon" }}>{err}</div>}

      {!loading && !err && items.length === 0 && (
        <div style={{ color: "#b7bed3" }}>Hozircha application yo‘q.</div>
      )}

      <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
        {items.map((x) => (
          <div key={x.id} style={{ border: "1px solid #27304a", borderRadius: 12, padding: 12 }}>
            <b>{x.full_name}</b> — {x.phone}
            <div style={{ color: "#b7bed3", marginTop: 6 }}>{x.message || "-"}</div>
            <div style={{ color: "#9aa7ff", fontSize: 12, marginTop: 6 }}>{x.created_at}</div>
          </div>
        ))}
      </div>
    </div>
  );
}