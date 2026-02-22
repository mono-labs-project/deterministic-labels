[<- Previous: Quickstart](03-quickstart.md) | [Next: API Reference ->](05-api-reference.md)

---

# Core Concepts

## Hashing

A **hash function** takes any input and produces a fixed-length output. Same input always yields the same output, different inputs yield different outputs (with overwhelming probability), and you can't reverse it.

`deterministic-labels` uses **SHA-256**, which produces a 64-character hex string:

```
"acme-corp-app"  →  "a1b2c3d4e5f6..."  (64 hex chars)
```

## Word Collections

Three JSON files, each with **910 words** (35 per letter, A-Z):

| Collection | Examples |
|-----------|---------|
| Adjectives | able, bold, calm, deep, eager... |
| Verbs | act, build, carry, dare, earn... |
| Nouns | ace, badge, cabin, dawn, eagle... |

## Hash to Label Pipeline

```
1. Combine inputs       "acme-corp" + "-" + "app"
2. SHA-256 hash         → "a1b2c3d4e5f6a7b8..."
3. Select adjective     hex[0:2] → letter index, hex[2:4] → word index
4. Select verb          hex[4:6] → letter index, hex[6:8] → word index
5. Select noun          hex[8:10] → letter index, hex[10:12] → word index
6. Join with hyphens    → "adjective-verb-noun"
```

Each word selection uses 2 hex chars for a letter (mod 26 → a-z) and 2 hex chars for a word within that letter (mod 35).

## Combinations

```
910 x 910 x 910 = 753,571,000 trilabel combinations (~29.5 bits of entropy)
910 x 910       =     828,100 bilabel combinations
```

## TypeScript

The library is written in TypeScript but compiles to JavaScript. You can use it from plain JS — TypeScript types are available automatically if your editor supports them.

---

[<- Previous: Quickstart](03-quickstart.md) | [Next: API Reference ->](05-api-reference.md)
