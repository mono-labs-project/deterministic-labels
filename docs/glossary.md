[<- Previous: Troubleshooting & FAQ](12-troubleshooting-and-faq.md)

---

# Glossary

**API** — Application Programming Interface. The set of functions a library exposes for you to use.

**Append Numbers** — An option that appends a decimal numeric suffix derived from unused hash or GUID bytes, effectively eliminating label collisions.

**Bilabel** — A two-word label in `adjective-noun` format (e.g., `vivid-tiger`).

**Birthday Paradox** — A probability result showing that in a set of randomly chosen values, the chance of any two matching grows quadratically. With 753M trilabel combinations, there is a 50% collision probability at around 32,000 inputs.

**CLI** — Command Line Interface. A text-based way to interact with programs via a terminal.

**Clone** — Copying a Git repository to your local machine with `git clone`.

**Collision** — When two different inputs produce the same output label. Inherent in any system that maps a large input space to a smaller output space.

**Composite URL** — A URL in `client-route` format (e.g., `manchester-city-app`) instead of word labels.

**Dependency** — A package your project relies on. `deterministic-trilabel` has zero runtime dependencies.

**Deterministic** — Given the same input, always produces the same output. No randomness.

**DNS** — Domain Name System. Translates domain names (like `example.com`) to IP addresses.

**Exception Key** — A client name that bypasses label generation, returning the route name as-is.

**Fork** — A personal copy of a GitHub repository where you can make changes independently.

**Git** — A version control system for tracking changes to code over time.

**GUID** — Globally Unique Identifier, also known as UUID. A 128-bit identifier typically represented as 32 hexadecimal characters. Used as an alternative input mode in `deterministic-trilabel`.

**Hash** — A fixed-length output produced by a hash function from any input. Used here to select words deterministically.

**Hex** — Hexadecimal. A base-16 number system using digits 0-9 and letters a-f.

**Jest** — A JavaScript testing framework used by this project to run tests.

**JSON** — JavaScript Object Notation. A lightweight data interchange format.

**Lint** — Automated code analysis to catch errors and enforce style rules. This project uses ESLint.

**Modulo** — The remainder after division (e.g., `161 % 26 = 5`). Used in combination with rejection sampling to map hash values to array indices.

**Multi-tenant** — An application architecture where one codebase serves multiple customers (tenants), each with isolated data.

**Node.js** — A JavaScript runtime that lets you run JavaScript outside a web browser.

**npm** — Node Package Manager. The tool for installing and managing JavaScript packages.

**Package** — A reusable bundle of code distributed through npm.

**Pull Request (PR)** — A request to merge your code changes into a repository on GitHub.

**RFC** — Request for Comments. A formal standards document. RFC 1035 defines DNS hostname rules.

**Rejection Sampling** — A technique for achieving perfectly uniform random selection. Values that would introduce modulo bias (those >= 65520 in a 16-bit range) are discarded and a fallback value is used instead.

**SHA-256** — Secure Hash Algorithm 256-bit. A cryptographic hash function that produces 32 bytes (256 bits) of output.

**Short Suffix** — An option used with `appendNumbers` that produces a compact 10-digit numeric suffix (4 bytes / 32 bits) instead of the full-length suffix.

**Singleton** — A design pattern that restricts a class to a single instance. Used by `ExceptionKeyManager`.

**Subdomain** — The part before the main domain (e.g., `vivid-gather-tiger` in `vivid-gather-tiger.example.com`).

**Trilabel** — A three-word label in `adjective-verb-noun` format (e.g., `vivid-gather-tiger`).

**TypeScript** — A superset of JavaScript that adds static type checking. Compiles to plain JavaScript.

---

[<- Previous: Troubleshooting & FAQ](12-troubleshooting-and-faq.md)
