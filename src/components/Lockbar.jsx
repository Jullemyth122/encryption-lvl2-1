// LockBar — top-right status bar showing auto-lock countdown and manual lock.

export default function LockBar({ lockCountdown, onLock }) {
    const isWarning = lockCountdown !== null && lockCountdown <= 60;

    const formatCountdown = (secs) => {
        if (secs === null) return "Active";
        const m = Math.floor(secs / 60);
        const s = secs % 60;
        return m > 0 ? `${m}m ${s}s` : `${s}s`;
    };

    return (
        <div className="lockbar">
            <div className={`lockbar-timer ${isWarning ? "lockbar-warning" : ""}`}>
                <span className="lockbar-dot" />
                Session active — auto-lock in{" "}
                <strong>{formatCountdown(lockCountdown)}</strong>
            </div>
            <button className="btn btn-sm btn-delete lockbar-lockbtn" onClick={onLock}>
                🔒 Lock Now
            </button>
        </div>
    );
}