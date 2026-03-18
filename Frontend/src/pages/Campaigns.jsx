import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API = "http://127.0.0.1:8000/api";
const API_ROOT = "http://127.0.0.1:8000";

function getLogoUrl(logoUrl) {
  if (!logoUrl) return "";
  if (logoUrl.startsWith("http://") || logoUrl.startsWith("https://")) return logoUrl;
  return `${API_ROOT}${logoUrl}`;
}

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [selected, setSelected] = useState(null);

  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // modal
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [intelliappUrl, setIntelliappUrl] = useState("");
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadCampaigns() {
    try {
      setLoading(true);
      setErr("");

      const res = await fetch(`${API}/campaigns/`);
      const data = await res.json().catch(() => ({}));

      if (!res.ok) throw new Error(data.error || "Campaigns olinmadi");

      setCampaigns(data.campaigns || []);

      if (!selected && (data.campaigns || []).length > 0) {
        setSelected(data.campaigns[0]);
      }
    } catch (e) {
      setErr(e.message || "Xatolik");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCampaigns();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function resetModal() {
    setOpen(false);
    setName("");
    setRecipientEmail("");
    setIntelliappUrl("");
    setLogoFile(null);
    setLogoPreview("");
  }

  function handleLogoChange(e) {
    const file = e.target.files?.[0];
    if (!file) {
      setLogoFile(null);
      setLogoPreview("");
      return;
    }

    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  }

  async function createCampaign() {
    try {
      setSaving(true);

      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("recipient_email", recipientEmail.trim());
      formData.append("intelliapp_url", intelliappUrl.trim());

      if (logoFile) {
        formData.append("logo", logoFile);
      }

      const res = await fetch(`${API}/campaigns/create/`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.ok) {
        alert(data.error || `Xatolik (status: ${res.status})`);
        return;
      }

      resetModal();
      await loadCampaigns();
    } catch (e) {
      alert(e.message || "Saqlashda xatolik");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div style={styles.brand}>SoloFleet</div>

        <button style={styles.primaryBtn} onClick={() => setOpen(true)}>
          + Kampaniya qo‘shish
        </button>
      </div>

      <div style={styles.body}>
        {/* LEFT */}
        <div style={styles.left}>
          <div style={styles.leftTitle}>Kampaniyalar</div>

          {loading && <div style={styles.muted}>Yuklanmoqda...</div>}
          {err && <div style={styles.err}>{err}</div>}

          {!loading && !err && campaigns.length === 0 && (
            <div style={styles.muted}>Hozircha kampaniya yo‘q.</div>
          )}

          <div style={{ display: "grid", gap: 10 }}>
            {campaigns.map((c) => {
              const active = selected?.id === c.id;
              const logoUrl = getLogoUrl(c.logo_url);

              return (
                <button
                  key={c.id}
                  onClick={() => setSelected(c)}
                  style={{
                    ...styles.campaignBtn,
                    borderColor: active ? "#4d63ff" : "#27304a",
                    background: active ? "#121a33" : "#0f1320",
                  }}
                >
                  <div style={styles.campaignLeft}>
                    <div style={styles.logoWrap}>
                      {logoUrl ? (
                        <img src={logoUrl} alt={c.name} style={styles.logoImg} />
                      ) : (
                        <div style={styles.logoFallback}>
                          {c.name?.slice(0, 1)?.toUpperCase() || "C"}
                        </div>
                      )}
                    </div>

                    <div style={{ textAlign: "left" }}>
                      <div style={styles.campaignName}>{c.name}</div>
                      <div style={styles.campaignSlug}>{c.slug}</div>
                    </div>
                  </div>

                  <span style={styles.smallPill}>Tanlash</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT */}
        <div style={styles.right}>
          <div style={styles.card}>
            <div style={styles.cardTitle}>Kampaniya ma'lumotlari</div>

            {!selected ? (
              <div style={styles.muted}>Chapdan kampaniyani tanlang.</div>
            ) : (
              <div style={{ display: "grid", gap: 14 }}>
                <div style={styles.selectedHeader}>
                  <div style={styles.selectedLogoWrap}>
                    {selected.logo_url ? (
                      <img
                        src={getLogoUrl(selected.logo_url)}
                        alt={selected.name}
                        style={styles.selectedLogo}
                      />
                    ) : (
                      <div style={styles.selectedLogoFallback}>
                        {selected.name?.slice(0, 1)?.toUpperCase() || "C"}
                      </div>
                    )}
                  </div>

                  <div>
                    <div style={styles.muted}>Nomi</div>
                    <div style={{ fontWeight: 900, fontSize: 18 }}>{selected.name}</div>
                  </div>
                </div>

                <div>
                  <div style={styles.muted}>Recipient email</div>
                  <div style={{ fontWeight: 700 }}>{selected.recipient_email}</div>
                </div>

                <div>
                  <div style={styles.muted}>IntelliApp</div>
                  {selected.intelliapp_url ? (
                    <a
                      href={selected.intelliapp_url}
                      target="_blank"
                      rel="noreferrer"
                      style={styles.linkBtn}
                    >
                      IntelliApp’ni ochish
                    </a>
                  ) : (
                    <div style={styles.muted}>IntelliApp link kiritilmagan</div>
                  )}
                </div>

                <Link style={styles.primaryBtn} to={`/campaign/${selected.slug}`}>
                  Kampaniyani ochish
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODAL */}
      {open && (
        <div style={styles.modalBackdrop} onClick={resetModal}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalTitle}>Yangi kampaniya</div>

            <div style={styles.form}>
              <label style={styles.label}>
                Kampaniya nomi
                <input
                  style={styles.input}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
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
                IntelliApp link
                <input
                  style={styles.input}
                  value={intelliappUrl}
                  onChange={(e) => setIntelliappUrl(e.target.value)}
                  placeholder="https://intelliapp.tenstreet.com/?carrier=ABC"
                />
              </label>

              <label style={styles.label}>
                Kampaniya logosi
                <input
                  style={styles.fileInput}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                />
              </label>

              {logoPreview && (
                <div style={styles.previewWrap}>
                  <img src={logoPreview} alt="Logo preview" style={styles.previewImg} />
                </div>
              )}

              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                <button style={styles.btn} onClick={resetModal}>
                  Bekor
                </button>

                <button
                  style={styles.primaryBtn}
                  disabled={
                    saving ||
                    !name.trim() ||
                    !recipientEmail.trim() ||
                    !intelliappUrl.trim()
                  }
                  onClick={createCampaign}
                >
                  {saving ? "Saqlanyapti..." : "Qo‘shish"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#0f1115",
    color: "#e8e8e8",
    fontFamily: "system-ui",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "18px 22px",
    borderBottom: "1px solid #22283a",
    position: "sticky",
    top: 0,
    background: "#0f1115",
  },
  brand: { fontSize: 28, fontWeight: 900 },
  body: {
    display: "grid",
    gridTemplateColumns: "1.2fr 0.8fr",
    gap: 18,
    padding: 22,
  },
  left: {
    border: "1px solid #242a3a",
    borderRadius: 14,
    padding: 16,
    background: "#151923",
  },
  right: { display: "grid", gap: 12 },
  leftTitle: {
    fontSize: 18,
    fontWeight: 800,
    marginBottom: 12,
  },
  muted: {
    color: "#b7bed3",
    fontSize: 14,
    lineHeight: 1.4,
  },
  err: { color: "#ffb4ad", marginBottom: 10 },

  campaignBtn: {
    width: "100%",
    textAlign: "left",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    padding: "12px 12px",
    border: "1px solid #27304a",
    borderRadius: 12,
    cursor: "pointer",
    color: "#e8e8e8",
  },
  campaignLeft: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    minWidth: 0,
  },
  logoWrap: {
    width: 48,
    height: 48,
    borderRadius: 12,
    overflow: "hidden",
    border: "1px solid #2c3550",
    background: "#0f1320",
    flexShrink: 0,
    display: "grid",
    placeItems: "center",
  },
  logoImg: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  logoFallback: {
    fontWeight: 900,
    fontSize: 18,
    color: "#9aa7ff",
  },
  campaignName: {
    fontWeight: 800,
    fontSize: 16,
  },
  campaignSlug: {
    color: "#9aa7ff",
    fontSize: 12,
  },
  smallPill: {
    fontSize: 12,
    padding: "6px 10px",
    borderRadius: 999,
    border: "1px solid #3a466b",
    background: "#0f1320",
    color: "#e8e8e8",
  },

  btn: {
    background: "#22283a",
    color: "#e8e8e8",
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid #2f3957",
    cursor: "pointer",
    fontWeight: 700,
  },
  primaryBtn: {
    background: "#4d63ff",
    color: "white",
    padding: "10px 14px",
    borderRadius: 12,
    border: 0,
    cursor: "pointer",
    fontWeight: 800,
    textDecoration: "none",
    display: "inline-block",
    textAlign: "center",
  },
  linkBtn: {
    textDecoration: "none",
    background: "#27304a",
    color: "#e8e8e8",
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid #3a466b",
    fontWeight: 800,
    display: "inline-block",
  },

  card: {
    border: "1px solid #242a3a",
    borderRadius: 14,
    padding: 16,
    background: "#151923",
  },
  cardTitle: {
    fontWeight: 900,
    marginBottom: 10,
    fontSize: 16,
  },
  selectedHeader: {
    display: "flex",
    alignItems: "center",
    gap: 12,
  },
  selectedLogoWrap: {
    width: 64,
    height: 64,
    borderRadius: 14,
    overflow: "hidden",
    border: "1px solid #2c3550",
    background: "#0f1320",
    flexShrink: 0,
    display: "grid",
    placeItems: "center",
  },
  selectedLogo: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  selectedLogoFallback: {
    fontWeight: 900,
    fontSize: 22,
    color: "#9aa7ff",
  },

  modalBackdrop: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,.6)",
    display: "grid",
    placeItems: "center",
    padding: 16,
  },
  modal: {
    width: "min(560px, 100%)",
    background: "#151923",
    border: "1px solid #242a3a",
    borderRadius: 16,
    padding: 16,
  },
  modalTitle: {
    fontWeight: 900,
    fontSize: 18,
    marginBottom: 12,
  },
  form: {
    display: "grid",
    gap: 10,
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
  fileInput: {
    background: "#0f1320",
    border: "1px solid #27304a",
    color: "#e8e8e8",
    borderRadius: 10,
    padding: "10px 12px",
  },
  previewWrap: {
    marginTop: 4,
    border: "1px dashed #31405f",
    borderRadius: 14,
    padding: 12,
    display: "grid",
    placeItems: "center",
    background: "#0f1320",
  },
  previewImg: {
    maxWidth: 180,
    maxHeight: 120,
    objectFit: "contain",
    borderRadius: 10,
  },
};