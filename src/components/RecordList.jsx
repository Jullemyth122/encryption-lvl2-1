import RecordItem from "./RecordItem";

export default function RecordList({ records = [], decrypted = {}, loading = {}, onToggleDecrypt, onEdit, onDelete }) {
    const safeRecords = records.filter(Boolean);

    return (
        <div className="card">
            <div className="card-title">
                <span className="dot green" />
                Encrypted Records ({safeRecords.length})
            </div>

            {safeRecords.length === 0 ? (
                <div className="empty">
          // NO RECORDS YET<br />
                    Create one to see Level 2 encryption in action
                </div>
            ) : (
                <div className="record-list">
                    {safeRecords.map((rec) => (
                        <RecordItem
                            key={rec.id}
                            record={rec}
                            decryptedValues={decrypted[rec.id]}
                            isLoading={Boolean(loading[rec.id])}
                            onToggleDecrypt={onToggleDecrypt}
                            onEdit={onEdit}
                            onDelete={onDelete}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}