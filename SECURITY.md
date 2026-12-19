# Security Policy

## Scope

`bitcoin-cryptography-academy` is an offline, zero-dependency educational curriculum. It does not handle private keys, sign transactions, connect to the Bitcoin network, or make outbound HTTP requests.

## Browser UI Hardening

The Course Reader (`ui/index.html`) enforces a strict Content Security Policy:

```
default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'none';
```

All rendering uses safe DOM APIs (`textContent`, `createElement`) with no `innerHTML` injection and no inline `<script>` or `<style>` blocks.

## Reporting a Vulnerability

If you discover a security issue (for example, a CSP bypass, DOM injection, or unsafe handling in the CLI), please report it privately through GitHub Security Advisories for this repository instead of opening a public issue.
