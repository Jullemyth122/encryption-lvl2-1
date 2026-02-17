// ─────────────────────────────────────────────────────────────────────────────
// Crypto configuration — all magic numbers live here
//
// PBKDF2_ITERATIONS: OWASP 2023 recommendation for PBKDF2-HMAC-SHA256 is
// 600,000 iterations. Higher = slower to brute-force stolen hashes.
// Ref: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
// ─────────────────────────────────────────────────────────────────────────────

export const PBKDF2_ITERATIONS = 600_000;    // was 100k — OWASP 2023 minimum
export const AES_KEY_LENGTH = 256;         // bits
export const IV_LENGTH = 12;          // bytes  (96-bit IV for AES-GCM)
export const SALT_LENGTH = 32;          // bytes  (256-bit per-record salt)
export const HMAC_SALT_SUFFIX = ":hmac";     // domain-separates AES key from HMAC key
export const AUTO_LOCK_MS = 5 * 60 * 1000; // 5 min inactivity → lock