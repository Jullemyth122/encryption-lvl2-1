function EncryptedBlock({ label, encryptedText, decryptedText }) {
    return (
        <div className="encrypted-block">
            <div className="encrypted-label">🔒 {label} (AES-GCM-256 + HMAC)</div>
            {decryptedText !== undefined ? (
                <div className="decrypted-text">🔓 {decryptedText}</div>
            ) : (
                <div className="encrypted-text">{encryptedText.slice(0, 80)}…</div>
            )}
        </div>
    );
}

export default function RecordItem({ record, decryptedValues, isLoading, onToggleDecrypt, onEdit, onDelete }) {
    if (!record) return null;

    const isDecrypted = Boolean(decryptedValues);
    const timestamp = record.updatedAt
        ? `Updated ${record.updatedAt}`
        : `Created ${record.createdAt}`;

    return (
        <div className="record-item">
            <div className="record-name">{record.name}</div>
            <div className="record-email">ID #{record.id} · {timestamp}</div>

            <EncryptedBlock
                label="email"
                encryptedText={record.encEmail}
                decryptedText={isDecrypted ? decryptedValues.email : undefined}
            />
            {record.encNote && (
                <EncryptedBlock
                    label="note"
                    encryptedText={record.encNote}
                    decryptedText={isDecrypted ? decryptedValues.note : undefined}
                />
            )}

            <div className="record-actions">
                <button className="btn btn-sm btn-decrypt" onClick={() => onToggleDecrypt(record)} disabled={isLoading}>
                    {isLoading ? "…" : isDecrypted ? "🔒 Hide" : "🔓 Decrypt"}
                </button>
                <button className="btn btn-sm btn-edit" onClick={() => onEdit(record)} disabled={isLoading}>
                    ✏ Edit
                </button>
                <button className="btn btn-sm btn-delete" onClick={() => onDelete(record.id)}>
                    🗑 Delete
                </button>
            </div>
        </div>
    );
}