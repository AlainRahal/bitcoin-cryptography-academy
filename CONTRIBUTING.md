# Contributing

Contributions that improve technical accuracy, clarity, quiz explanations, or offline accessibility are welcome.

## Guidelines

1. Keep the repository **zero-dependency** (pure Node.js ES Modules, `node >= 20`).
2. Do not add network calls, telemetry, or external CDN assets to `ui/`.
3. Preserve the strict CSP in `ui/index.html` and avoid inline scripts or styles.
4. Keep every module quiz to four clear options with a concise, technically accurate `explanation`.
5. Run the test suite before submitting a pull request:

```bash
node --test
```

## Pull Request Checklist

- [ ] All tests pass with `node --test`.
- [ ] `node src/cli.js list`, `node src/cli.js module 01`, and `node src/cli.js progress` execute cleanly.
- [ ] No personal information, credentials, or external runtime dependencies were added.
