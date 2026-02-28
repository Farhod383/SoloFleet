import { useEffect, useState } from "react";

const API_BASE = "http://127.0.0.1:8000/api";

export default function App() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

      <ul>
        {campaigns.map((c) => (
          <li key={c.id}>
            <b>{c.name}</b> — <code>{c.slug}</code>
          </li>
        ))}
      </ul>
    </div>
  );
}