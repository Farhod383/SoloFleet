import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API = "http://127.0.0.1:8000/api";

const INTELLIAPP_OPTIONS = [
  { label: "ABC", url: "https://intelliapp.tenstreet.com/?carrier=ABC" },
  { label: "FASTWAY", url: "https://intelliapp.tenstreet.com/?carrier=FASTWAY" },
  { label: "UZBTRANS", url: "https://intelliapp.tenstreet.com/?carrier=UZBTRANS" },
];

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  // modal state
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [intelliappUrl, setIntelliappUrl] = useState(INTELLIAPP_OPTIONS[0].url);
  const [saving, setSaving] = useState(false);

  async function loadCampaigns() {
    setLoading(true);
    const res = await fetch(`${API}/campaigns/`);
    const data = await res.json();
    setCampaigns(data.campaigns || []);
    setLoading(false);
  }

  useEffect(() => {
    loadCampaigns();
  }, []);

  async function createCampaign() {
    try {
      setSaving(true);

      const linksText = INTELLIAPP_OPTIONS.map((x) => x.url).join("\n");

      const res = await fetch(`${API}/campaigns/create/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          recipient_email: recipientEmail.trim(),
          links_text: linksText,
          intelliapp_url: intelliappUrl,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.ok) {
        alert(data.error || `Xatolik (status: ${res.status})`);
        return;
      }

      setOpen(false);
      setName("");
      setRecipientEmail("");
      setIntelliappUrl(INTELLIAPP_OPTIONS[0].url);

      await loadCampaigns();
    } finally {
      setSaving(false);
    }
  }

  const selectedIntelli = selected?.intelliapp_url;

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h1 style={styles.title}>SoloFleet</h1>

        <button style={styles.addBtn} onClick={() => setOpen(true)}>
          + Kampaniya qo‘shish
        </button>
      </div>

      <div style={styles.container}>
        {/* LEFT */}
        <div style={styles.left}>
          <div style={styles.card}>
            <div style={styles.cardTitle}>Kampaniyalar</div>

            {loading && <p>Yuklanmoqda...</p>}
            {!loading && campaigns.length === 0 && <p>Hozircha kampaniya yo‘q</p>}

            {campaigns.map((c) => (
              <div key={c.id} style={styles.row} onClick={() => setSelected(c)}>
                <div>
                  <div style={styles.name}>{c.name}</div>
                  <div style={styles.slug}>{c.slug}</div>
                </div>

                <Link to={`/campaign/${c.slug}`} style={styles.openBtn}>
                  Ochish
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT */}
        <div style={styles.right}>
          <div style={styles.card}>
            <div style={styles.cardTitle}>Kampaniya ma'lumotlari</div>

            {!selected ? (
              <div style={styles.muted}>Chapdan kampaniyani tanlang</div>
            ) : (
              <div style={{ display: "grid", gap: 12 }}>
                <div>
                  <div style={styles.muted}>Nomi</div>
                  <div style={styles.bold}>{selected.name}</div>
                </div>

                <div>
                  <div style={styles.muted}>Slug</div>
                  <div style={{ color: "#9aa7ff" }}>{selected.slug}</div>
                </div>

                <div>
                  <div style={styles.muted}>Email</div>
                  <div style={styles.bold}>{selected.recipient_email}</div>
                </div>

                <div>
                  <div style={styles.muted}>IntelliApp</div>

                  {selectedIntelli ? (
                    <a href={selectedIntelli} target="_blank" rel="noreferrer" style={styles.linkBtn}>
                      Ochish (tanlangan)
                    </a>
                  ) : (
                    <div style={styles.muted}>Bu kampaniyada IntelliApp tanlanmagan</div>
                  )}
                </div>

                <Link to={`/campaign/${selected.slug}`} style={styles.primaryBtn}>
                  Kampaniyani ochish
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODAL */}
      {open && (
        <div style={styles.modalBackdrop} onClick={() => setOpen(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalTitle}>Yangi kampaniya</div>

            <label style={styles.label}>
              Kampaniya nomi
              <input style={styles.input} value={name} onChange={(e) => setName(e.target.value)} />
            </label>

            <label style={styles.label}>
              Recipient email
              <input
                style={styles.input}
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="hr@company.com"
              />
            </label>

            <label style={styles.label}>
              IntelliApp tanlash
              <select style={styles.input} value={intelliappUrl} onChange={(e) => setIntelliappUrl(e.target.value)}>
                {INTELLIAPP_OPTIONS.map((o) => (
                  <option key={o.url} value={o.url}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>

            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 10 }}>
              <button style={styles.openBtn} onClick={() => setOpen(false)}>
                Bekor
              </button>

              <button
                style={styles.addBtn}
                disabled={saving || !name.trim() || !recipientEmail.trim()}
                onClick={createCampaign}
              >
                {saving ? "Saqlanyapti..." : "Qo‘shish"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ===== STYLES ===== */
const styles = {
  page: {
    background: "#0b0f1a",
    minHeight: "100vh",
    color: "white",
    padding: 20,
    fontFamily: "Arial",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },

  title: {
    fontSize: 32,
    fontWeight: 900,
  },

  addBtn: {
    background: "#5865f2",
    color: "white",
    border: "none",
    padding: "10px 16px",
    borderRadius: 10,
    cursor: "pointer",
    fontWeight: 700,
  },

  container: {
    display: "flex",
    gap: 20,
  },

  left: { flex: 1 },
  right: { flex: 1 },

  card: {
    background: "#121a2b",
    padding: 20,
    borderRadius: 16,
    border: "1px solid #1f2a44",
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: 700,
    marginBottom: 10,
  },

  row: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    border: "1px solid #1f2a44",
    borderRadius: 10,
    marginTop: 10,
    cursor: "pointer",
    background: "#0f1526",
  },

  name: { fontWeight: 700 },
  slug: { fontSize: 12, color: "#9aa7ff" },

  openBtn: {
    background: "#2a3558",
    padding: "8px 12px",
    borderRadius: 10,
    color: "white",
    textDecoration: "none",
    border: "1px solid #3b4a78",
    cursor: "pointer",
    fontWeight: 700,
  },

  primaryBtn: {
    background: "#5865f2",
    padding: "10px",
    borderRadius: 10,
    textAlign: "center",
    color: "white",
    textDecoration: "none",
    fontWeight: 800,
  },

  linkBtn: {
    display: "block",
    background: "#1f2a44",
    padding: 10,
    borderRadius: 10,
    color: "white",
    textDecoration: "none",
    border: "1px solid #2a3558",
    fontWeight: 700,
  },

  muted: { color: "#8a97b5", fontSize: 14 },
  bold: { fontWeight: 800 },

  modalBackdrop: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,.65)",
    display: "grid",
    placeItems: "center",
    padding: 16,
  },
  modal: {
    width: "min(520px, 100%)",
    background: "#121a2b",
    border: "1px solid #1f2a44",
    borderRadius: 16,
    padding: 16,
  },
  modalTitle: { fontSize: 18, fontWeight: 900, marginBottom: 12 },
  label: { display: "grid", gap: 6, marginTop: 10, color: "#cdd6ff" },
  input: {
    padding: "10px 12px",
    borderRadius: 10,
    border: "1px solid #1f2a44",
    background: "#0f1526",
    color: "white",
    outline: "none",
  },
};