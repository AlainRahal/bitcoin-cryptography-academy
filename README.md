# bitcoin-cryptography-academy

**Coursera-Style, Offline-First 6-Module Bitcoin & Applied Cryptography Course** — By **[Alain Rahal](https://alainrahal.github.io/)**

Pairs directly with **[`bitcoin-cryptography-verifier`](https://github.com/AlainRahal/bitcoin-cryptography-verifier)** so every chapter connects real mathematical theory to executable terminal verification labs.

---

## Architecture

```mermaid
flowchart LR
  UI["ui/ (Interactive Course Reader)"] --> Curriculum["src/curriculum.js (6 Modules, 18 Sections)"]
  CLI["src/cli.js (list / module / progress)"] --> Curriculum
  Tests["test/curriculum.test.js (node:test 4/4)"] --> Curriculum
  Curriculum --> Lab["bitcoin-cryptography-verifier Labs"]
```

## Measured Behavior

| Check | Result |
|---|---|
| Automated unit test suite (`node --test`) | **4 / 4 passing** |
| Curriculum depth | **6 modules · 18 textbook sections · 255 min** |
| External runtime dependencies | **0** (Node.js standard library only) |
| Offline UI security | Strict CSP (`connect-src 'none'`), zero inline styles |

## Syllabus (`src/curriculum.js`)

| # | Module | Core Topics |
|---|---|---|
| `01` | Cryptographic Hashing | SHA-256 64 rounds, Merkle–Damgård, `HASH256`, `HASH160`, birthday bounds |
| `02` | Keys & `secp256k1` Signatures | Elliptic curve math, ECDSA nonce-reuse (`RFC 6979`), `BIP-340` Schnorr & `MuSig2` |
| `03` | Addresses & Checksums | `Base58Check`, `BIP-173` Bech32, `BIP-350` Bech32m polymod |
| `04` | Blocks, Merkle Trees & SPV | 80-byte headers, odd-leaf duplication, `CVE-2012-2459`, `O(log n)` SPV proofs |
| `05` | Consensus & Proof-of-Work | `nBits` compact target, 2,016-block retargeting, cumulative chainwork |
| `06` | Post-Quantum Readiness | Shor vs. Grover, `BIP-360` P2QRH, NIST FIPS 204 (`ML-DSA`) & FIPS 205 (`SLH-DSA`) |

## Quick Start

```bash
npm test
node src/cli.js list
node src/cli.js module 01
node src/cli.js progress 01,02
```

## Roadmap & Changelog
- See [ROADMAP.md](ROADMAP.md) and [CHANGELOG.md](CHANGELOG.md).
- Contributions welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).
