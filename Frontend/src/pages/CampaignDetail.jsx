import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

const API = "http://127.0.0.1:8000/api";

export default function CampaignDetail() {
  const { slug } = useParams();

  const [campaign, setCampaign] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const [creatingLink, setCreatingLink] = useState(false);
  const [driverNote, setDriverNote] = useState("");
  const [generatedToken, setGeneratedToken] = useState("");
  const [copied, setCopied] = useState(false);

  async function loadCampaign() {
    try {
      setLoading(true);
      setErr("");

      const res = await fetch(`${API}/campaigns/${slug}/submissions/`);
      const data = await res.json().catch(() => ({}));

      if (!res.ok) throw new Error(data.error || "Ma'lumot olinmadi");

      setCampaign(data.campaign || null);
      setItems(data.submissions || []);
    } catch (e) {
      setErr(e.message || "Xatolik");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCampaign();
  }, [slug]);

  async function createDriverLink() {
    try {
      setCreatingLink(true);
      setCopied(false);

      const res = await fetch(`${API}/tokens/create/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          campaign_slug: slug,
          driver_note: driverNote.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.ok) {
        alert(data.error || `Xatolik (${res.status})`);
        return;
      }

      setGeneratedToken(data.token || "");
    } catch {
      alert("Driver link yaratishda xatolik");
    } finally {
      setCreatingLink(false);
    }
  }

  async function copyLink() {
    if (!generatedToken) return;

    const fullLink = `${window.location.origin}/t/${generatedToken}`;

    try {
      await navigator.clipboard.writeText(fullLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      alert("Linkni copy qilib bo‘lmadi");
    }
  }

  const generatedLink = generatedToken
    ? `${window.location.origin}/t/${generatedToken}`
    : "";

  return (
    <div style={styles.page}>
      <Link to="/" style={styles.backLink}>
        ← Kampaniyalarga qaytish
      </Link>

      <div style={styles.layout}>
        {/* TOP CARD */}
        <div style={styles.card}>
          <div style={styles.headerRow}>
            <div>
              <div style={styles.title}>Kampaniya: {slug}</div>
              {campaign && (
                <div style={styles.subInfo}>
                  <div>
                    <span style={styles.muted}>Recipient:</span>{" "}
                    <b>{campaign.recipient_email}</b>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div style={styles.divider} />

          <div style={styles.sectionTitle}>Driver Form Link</div>

          <div style={styles.formGrid}>
            <label style={styles.label}>
              Driver note (ixtiyoriy)
              <input
                style={styles.input}
                value={driverNote}
                onChange={(e) => setDriverNote(e.target.value)}
                placeholder="Masalan: Ali / Truck-1"
              />
            </label>

            <button
              style={styles.primaryBtn}
              onClick={createDriverLink}
              disabled={creatingLink}
            >
              {creatingLink ? "Yaratilyapti..." : "Driver link yaratish"}
            </button>
          </div>

          {generatedLink && (
            <div style={styles.generatedBox}>
              <div style={styles.muted}>Driverga yuboriladigan link:</div>

              <div style={styles.linkLine}>
                <input style={styles.linkInput} value={generatedLink} readOnly />
                <button style={styles.copyBtn} onClick={copyLink}>
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* SUBMISSIONS */}
        <div style={styles.card}>
          <div style={styles.sectionTitle}>Applications</div>

          {loading && <div style={styles.muted}>Yuklanmoqda...</div>}
          {err && <div style={styles.errorText}>{err}</div>}

          {!loading && !err && items.length === 0 && (
            <div style={styles.muted}>Hozircha application yo‘q.</div>
          )}

          <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
            {items.map((x) => (
              <div key={x.id} style={styles.appCard}>
                <div style={styles.appTop}>
                  <div>
                    <b>{x.full_name}</b> — {x.phone}
                  </div>

                  <div
                    style={{
                      color: x.email_sent ? "#7CFF9B" : "#ffb4ad",
                      fontWeight: 800,
                    }}
                  >
                    {x.email_sent ? "Email sent" : "Email not sent"}
                  </div>
                </div>

                <div style={styles.appMessage}>{x.message || "-"}</div>

                <div style={styles.appMeta}>
                  {x.created_at}
                  {x.driver_note ? ` • ${x.driver_note}` : ""}
                </div>

                {!x.email_sent && x.email_error ? (
                  <div style={styles.errorSmall}>{x.email_error}</div>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#0f1115",
    color: "#e8e8e8",
    padding: 20,
    fontFamily: "system-ui",
  },
  backLink: {
    color: "#9aa7ff",
    textDecoration: "none",
    display: "inline-block",
    marginBottom: 12,
  },
  layout: {
    display: "grid",
    gap: 12,
  },
  card: {
    border: "1px solid #242a3a",
    background: "#151923",
    borderRadius: 14,
    padding: 16,
  },
  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: 12,
    alignItems: "start",
    flexWrap: "wrap",
  },
  title: {
    fontSize: 22,
    fontWeight: 900,
  },
  subInfo: {
    marginTop: 10,
    display: "grid",
    gap: 8,
  },
  muted: {
    color: "#b7bed3",
    fontSize: 14,
  },
  divider: {
    height: 1,
    background: "#242a3a",
    margin: "16px 0",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 900,
  },
  formGrid: {
    display: "grid",
    gap: 12,
    marginTop: 12,
    maxWidth: 560,
  },
  label: {
    display: "grid",
    gap: 6,
    color: "#cfd6ee",
    fontSize: 14,
  },
  input: {
    background: "#0f1320",
    border: "1px solid #27304a",
    color: "#e8e8e8",
    borderRadius: 10,
    padding: "10px 12px",
    outline: "none",
  },
  primaryBtn: {
    background: "#4d63ff",
    color: "white",
    padding: "10px 14px",
    borderRadius: 12,
    border: 0,
    cursor: "pointer",
    fontWeight: 800,
    width: "fit-content",
  },
  generatedBox: {
    marginTop: 14,
    display: "grid",
    gap: 8,
  },
  linkLine: {
    display: "flex",
    gap: 10,
    alignItems: "center",
    flexWrap: "wrap",
  },
  linkInput: {
    flex: 1,
    minWidth: 260,
    background: "#0f1320",
    border: "1px solid #27304a",
    color: "#e8e8e8",
    borderRadius: 10,
    padding: "10px 12px",
    outline: "none",
  },
  copyBtn: {
    background: "#27304a",
    color: "#fff",
    border: "1px solid #3a466b",
    borderRadius: 10,
    padding: "10px 14px",
    cursor: "pointer",
    fontWeight: 800,
  },
  appCard: {
    border: "1px solid #27304a",
    background: "#0f1320",
    borderRadius: 12,
    padding: 12,
  },
  appTop: {
    display: "flex",
    justifyContent: "space-between",
    gap: 10,
    flexWrap: "wrap",
  },
  appMessage: {
    color: "#b7bed3",
    marginTop: 6,
  },
  appMeta: {
    color: "#9aa7ff",
    fontSize: 12,
    marginTop: 8,
  },
  errorText: {
    color: "#ffb4ad",
    marginTop: 10,
  },
  errorSmall: {
    color: "#ffb4ad",
    fontSize: 12,
    marginTop: 6,
  },
};