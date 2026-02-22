[<- Previous: Contributing](11-contributing.md) | [Next: Glossary ->](glossary.md)

---

# Troubleshooting & FAQ

## Common Errors

### `command not found: node`

Node.js isn't installed or isn't on your PATH. Install it from [nodejs.org](https://nodejs.org).

### `Cannot find module 'deterministic-labels'`

Run `npm install` in your project directory. Make sure `deterministic-labels` is in your `package.json` dependencies.

### `Client name must be at least 3 characters long`

Client names must be 3–63 characters. Route names must be 2–16 characters. Check your inputs.

### `Client name contains invalid characters`

Only letters, numbers, and hyphens are allowed. No underscores, spaces, or special characters. Client names can't start/end with a hyphen or contain `--`.

## FAQ

### My label changes every time I run my code

Labels are deterministic — same input always gives the same output. If your label changes, your inputs are changing. Check for dynamic values (timestamps, random IDs) in your client or route names.

### What about hash collisions?

With 753 million trilabel combinations, collisions are statistically unlikely for typical use cases. If you need stronger guarantees, you can add a collision check in your application layer.

### Does this work in the browser?

No. The library uses Node.js built-in modules (`crypto` and `fs`) and is designed for server-side use.

### Why 35 words per letter?

It balances variety (910 total words per collection) with package size. Enough for 753M+ combinations while keeping the JSON files small.

### Can I use this with JavaScript instead of TypeScript?

Yes. The library compiles to JavaScript and works with `require()` out of the box. TypeScript types are available automatically for editors that support them.

### What is RFC 1035?

It defines DNS hostname rules. Client name validation follows these rules so generated labels are valid as DNS subdomains.

### Why does `generateUrl()` have a hardcoded exception key?

The `generateUrl()` export is a legacy API with `'sportbuddy'` hardcoded. Use `createLabels()` instead — it lets you set any exception key (or none).

### Will adding words to the collections break existing labels?

Yes. The word selection uses modulo arithmetic (`% words.length`), so changing the number of words per letter changes which word gets selected. This is a breaking change.

---

[<- Previous: Contributing](11-contributing.md) | [Next: Glossary ->](glossary.md)
