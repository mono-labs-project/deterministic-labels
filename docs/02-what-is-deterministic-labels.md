[<- Previous: Prerequisites](01-prerequisites.md) | [Next: Quickstart ->](03-quickstart.md)

---

# What Is deterministic-trilabel?

## The Problem

You run a multi-tenant service where each company needs unique, human-readable subdomains for each of their routes (`app`, `api`, `dashboard`). You don't want random strings like `x7f2k9`, and you don't want a database to maintain URL mappings.

## The Solution

`deterministic-trilabel` takes a client name and route name and produces a memorable label:

```
("acme-corp", "app")   →   "vivid-gather-tiger"
("acme-corp", "api")   →   "tired-direct-lance"
("globex",    "app")   →   "frank-depend-tent"
```

**Deterministic** means the same input always produces the same output — like a toaster. No randomness, no database, no coordination needed.

```
                     ┌────────────────────────────┐
  client: "acme-corp"│                            │
  ──────────────────>│  deterministic-trilabel     │──> "vivid-gather-tiger"
  route:  "app"      │                            │
                     └────────────────────────────┘
```

## Why Human-Readable?

```
x7f2k9q3.yourapp.com            ← hard to remember, easy to mistype
vivid-gather-tiger.yourapp.com   ← memorable, easy to share verbally
```

---

[<- Previous: Prerequisites](01-prerequisites.md) | [Next: Quickstart ->](03-quickstart.md)
