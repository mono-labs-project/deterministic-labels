[<- Previous: Contributing](11-contributing.md) | [Next: Glossary ->](glossary.md)

---

# Troubleshooting & FAQ

## Common Errors

### `command not found: node`

Node.js isn't installed or isn't on your PATH. Install it from [nodejs.org](https://nodejs.org).

### `Cannot find module 'deterministic-trilabel'`

Run `npm install` in your project directory. Make sure `deterministic-trilabel` is in your `package.json` dependencies.

### `Client name must be at least 3 characters long`

Client names must be 3–63 characters. Route names must be 2–16 characters. Check your inputs.

### `Client name contains invalid characters`

Only letters, numbers, and hyphens are allowed. No underscores, spaces, or special characters. Client names can't start/end with a hyphen or contain `--`.

### `GUID must be a valid UUID`

When using GUID mode (`useGuids: true`), the input must be a valid UUID — 32 hex characters, with or without hyphens.

## FAQ

### My label changes every time I run my code

Labels are deterministic — same input always gives the same output. If your label changes, your inputs are changing. Check for dynamic values (timestamps, random IDs) in your client or route names.

### What about collisions?

With 753 million trilabel combinations, the [birthday paradox](https://en.wikipedia.org/wiki/Birthday_problem) means collision probability grows quadratically:

| Input pairs | Collision probability |
|------------|---------------------|
| 1,000 | 0.066% |
| 5,000 | 1.6% |
| ~32,000 | 50% |

For most deployments with fewer than 1,000 active label pairs, collision risk is negligible. Use `checkCollisions()` to verify uniqueness for your input set, or enable `appendNumbers` to effectively eliminate collisions with a numeric suffix.

### Does this work in the browser?

No. The library uses Node.js built-in modules (`crypto`) and is designed for server-side use.

### Why 35 words per letter?

It balances variety (910 total words per collection) with package size. Enough for 753M+ combinations while keeping the word files small.

### Can I use this with JavaScript instead of TypeScript?

Yes. The library compiles to JavaScript and works with `require()` out of the box. TypeScript types are available automatically for editors that support them.

### What is RFC 1035?

It defines DNS hostname rules. Client name validation follows these rules so generated labels are valid as DNS subdomains.

### What is `generateUrl()`?

The `generateUrl()` export is a legacy API that always generates trilabels. Use `createLabels()` instead — it's more flexible and supports all modes.

### Will adding words to the collections break existing labels?

Yes. The word selection uses rejection sampling with modulo indexing against a flat 910-word array, so changing the number of words per letter changes which word gets selected. This is a breaking change.

### What is GUID mode?

GUID mode (`useGuids: true`) lets you pass a UUID as input instead of a client + route pair. The GUID's raw bytes are used directly for word selection — no hashing needed since GUIDs already contain sufficient entropy. See [Modes & Options](06-modes-and-options.md).

### What does `appendNumbers` do?

It appends a decimal numeric suffix derived from unused hash/GUID bytes to the label, effectively eliminating collisions. Use `shortSuffix: true` for a compact 10-digit suffix. See [API Reference](05-api-reference.md).

### How do I check for collisions?

Use the `checkCollisions()` function — pass an array of `{ clientName, routeName }` pairs and it returns any labels that appear more than once. See [API Reference](05-api-reference.md).

---

[<- Previous: Contributing](11-contributing.md) | [Next: Glossary ->](glossary.md)
