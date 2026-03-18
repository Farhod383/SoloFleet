import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";

const API = "http://127.0.0.1:8000/api";

const initialForm = {
  // 1-bet
  full_name: "",
  current_address: "",
  city_state_zip: "",
  country: "",
  residence_3_years_or_longer: "",
  addresses_last_3_years: "",
  ssn_sin: "",
  date_of_birth: "",
  primary_phone: "",
  cell_phone: "",
  email: "",
  agree_email_communications: "",
  agree_text_messages: "",

  // 2-bet
  position_applying_for: "",
  is_owner_operator_or_fleet_owner: "",
  equipment_type: "",
  equipment_year: "",
  equipment_make: "",
  equipment_model: "",
  equipment_color: "",
  equipment_vin: "",
  equipment_weight: "",
  equipment_mileage: "",
  fifth_wheel_height: "",
  applying_location: "",
  legal_to_work_us: "",
  currently_employed: "",
  last_employment_end_date: "",
  read_write_speak_english: "",
  worked_here_before: "",
  previous_company_details: "",
  twic_card: "",
  twic_expiration_date: "",
  other_name_used: "",
  other_name: "",
  heard_about_us: "",
  heard_about_us_other: "",

  // 3-bet
  referral_name: "",
  referral_other_explain: "",
  exp_straight_truck: "",
  exp_tractor_semi: "",
  exp_two_trailers: "",
  exp_other_equipment: "",
  emergency_contact_name: "",
  emergency_contact_phone: "",
  emergency_contact_relationship: "",
  license_number: "",
  licensing_authority: "",
  license_country: "",
  license_class: "",
  license_expiration_date: "",
  dot_medical_expiration_date: "",
  current_license: "",
  has_cdl: "",
  endorsement_tanker: "",
  endorsement_hazmat: "",
  endorsement_x: "",
  endorsement_doubles_triples: "",
  endorsement_other: "",

  // 4-bet
  unemployment_start_date: "",
  unemployment_end_date: "",
  unemployment_comment: "",
  military_country: "",
  military_branch: "",
  military_start_date: "",
  military_end_date: "",
  can_obtain_dd214: "",
  rank_at_discharge: "",
  disqualified_from_driving_cmv: "",
  license_suspended_or_revoked: "",
  denied_license_or_privilege: "",
  positive_or_refused_drug_alcohol_test: "",
  serious_driving_offenses_3_years: "",

  // 5-bet
  had_accidents_5_years: "",
  accident_details: "",
  had_violations_3_years: "",
  violation_details: "",
  signature_full_name: "",

  // 6-bet
  signed_date_text: "",
  signature_ack_name: "",
  ack_fcra_summary_rights: false,
  ack_psp_disclosure: false,
  ack_fcra_disclosure: false,
  ack_fcra_authorization: false,

  // 7-bet
  ack_employment_verification: false,
  ack_clearinghouse_release: false,
  ack_1681m_disclosure: false,
  ack_investigative_consumer_report: false,
  ack_send_copy_to_email: true,

  // 8-bet
  consumer_report_disclosure_agreement: false,
  printed_name_8: "",
  ssn_last4_8: "",
  signature_8: "",

  // 9-bet
  consumer_report_authorization: false,
  printed_name_9: "",
  ssn_last4_9: "",
  signature_9: "",

  // 10-bet
  psp_background_report_authorization: false,
  printed_name_10: "",
  signature_10: "",

  // 11-bet
  clearinghouse_consent: false,
  printed_name_11: "",
  signature_11: "",
};

const sections = [
  {
    title: "1. Personal Information",
    fields: [
      ["full_name", "Full Name", "text", true],
      ["current_address", "Current Address", "text", true],
      ["city_state_zip", "City / State / Zip Code", "text", true],
      ["country", "Country", "text", true],
      ["residence_3_years_or_longer", "Residence 3 years or longer?", "select", true, ["Yes", "No"]],
      ["addresses_last_3_years", "Addresses Over Last 3 Years", "textarea", false],
      ["ssn_sin", "SSN / SIN", "text", true],
      ["date_of_birth", "Date of Birth", "date", true],
      ["primary_phone", "Primary Phone", "text", true],
      ["cell_phone", "Cell Phone", "text", false],
      ["email", "Email", "email", true],
      ["agree_email_communications", "Agree to receive email communications?", "select", true, ["Yes", "No"]],
      ["agree_text_messages", "Agree to receive text messages?", "select", true, ["Yes", "No"]],
    ],
  },
  {
    title: "2. Company Questions",
    fields: [
      ["position_applying_for", "What position are you applying for?", "text", true],
      ["is_owner_operator_or_fleet_owner", 'Owner Operator / Fleet Owner?', "select", true, ["Yes", "No"]],
      ["equipment_type", "Equipment Type", "text", false],
      ["equipment_year", "Year", "text", false],
      ["equipment_make", "Make", "text", false],
      ["equipment_model", "Model", "text", false],
      ["equipment_color", "Color", "text", false],
      ["equipment_vin", "VIN", "text", false],
      ["equipment_weight", "Weight", "text", false],
      ["equipment_mileage", "Mileage", "text", false],
      ["fifth_wheel_height", "Fifth Wheel Height", "text", false],
      ["applying_location", "What location are you applying for?", "text", false],
      ["legal_to_work_us", "Legally eligible to work in the United States?", "select", false, ["Yes", "No"]],
      ["currently_employed", "Are you currently employed?", "select", false, ["Yes", "No"]],
      ["last_employment_end_date", "Last employment end date", "date", false],
      ["read_write_speak_english", "Read, write and speak English?", "select", false, ["Yes", "No"]],
      ["worked_here_before", "Worked for this company before?", "select", false, ["Yes", "No"]],
      ["previous_company_details", "Start/end dates, location, position, reason for leaving", "textarea", false],
      ["twic_card", "Do you have a current TWIC card?", "select", false, ["Yes", "No"]],
      ["twic_expiration_date", "TWIC Expiration Date", "date", false],
      ["other_name_used", "Have you used any other name?", "select", false, ["Yes", "No"]],
      ["other_name", "Other Name", "text", false],
      ["heard_about_us", "How did you hear about us?", "text", false],
      ["heard_about_us_other", 'If "Other", explain', "textarea", false],
    ],
  },
  {
    title: "3. Experience / License",
    fields: [
      ["referral_name", "Driver Referral Name", "text", false],
      ["referral_other_explain", 'If referral is "Other", explain', "textarea", false],
      ["exp_straight_truck", "Straight Truck experience", "text", false],
      ["exp_tractor_semi", "Tractor and Semi-Trailer experience", "text", false],
      ["exp_two_trailers", "Tractor – Two Trailers experience", "text", false],
      ["exp_other_equipment", "Other equipment experience", "text", false],
      ["emergency_contact_name", "Emergency Contact Full Name", "text", false],
      ["emergency_contact_phone", "Emergency Contact Phone", "text", false],
      ["emergency_contact_relationship", "Relationship", "text", false],
      ["license_number", "License Number", "text", false],
      ["licensing_authority", "Licensing Authority / State", "text", false],
      ["license_country", "Country", "text", false],
      ["license_class", "License Class", "text", false],
      ["license_expiration_date", "License Expiration Date", "date", false],
      ["dot_medical_expiration_date", "DOT Medical Card Expiration Date", "date", false],
      ["current_license", "Current License?", "select", false, ["Yes", "No"]],
      ["has_cdl", "Commercial Driver License (CDL)?", "select", false, ["Yes", "No"]],
      ["endorsement_tanker", "Tanker Endorsement", "select", false, ["Yes", "No"]],
      ["endorsement_hazmat", "HAZMAT Endorsement", "select", false, ["Yes", "No"]],
      ["endorsement_x", "X Endorsement", "select", false, ["Yes", "No"]],
      ["endorsement_doubles_triples", "Doubles / Triples Endorsement", "select", false, ["Yes", "No"]],
      ["endorsement_other", "Other Endorsement", "select", false, ["Yes", "No"]],
    ],
  },
  {
    title: "4. History / Military / FMCSR",
    fields: [
      ["unemployment_start_date", "Unemployment Start Date", "date", false],
      ["unemployment_end_date", "Unemployment End Date", "date", false],
      ["unemployment_comment", "Unemployment Comment", "textarea", false],
      ["military_country", "Military Country", "text", false],
      ["military_branch", "Branch of Service", "text", false],
      ["military_start_date", "Military Start Date", "date", false],
      ["military_end_date", "Military End Date", "date", false],
      ["can_obtain_dd214", "Can you obtain DD214?", "select", false, ["Yes", "No"]],
      ["rank_at_discharge", "Rank at discharge", "text", false],
      ["disqualified_from_driving_cmv", "Disqualified from driving CMV?", "select", false, ["Yes", "No"]],
      ["license_suspended_or_revoked", "License suspended or revoked?", "select", false, ["Yes", "No"]],
      ["denied_license_or_privilege", "Denied license / permit / privilege?", "select", false, ["Yes", "No"]],
      ["positive_or_refused_drug_alcohol_test", "Positive or refused drug/alcohol test in last 2 years?", "select", false, ["Yes", "No"]],
      ["serious_driving_offenses_3_years", "Serious driving offenses in last 3 years?", "select", false, ["Yes", "No"]],
    ],
  },
  {
    title: "5. Accidents / Violations / Signature",
    fields: [
      ["had_accidents_5_years", "Any accidents in the last 5 years?", "select", false, ["Yes", "No"]],
      ["accident_details", "Accident details", "textarea", false],
      ["had_violations_3_years", "Moving violations / convictions in last 3 years?", "select", false, ["Yes", "No"]],
      ["violation_details", "Violation details", "textarea", false],
      ["signature_full_name", "Signature Full Name", "text", false],
    ],
  },
  {
    title: "6. Acknowledgments",
    fields: [
      ["ack_fcra_summary_rights", "I acknowledge FCRA Summary of Rights", "checkbox", true],
      ["ack_psp_disclosure", "I acknowledge PSP Disclosure", "checkbox", true],
      ["ack_fcra_disclosure", "I acknowledge FCRA Disclosure", "checkbox", true],
      ["ack_fcra_authorization", "I authorize FCRA background check", "checkbox", true],
      ["ack_employment_verification", "Employment Verification Acknowledgment", "checkbox", true],
      ["ack_clearinghouse_release", "Clearinghouse Release Authorization", "checkbox", true],
      ["ack_1681m_disclosure", "1681m Disclosure Agreement", "checkbox", true],
      ["ack_investigative_consumer_report", "Investigative Consumer Report Authorization", "checkbox", true],
      ["ack_send_copy_to_email", "Send copy of report to applicant email", "checkbox", false],
      ["consumer_report_disclosure_agreement", "Consumer Report Disclosure Agreement", "checkbox", true],
      ["consumer_report_authorization", "Consumer Report Authorization", "checkbox", true],
      ["psp_background_report_authorization", "PSP Background Report Authorization", "checkbox", true],
      ["clearinghouse_consent", "FMCSA Clearinghouse Consent", "checkbox", true],
    ],
  },
  {
    title: "7. Printed Name / Signature Blocks",
    fields: [
      ["printed_name_8", "Printed Name (Disclosure)", "text", false],
      ["ssn_last4_8", "Last 4 digits of SSN", "text", false],
      ["signature_8", "Signature (Disclosure)", "text", false],
      ["printed_name_9", "Printed Name (Authorization)", "text", false],
      ["ssn_last4_9", "Last 4 digits of SSN (Authorization)", "text", false],
      ["signature_9", "Signature (Authorization)", "text", false],
      ["printed_name_10", "Printed Name (PSP)", "text", false],
      ["signature_10", "Signature (PSP)", "text", false],
      ["printed_name_11", "Printed Name (Clearinghouse)", "text", false],
      ["signature_11", "Signature (Clearinghouse)", "text", false],
      ["signature_ack_name", "Signature Name", "text", false],
      ["signed_date_text", "Signed Date Text", "text", false],
    ],
  },
];

function Field({ name, label, type, required, options, value, onChange }) {
  if (type === "textarea") {
    return (
      <label style={styles.label}>
        {label}
        <textarea
          style={styles.textarea}
          value={value || ""}
          onChange={(e) => onChange(name, e.target.value)}
          required={required}
          rows={4}
        />
      </label>
    );
  }

  if (type === "select") {
    return (
      <label style={styles.label}>
        {label}
        <select
          style={styles.input}
          value={value || ""}
          onChange={(e) => onChange(name, e.target.value)}
          required={required}
        >
          <option value="">Tanlang</option>
          {(options || []).map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </label>
    );
  }

  if (type === "checkbox") {
    return (
      <label style={styles.checkboxRow}>
        <input
          type="checkbox"
          checked={!!value}
          onChange={(e) => onChange(name, e.target.checked)}
          required={required && !value}
        />
        <span>{label}</span>
      </label>
    );
  }

  return (
    <label style={styles.label}>
      {label}
      <input
        style={styles.input}
        type={type === "email" ? "email" : type === "date" ? "date" : "text"}
        value={value || ""}
        onChange={(e) => onChange(name, e.target.value)}
        required={required}
      />
    </label>
  );
}

export default function TokenForm() {
  const { token } = useParams();

  const [loading, setLoading] = useState(true);
  const [info, setInfo] = useState(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState(initialForm);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState({ type: "", text: "" });
  const [submitting, setSubmitting] = useState(false);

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
        setError("Serverga ulanish bo‘lmadi");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [token]);

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  const currentSection = useMemo(() => sections[step], [step]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setResult({ type: "", text: "" });

    try {
      const res = await fetch(`${API}/t/${token}/submit/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: form.full_name,
          phone: form.primary_phone || form.phone || "",
          message: form.message || "",
          answers: form,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.ok) {
        setResult({ type: "ok", text: "Application yuborildi ✅" });
        setForm(initialForm);
        setStep(0);
      } else {
        setResult({
          type: "err",
          text: data.error_detail || data.error || `Xatolik (${res.status})`,
        });
      }
    } catch {
      setResult({ type: "err", text: "Ulanishda xatolik" });
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div style={{ padding: 20 }}>Yuklanmoqda...</div>;
  if (error) return <div style={{ padding: 20, color: "red" }}>{error}</div>;

  return (
    <div style={styles.page}>
      <div style={styles.wrap}>
        <div style={styles.top}>
          <div>
            <h1 style={styles.title}>Driver Application</h1>
            <div style={styles.muted}>
              Kampaniya: <b>{info?.campaign?.name}</b>
            </div>
          </div>

          <div style={styles.stepBadge}>
            {step + 1} / {sections.length}
          </div>
        </div>

        <div style={styles.progressOuter}>
          <div
            style={{
              ...styles.progressInner,
              width: `${((step + 1) / sections.length) * 100}%`,
            }}
          />
        </div>

        <form onSubmit={handleSubmit} style={styles.card}>
          <h2 style={styles.sectionTitle}>{currentSection.title}</h2>

          <div style={styles.grid}>
            {currentSection.fields.map(([name, label, type, required, options]) => {
              if (
                name === "addresses_last_3_years" &&
                form.residence_3_years_or_longer !== "No"
              ) {
                return null;
              }

              if (
                [
                  "equipment_type",
                  "equipment_year",
                  "equipment_make",
                  "equipment_model",
                  "equipment_color",
                  "equipment_vin",
                  "equipment_weight",
                  "equipment_mileage",
                  "fifth_wheel_height",
                ].includes(name) &&
                form.is_owner_operator_or_fleet_owner !== "Yes"
              ) {
                return null;
              }

              if (name === "accident_details" && form.had_accidents_5_years !== "Yes") {
                return null;
              }

              if (name === "violation_details" && form.had_violations_3_years !== "Yes") {
                return null;
              }

              if (name === "other_name" && form.other_name_used !== "Yes") {
                return null;
              }

              return (
                <Field
                  key={name}
                  name={name}
                  label={label}
                  type={type}
                  required={required}
                  options={options}
                  value={form[name]}
                  onChange={updateField}
                />
              );
            })}
          </div>

          <div style={styles.actions}>
            <button
              type="button"
              style={styles.secondaryBtn}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
            >
              Orqaga
            </button>

            {step < sections.length - 1 ? (
              <button
                type="button"
                style={styles.primaryBtn}
                onClick={() => setStep((s) => Math.min(sections.length - 1, s + 1))}
              >
                Keyingi
              </button>
            ) : (
              <button type="submit" style={styles.primaryBtn} disabled={submitting}>
                {submitting ? "Yuborilyapti..." : "Application yuborish"}
              </button>
            )}
          </div>

          {result.text && (
            <div style={{ color: result.type === "ok" ? "#7CFF9B" : "#ffb4ad", marginTop: 14 }}>
              {result.text}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#0f1115",
    color: "#e8e8e8",
    fontFamily: "system-ui",
    padding: 20,
  },
  wrap: {
    maxWidth: 980,
    margin: "0 auto",
  },
  top: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    marginBottom: 14,
  },
  title: {
    margin: 0,
    fontSize: 30,
    fontWeight: 900,
  },
  muted: {
    color: "#b7bed3",
    marginTop: 6,
  },
  stepBadge: {
    background: "#151923",
    border: "1px solid #242a3a",
    borderRadius: 999,
    padding: "8px 12px",
    fontWeight: 800,
  },
  progressOuter: {
    height: 10,
    background: "#1b2030",
    borderRadius: 999,
    overflow: "hidden",
    marginBottom: 18,
    border: "1px solid #242a3a",
  },
  progressInner: {
    height: "100%",
    background: "#4d63ff",
  },
  card: {
    background: "#151923",
    border: "1px solid #242a3a",
    borderRadius: 16,
    padding: 18,
  },
  sectionTitle: {
    marginTop: 0,
    marginBottom: 16,
    fontSize: 22,
    fontWeight: 900,
  },
  grid: {
    display: "grid",
    gap: 12,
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
  textarea: {
    background: "#0f1320",
    border: "1px solid #27304a",
    color: "#e8e8e8",
    borderRadius: 10,
    padding: "10px 12px",
    outline: "none",
    resize: "vertical",
  },
  checkboxRow: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "10px 12px",
    background: "#0f1320",
    border: "1px solid #27304a",
    borderRadius: 10,
  },
  actions: {
    display: "flex",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 18,
  },
  secondaryBtn: {
    background: "#22283a",
    color: "#e8e8e8",
    padding: "10px 14px",
    borderRadius: 12,
    border: "1px solid #2f3957",
    cursor: "pointer",
    fontWeight: 800,
  },
  primaryBtn: {
    background: "#4d63ff",
    color: "white",
    padding: "10px 14px",
    borderRadius: 12,
    border: 0,
    cursor: "pointer",
    fontWeight: 800,
  },
};