import { useState, useEffect } from "react";

const EMPTY_FORM = { name: "", email: "", note: "" };

export default function RecordForm({ onSubmit, initialValues, isLoading, onCancelEdit }) {
    const [form, setForm] = useState(EMPTY_FORM);
    const isEditing = Boolean(initialValues);

    useEffect(() => {
        setForm(initialValues ?? EMPTY_FORM);
    }, [initialValues]);

    const handleChange = (e) =>
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

    const handleSubmit = () => {
        if (!form.name.trim() || !form.email.trim()) return;
        onSubmit(form);
        if (!isEditing) setForm(EMPTY_FORM);
    };

    return (
        <div className="card">
            <div className="card-title">
                <span className="dot" style={{ background: isEditing ? "#ffc107" : "#7b61ff" }} />
                {isEditing ? "Update Record" : "Create Record"}
                <span className="algo-badge">AES-GCM + HMAC</span>
            </div>

            <label>Name</label>
            <input name="name" placeholder="John Doe" value={form.name} onChange={handleChange} />

            <label>Email <span style={{ color: "#7b61ff" }}>← AES-GCM-256 + HMAC-SHA256</span></label>
            <input name="email" type="email" placeholder="john@example.com" value={form.email} onChange={handleChange} />

            <label>Note (optional) <span style={{ color: "#7b61ff" }}>← AES-GCM-256 + HMAC-SHA256</span></label>
            <textarea name="note" placeholder="Sensitive notes..." value={form.note} onChange={handleChange} />

            <button className="btn btn-primary" onClick={handleSubmit} disabled={isLoading}>
                {isLoading ? "Encrypting…" : isEditing ? "🔄 Update & Re-Encrypt" : "🔒 Create & Encrypt"}
            </button>

            {isEditing && (
                <button
                    className="btn btn-sm btn-delete"
                    style={{ width: "100%", marginTop: "0.6rem" }}
                    onClick={onCancelEdit}
                >
                    ✕ Cancel Edit
                </button>
            )}

            {/* Security details */}
            <div style={{ marginTop: "1.4rem", borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: "1rem" }}>
                <div className="card-title" style={{ marginBottom: "0.8rem" }}>
                    <span className="dot green" /> Level 2 Security Stack
                </div>
                <div style={{ fontSize: "0.75rem", fontFamily: "'Space Mono', monospace", color: "#3a6a7a", lineHeight: 2 }}>
                    <div>🔑 Key from <em style={{ color: "#5a8a7a" }}>your password</em>, never stored</div>
                    <div>⚙️ PBKDF2-SHA256 × 600,000 iterations</div>
                    <div>🎲 Unique 256-bit salt per record</div>
                    <div>🔒 AES-GCM-256 with random 96-bit IV</div>
                    <div>✅ HMAC-SHA256 tamper detection</div>
                    <div>⏱ Auto-lock after 5min inactivity</div>
                    <div>🚫 Keys non-extractable from RAM</div>
                </div>
            </div>
        </div>
    );
}