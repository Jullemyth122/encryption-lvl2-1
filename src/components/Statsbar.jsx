export default function Statsbar({ recordCount, decryptedCount }) {
    const stats = [
        { value: recordCount, label: "Records" },
        { value: decryptedCount, label: "Decrypted" },
        { value: "256", label: "AES Bit Key" },
        { value: "600k", label: "KDF Iters" },
    ];

    return (
        <div className="stats">
            {stats.map(({ value, label }) => (
                <div className="stat" key={label}>
                    <div className="stat-value">{value}</div>
                    <div className="stat-label">{label}</div>
                </div>
            ))}
        </div>
    );
}