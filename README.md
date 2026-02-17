# 🔐 CRUD Encryption (Level 2)

A high-security React-based CRUD application implementing defense-in-depth cryptographic patterns. This project moves beyond simple "Level 1" encryption by incorporating authenticated encryption, tamper detection, and session-based key management.

## 🚀 Key Features

- **Authenticated Encryption**: Uses **AES-GCM-256** to ensure both confidentiality and integrity of stored data.
- **Tamper Detection**: Every record is signed with **HMAC-SHA256**. The application verifies the signature before attempting decryption, detecting any unauthorized data modification.
- **Hardened Key Derivation**: Implements **PBKDF2-HMAC-SHA256** with **600,000 iterations** (OWASP 2023 Recommendation), significantly increasing the cost of brute-force attacks.
- **Secure Key Lifecycle**:
  - Keys are derived once per session and held only in non-extractable JavaScript memory.
  - **Zero-Knowledge Architecture**: The original password is never stored or sent to any server.
  - **Auto-Lock**: Inactivity timer (5 minutes) wipes session keys from RAM, requiring re-authentication.
- **Per-Record Salting**: Uses unique 256-bit random salts for every record, ensuring identical plaintexts produce completely different ciphertexts.

## 🛠️ Technical Stack

- **Framework**: [React 19](https://react.dev/)
- **Build Tool**: [Vite 7](https://vite.dev/)
- **Crypto Engine**: Native [Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API) (SubtleCrypto)
- **Styling**: Vanilla CSS (Modern CSS variables and grid/flexbox)

## 📦 Getting Started

1. **Clone and Install**
   ```bash
   npm install
   ```

2. **Launch Development Server**
   ```bash
   npm run dev
   ```

3. **Security Note**
   This application is designed for local-first or client-side encrypted storage. Ensure you remember your master key, as there is no recovery mechanism for lost passwords by design.

---

*Level 2 Implementation — Security through Authenticated Encryption and Tamper Proofing.*
