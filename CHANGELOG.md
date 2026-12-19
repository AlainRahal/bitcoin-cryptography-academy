# Changelog

All notable changes to `bitcoin-cryptography-academy` are documented in this file.

## [1.0.0] - 2026-12-19
### Added
- Coursera-style 6-module Bitcoin & Applied Cryptography curriculum (`src/curriculum.js`, `255` min total):
  - 18 textbook-depth sections (`3` per module) with real formulas, code examples, `CVE-2012-2459`, `RFC 6979`, `BIP-340`, `BIP-350`, `nBits` retargeting, and `BIP-360` / NIST FIPS 204/205
  - Self-check quizzes (`scoreQuiz`) and deduplicated progress tracking (`getCourseProgress`)
- CLI (`src/cli.js`) supporting `list`, `module <id>`, and `progress`
- Automated `node:test` suite (`4/4` passing)
- Offline dark/emerald Course Reader UI (`ui/index.html`, `ui/styles.css`, `ui/app.js`) with strict CSP (`connect-src 'none'`), zero inline styles, styled `<pre><code>` blocks, Copy Lab Command button, persistent `localStorage` progress, completion checkmarks (`✓`), and Reset Progress
- Repository hygiene: MIT `LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`, `DECISIONS.md`, and GitHub Actions CI (`.github/workflows/ci.yml`)
