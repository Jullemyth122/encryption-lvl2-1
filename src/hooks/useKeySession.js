// ─────────────────────────────────────────────────────────────────────────────
// hooks/useKeySession.js
//
// Manages the lifecycle of the derived CryptoKey pair in memory:
//   • unlock(password) → derives keys once, caches them as non-extractable
//   • lock()           → nulls out keys (GC clears them from RAM)
//   • auto-lock        → resets inactivity timer on any user interaction
//
// Components never touch raw keys — they receive the sessionKeys object
// and pass it to encryptField / decryptField.
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useEffect, useRef, useCallback } from "react";
import { deriveSessionKeys } from "../utils/crypto";
import { AUTO_LOCK_MS, SALT_LENGTH } from "../constants/crypto";

// A fixed session salt is stored in sessionStorage (cleared when tab closes).
// It is NOT secret — its only job is to be consistent within a session so the
// same password always produces the same key.  A real app would fetch this
// salt from the server after authentication.
function getSessionSalt() {
    const stored = sessionStorage.getItem("session_salt");
    if (stored) return Uint8Array.from(atob(stored), (c) => c.charCodeAt(0));

    const salt = crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
    sessionStorage.setItem("session_salt", btoa(String.fromCharCode(...salt)));
    return salt;
}

export function useKeySession() {
    const [sessionKeys, setSessionKeys] = useState(null);  // { aesKey, hmacKey }
    const [isUnlocking, setIsUnlocking] = useState(false);
    const [unlockError, setUnlockError] = useState("");
    const [lockCountdown, setLockCountdown] = useState(null);  // seconds until auto-lock

    const lockTimerRef = useRef(null);
    const countdownRef = useRef(null);
    const lastActivityRef = useRef(Date.now());

    // ── Lock ────────────────────────────────────────────────────────────────
    const lock = useCallback(() => {
        setSessionKeys(null);     // nulling → GC can clear the CryptoKey from RAM
        setLockCountdown(null);
        clearTimeout(lockTimerRef.current);
        clearInterval(countdownRef.current);
    }, []);

    // ── Reset auto-lock timer on activity ───────────────────────────────────
    const resetLockTimer = useCallback(() => {
        if (!sessionKeys) return;
        lastActivityRef.current = Date.now();
        clearTimeout(lockTimerRef.current);
        clearInterval(countdownRef.current);

        // Countdown display (updates every second)
        countdownRef.current = setInterval(() => {
            const elapsed = Date.now() - lastActivityRef.current;
            const remaining = Math.max(0, Math.ceil((AUTO_LOCK_MS - elapsed) / 1000));
            setLockCountdown(remaining);
        }, 1000);

        lockTimerRef.current = setTimeout(lock, AUTO_LOCK_MS);
    }, [sessionKeys, lock]);

    // ── Attach activity listeners when session is active ────────────────────
    useEffect(() => {
        if (!sessionKeys) return;

        resetLockTimer();

        const events = ["mousemove", "keydown", "mousedown", "touchstart", "scroll"];
        const onActivity = () => { lastActivityRef.current = Date.now(); resetLockTimer(); };

        events.forEach((e) => window.addEventListener(e, onActivity, { passive: true }));
        return () => {
            events.forEach((e) => window.removeEventListener(e, onActivity));
            clearTimeout(lockTimerRef.current);
            clearInterval(countdownRef.current);
        };
    }, [sessionKeys, resetLockTimer]);

    // ── Unlock ───────────────────────────────────────────────────────────────
    const unlock = useCallback(async (password) => {
        if (!password.trim()) return;
        setIsUnlocking(true);
        setUnlockError("");

        try {
            const salt = getSessionSalt();
            const keys = await deriveSessionKeys(password, salt);
            setSessionKeys(keys);
        } catch (err) {
            console.error("[useKeySession] deriveSessionKeys failed:", err);
            setUnlockError("Key derivation failed. Try again.");
        } finally {
            setIsUnlocking(false);
        }
    }, []);

    return {
        sessionKeys,          // { aesKey, hmacKey } | null
        isUnlocked: Boolean(sessionKeys),
        isUnlocking,
        unlockError,
        lockCountdown,        // seconds until auto-lock (for display)
        unlock,
        lock,
    };
}