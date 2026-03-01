import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE = "http://127.0.0.1:8000/api";

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    async function loadCampaigns() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${API_BASE}/campaigns/`);
        if (!res.ok) throw new Error("Backenddan javob kelmadi");

        const data = await res.json();
        setCampaigns(data.campaigns || []);
      } catch (e) {
        setError(e.message || "Xatolik");
      } finally {
        setLoading(false);
      }
    }

    loadCampaigns();
  }, []);

  return (
    <div style={{ padding: 20, fontFamily: "Arial" }}>
      <h1>SoloFleet</h1>

      <h2>Kampaniyalar</h2>

      {loading && <p>Yuklanmoqda...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {!loading && !error && campaigns.length === 0 && (
        <p>Hozircha kampaniya yo‘q.</p>
      )}

      <ul style={{ paddingLeft: 18 }}>
        {campaigns.map((c) => (
          <li key={c.id} style={{ marginBottom: 10 }}>
            <b>{c.name}</b> — <code>{c.slug}</code>{" "}
            <button
              style={{ marginLeft: 10 }}
              onClick={() => navigate(`/form/${c.slug}`)}
            >
              Tanlash
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}