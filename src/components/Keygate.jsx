import { useState } from "react";

export default function KeyGate({ onUnlock, isUnlocking, error }) {
    const [password, setPassword] = useState("");
    const [show, setShow] = useState(false);

    const handleSubmit = () => {
        if (!password.trim()) return;
        onUnlock(password);
        setPassword("");
    };

    return (
        <div className="kg-root">
            {/* Scanline overlay */}
            <div className="kg-scanlines" aria-hidden="true" />

            <div className="kg-panel">
                {/* Top bar */}
                <div className="kg-topbar">
                    <div className="kg-topbar-left">
                        <span className="kg-status-dot" />
                        <span>VAULT.SYS</span>
                    </div>
                    <span className="kg-topbar-right">ACCESS DENIED</span>
                </div>

                {/* Main content */}
                <div className="kg-body">
                    {/* Lock graphic */}
                    <div className="kg-lockglyph" aria-hidden="true">
                        <svg width="40" height="48" viewBox="0 0 40 48" fill="none">
                            <rect x="6" y="20" width="28" height="24" rx="1" stroke="currentColor" strokeWidth="2" />
                            <path d="M12 20V14C12 8.477 15.582 4 20 4C24.418 4 28 8.477 28 14V20" stroke="currentColor" strokeWidth="2" fill="none" />
                            <rect x="17" y="28" width="6" height="8" rx="1" fill="currentColor" />
                            <line x1="20" y1="28" x2="20" y2="32" stroke="currentColor" strokeWidth="1.5" />
                        </svg>
                    </div>

                    <h1 className="kg-title">VAULT LOCKED</h1>
                    <p className="kg-desc">
                        Authentication required to access encrypted records.
                        <br />
                        Your passphrase derives a non-extractable AES-256 key.
                    </p>

                    {/* Input */}
                    <div className="kg-field-wrap">
                        <label className="kg-label" htmlFor="kg-pw">PASSPHRASE</label>
                        <div className="kg-input-row">
                            <input
                                id="kg-pw"
                                className="kg-input"
                                type={show ? "text" : "password"}
                                placeholder="_ _ _ _ _ _ _ _ _ _ _ _"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                                autoFocus
                                autoComplete="current-password"
                            />
                            <button
                                className="kg-showtoggle"
                                onClick={() => setShow((s) => !s)}
                                type="button"
                                aria-label={show ? "Hide password" : "Show password"}
                            >
                                {show ? (
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94" />
                                        <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19" />
                                        <line x1="1" y1="1" x2="23" y2="23" />
                                    </svg>
                                ) : (
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                        <circle cx="12" cy="12" r="3" />
                                    </svg>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="kg-error" role="alert">
                            ERR — {error}
                        </div>
                    )}

                    {/* Submit */}
                    <button
                        className="kg-btn"
                        onClick={handleSubmit}
                        disabled={isUnlocking || !password.trim()}
                        type="button"
                    >
                        {isUnlocking ? (
                            <>
                                <span className="kg-spinner" />
                                DERIVING KEY — 600K ITERATIONS
                            </>
                        ) : (
                            "AUTHENTICATE"
                        )}
                    </button>
                </div>

                {/* Footer specs */}
                <div className="kg-footer">
                    <span>PBKDF2-HMAC-SHA256</span>
                    <span className="kg-sep">|</span>
                    <span>AES-GCM-256</span>
                    <span className="kg-sep">|</span>
                    <span>HMAC-SHA256</span>
                    <span className="kg-sep">|</span>
                    <span>600,000 ITER</span>
                </div>
            </div>
        </div>
    );
}