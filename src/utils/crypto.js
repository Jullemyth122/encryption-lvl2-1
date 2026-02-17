// ─────────────────────────────────────────────────────────────────────────────
// utils/crypto.js  —  Level 2 encryption layer
//
// Key design changes vs Level 1:
//  • Functions accept a pre-derived CryptoKey (from useKeySession) instead of
//    re-deriving on every call.  Avoids 600k PBKDF2 iterations per operation.
//  • Per-record random salt — identical plaintexts produce different ciphertexts
//    even across records.
//  • HMAC-SHA256 signature appended to every encrypted payload — detects tampering
//    before decryption is attempted.
//  • All output packed into one Base64 blob: [salt | iv | hmac | ciphertext]
// ─────────────────────────────────────────────────────────────────────────────

import {
    PBKDF2_ITERATIONS,
    AES_KEY_LENGTH,
    IV_LENGTH,
    SALT_LENGTH,
    HMAC_SALT_SUFFIX,
} from "../constants/crypto";

const enc = new TextEncoder();
const dec = new TextDecoder();

// ── Key derivation (called ONCE per session by useKeySession) ─────────────
// Returns { aesKey, hmacKey } — both non-extractable, held only in RAM.
// Non-extractable means the raw key bytes can never be read back out via JS,
// even by injected XSS scripts.

export async function deriveSessionKeys(password, salt) {
    const keyMaterial = await crypto.subtle.importKey(
        "raw",
        enc.encode(password),
        "PBKDF2",
        false,
        ["deriveKey", "deriveBits"]
    );

    // AES-GCM key  ────────────────────────────────────────────────────────────
    const aesKey = await crypto.subtle.deriveKey(
        {
            name: "PBKDF2",
            salt,
            iterations: PBKDF2_ITERATIONS,
            hash: "SHA-256",
        },
        keyMaterial,
        { name: "AES-GCM", length: AES_KEY_LENGTH },
        false,                // non-extractable ← hacker cannot read raw bytes
        ["encrypt", "decrypt"]
    );

    // HMAC key  (same password, salt + suffix → different key space) ──────────
    // Domain separation prevents related-key attacks between AES and HMAC.
    const hmacSalt = enc.encode(
        Array.from(salt).map((b) => String.fromCharCode(b)).join("") + HMAC_SALT_SUFFIX
    );

    const hmacKey = await crypto.subtle.deriveKey(
        {
            name: "PBKDF2",
            salt: hmacSalt,
            iterations: PBKDF2_ITERATIONS,
            hash: "SHA-256",
        },
        keyMaterial,
        { name: "HMAC", hash: "SHA-256" },
        false,                // non-extractable
        ["sign", "verify"]
    );

    return { aesKey, hmacKey };
}

// ── Encrypt ───────────────────────────────────────────────────────────────
// Layout of returned Base64 blob:
//   [ 32 bytes salt | 12 bytes IV | 32 bytes HMAC | N bytes ciphertext ]
//
// The per-record salt is used to verify the HMAC (it's not secret, just
// unique per record so MAC tags can't be swapped between records).

export async function encryptField(plaintext, { aesKey, hmacKey }) {
    const recordSalt = crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
    const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));

    // 1. Encrypt
    const ciphertext = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        aesKey,
        enc.encode(plaintext)
    );

    // 2. Sign: HMAC over (salt + iv + ciphertext) — binds all three together
    const toSign = new Uint8Array(
        recordSalt.byteLength + iv.byteLength + ciphertext.byteLength
    );
    toSign.set(recordSalt, 0);
    toSign.set(iv, recordSalt.byteLength);
    toSign.set(new Uint8Array(ciphertext), recordSalt.byteLength + iv.byteLength);

    const hmac = await crypto.subtle.sign("HMAC", hmacKey, toSign);

    // 3. Pack: salt | iv | hmac | ciphertext → Base64
    const packed = new Uint8Array(
        SALT_LENGTH + IV_LENGTH + hmac.byteLength + ciphertext.byteLength
    );
    let offset = 0;
    packed.set(recordSalt, offset); offset += SALT_LENGTH;
    packed.set(iv, offset); offset += IV_LENGTH;
    packed.set(new Uint8Array(hmac), offset); offset += hmac.byteLength;
    packed.set(new Uint8Array(ciphertext), offset);

    return btoa(String.fromCharCode(...packed));
}

// ── Decrypt ───────────────────────────────────────────────────────────────
// Unpacks the blob, verifies HMAC FIRST, then decrypts.
// Throws a typed error so the caller can distinguish tamper vs wrong key.

export async function decryptField(base64, { aesKey, hmacKey }) {
    const HMAC_LENGTH = 32; // SHA-256 → 32 bytes

    const packed = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    let offset = 0;

    const recordSalt = packed.slice(offset, offset += SALT_LENGTH);
    const iv = packed.slice(offset, offset += IV_LENGTH);
    const hmac = packed.slice(offset, offset += HMAC_LENGTH);
    const ciphertext = packed.slice(offset);

    // 1. Verify HMAC before doing ANY decryption (prevent padding oracle etc.)
    const toVerify = new Uint8Array(
        recordSalt.byteLength + iv.byteLength + ciphertext.byteLength
    );
    toVerify.set(recordSalt, 0);
    toVerify.set(iv, recordSalt.byteLength);
    toVerify.set(ciphertext, recordSalt.byteLength + iv.byteLength);

    const valid = await crypto.subtle.verify("HMAC", hmacKey, hmac, toVerify);
    if (!valid) throw new Error("TAMPERED: HMAC verification failed");

    // 2. Decrypt
    try {
        const plaintext = await crypto.subtle.decrypt(
            { name: "AES-GCM", iv },
            aesKey,
            ciphertext
        );
        return dec.decode(plaintext);
    } catch {
        throw new Error("DECRYPTION_FAILED: Wrong key or corrupted data");
    }
}