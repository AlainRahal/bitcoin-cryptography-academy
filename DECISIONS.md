# Architectural & Curriculum Decisions

## 1. Educational Scope

This repository is intentionally limited to a structured, self-paced 6-module curriculum covering Bitcoin's core cryptographic primitives, encodings, verification model, and post-quantum readiness. It deliberately omits wallet management, key generation for real funds, or live network broadcasting.

## 2. Why the Curriculum Links to `bitcoin-cryptography-verifier`

Each module includes a `labCommand` pointing to the sibling companion tool `bitcoin-cryptography-verifier` rather than re-implementing cryptographic verification inside this package. Separating the curriculum layer from the verification engine keeps both repositories focused, auditable, and independently testable:

- `bitcoin-cryptography-academy` owns the syllabus, quiz scoring, progress math, and offline Course Reader.
- `bitcoin-cryptography-verifier` owns the executable verification labs (hashing, addresses, Merkle proofs, and PoW checks).

## 3. Zero-Dependency Pure ES Modules

Using native Node.js (`>= 20`) ES Modules with no third-party dependencies guarantees that the same `src/curriculum.js` module runs unmodified in both the Node CLI/test runner and the browser-based offline Course Reader.

## 4. Offline-First Strict CSP

The UI declares `connect-src 'none'` so it cannot make outbound requests even if opened on a networked machine. Progress persistence uses local browser storage only, with graceful fallback if storage is disabled.
