// ─────────────────────────────────────────────────────────────────────────────
// hooks/useRecords.js  —  Level 2
//
// Key change: every operation receives `sessionKeys` from the parent
// instead of re-deriving the key internally.  This means 600k PBKDF2
// iterations happen ONCE on login, not on every save/decrypt.
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useCallback } from "react";
import { encryptField, decryptField } from "../utils/crypto";

let _id = 1;
const nextId = () => _id++;

export function useRecords(showToast) {
    const [records, setRecords] = useState([]);
    const [decrypted, setDecrypted] = useState({});
    const [loading, setLoading] = useState({});

    const setItemLoading = (key, val) =>
        setLoading((prev) => ({ ...prev, [key]: val }));

    const clearDecached = (id) =>
        setDecrypted((prev) => { const c = { ...prev }; delete c[id]; return c; });

    // ── CREATE ────────────────────────────────────────────────────────────────
    const createRecord = useCallback(async ({ name, email, note }, sessionKeys) => {
        setItemLoading("form", true);
        try {
            const [encEmail, encNote] = await Promise.all([
                encryptField(email, sessionKeys),
                note ? encryptField(note, sessionKeys) : Promise.resolve(""),
            ]);

            setRecords((prev) => [{
                id: nextId(), name, encEmail, encNote,
                createdAt: new Date().toLocaleString(), updatedAt: null,
            }, ...prev]);

            showToast("✓ Record created — AES-GCM + HMAC signed");
        } catch (err) {
            showToast(`⚠ Encrypt failed: ${err.message}`);
        } finally {
            setItemLoading("form", false);
        }
    }, [showToast]);

    // ── READ ──────────────────────────────────────────────────────────────────
    const toggleDecrypt = useCallback(async (record, sessionKeys) => {
        if (decrypted[record.id]) {
            clearDecached(record.id);
            return;
        }
        setItemLoading(record.id, true);
        try {
            const [email, note] = await Promise.all([
                decryptField(record.encEmail, sessionKeys),
                record.encNote ? decryptField(record.encNote, sessionKeys) : Promise.resolve(""),
            ]);
            setDecrypted((prev) => ({ ...prev, [record.id]: { email, note } }));
            showToast("🔓 Verified HMAC + Decrypted AES-GCM-256");
        } catch (err) {
            // Surface tamper detection clearly
            if (err.message.startsWith("TAMPERED")) {
                showToast("🚨 TAMPER DETECTED — Record signature invalid!");
            } else {
                showToast(`⚠ Decrypt failed: ${err.message}`);
            }
        } finally {
            setItemLoading(record.id, false);
        }
    }, [decrypted, showToast]);

    // ── UPDATE ────────────────────────────────────────────────────────────────
    const beginEdit = useCallback(async (record, sessionKeys) => {
        setItemLoading(record.id, true);
        try {
            const [email, note] = await Promise.all([
                decryptField(record.encEmail, sessionKeys),
                record.encNote ? decryptField(record.encNote, sessionKeys) : Promise.resolve(""),
            ]);
            showToast("📝 Edit mode — HMAC verified, data decrypted");
            return { name: record.name, email, note };
        } catch (err) {
            showToast(`⚠ ${err.message}`);
            return null;
        } finally {
            setItemLoading(record.id, false);
        }
    }, [showToast]);

    const updateRecord = useCallback(async (id, { name, email, note }, sessionKeys) => {
        setItemLoading("form", true);
        try {
            const [encEmail, encNote] = await Promise.all([
                encryptField(email, sessionKeys),
                note ? encryptField(note, sessionKeys) : Promise.resolve(""),
            ]);
            setRecords((prev) =>
                prev.map((rec) =>
                    rec.id === id
                        ? { ...rec, name, encEmail, encNote, updatedAt: new Date().toLocaleString() }
                        : rec
                )
            );
            clearDecached(id);
            showToast("✓ Updated — re-encrypted with new IV + HMAC");
        } catch (err) {
            showToast(`⚠ Encrypt failed: ${err.message}`);
        } finally {
            setItemLoading("form", false);
        }
    }, [showToast]);

    // ── DELETE ────────────────────────────────────────────────────────────────
    const deleteRecord = useCallback((id) => {
        setRecords((prev) => prev.filter((rec) => rec.id !== id));
        clearDecached(id);
        showToast("🗑 Record deleted");
    }, [showToast]);

    return {
        records, decrypted, loading,
        createRecord, toggleDecrypt, beginEdit, updateRecord, deleteRecord,
    };
}