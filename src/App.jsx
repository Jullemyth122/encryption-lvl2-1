import { useState, useCallback } from "react";
import "./App.css";

import { useKeySession } from "./hooks/useKeySession";
import { useRecords } from "./hooks/useRecords";

import KeyGate from "./components/KeyGate";
import LockBar from "./components/LockBar";
import Statsbar from "./components/Statsbar";
import Toast from "./components/Toast";
import RecordForm from "./components/RecordForm";
import RecordList from "./components/RecordList";

// ── Toast ────────────────────────────────────────────────────────────────────
function useToast() {
  const [message, setMessage] = useState("");
  const showToast = useCallback((msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(""), 3000);
  }, []);
  return { message, showToast };
}

// ── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const { message, showToast } = useToast();

  // Session (key derivation, lock/unlock, auto-lock)
  const {
    sessionKeys, isUnlocked, isUnlocking, unlockError, lockCountdown, unlock, lock,
  } = useKeySession();

  // CRUD (all ops now receive sessionKeys as second argument)
  const {
    records, decrypted, loading,
    createRecord, toggleDecrypt, beginEdit, updateRecord, deleteRecord,
  } = useRecords(showToast);

  const [editState, setEditState] = useState(null); // { id, name, email, note }

  // ── Form submit ─────────────────────────────────────────────────────────
  const handleFormSubmit = async (formData) => {
    if (editState) {
      await updateRecord(editState.id, formData, sessionKeys);
      setEditState(null);
    } else {
      await createRecord(formData, sessionKeys);
    }
  };

  // ── Edit ─────────────────────────────────────────────────────────────────
  const handleEdit = async (record) => {
    const plainValues = await beginEdit(record, sessionKeys);
    if (plainValues) setEditState({ id: record.id, ...plainValues });
  };

  // ── Decrypt toggle ───────────────────────────────────────────────────────
  const handleToggleDecrypt = (record) => toggleDecrypt(record, sessionKeys);

  // ── Lock screen ──────────────────────────────────────────────────────────
  if (!isUnlocked) {
    return (
      <>
        <KeyGate
          onUnlock={unlock}
          isUnlocking={isUnlocking}
          error={unlockError}
        />
        <Toast message={message} />
      </>
    );
  }

  return (
    <div className="app">
      <LockBar lockCountdown={lockCountdown} onLock={lock} />

      <div className="header">
        <h1>🔐 CRUD Encryption</h1>
        <p>Level 2 — AES-GCM-256 · HMAC-SHA256 · PBKDF2 × 600k · Auto-Lock</p>
      </div>

      <Statsbar
        recordCount={records.length}
        decryptedCount={Object.keys(decrypted).length}
      />

      <div className="grid">
        <RecordForm
          onSubmit={handleFormSubmit}
          initialValues={editState}
          isLoading={Boolean(loading.form)}
          onCancelEdit={() => setEditState(null)}
        />
        <RecordList
          records={records}
          decrypted={decrypted}
          loading={loading}
          onToggleDecrypt={handleToggleDecrypt}
          onEdit={handleEdit}
          onDelete={deleteRecord}
        />
      </div>

      <Toast message={message} />
    </div>
  );
}