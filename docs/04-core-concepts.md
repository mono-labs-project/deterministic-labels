[<- Previous: Quickstart](03-quickstart.md) | [Next: API Reference ->](05-api-reference.md)

---

# Core Concepts

## Hashing

A **hash function** takes any input and produces a fixed-length output. Same input always yields the same output, different inputs yield different outputs (with overwhelming probability), and you can't reverse it.

`deterministic-trilabel` uses **SHA-256**, which produces 32 bytes (256 bits) of output:

```
"acme-corp-app"  →  <32 bytes>
```

## Word Collections

Three TypeScript files, each with **910 words** (35 per letter, A-Z):

| Collection | Examples |
|-----------|---------|
| Adjectives | able, bold, calm, deep, eager... |
| Verbs | act, build, carry, dare, earn... |
| Nouns | ace, badge, cabin, dawn, eagle... |

Each collection is flattened into a single 910-element array at startup for uniform indexing.

## Hash to Label Pipeline

```
1. Combine inputs       "acme-corp" + "-" + "app"
2. SHA-256 hash         → 32-byte Buffer
3. Select adjective     bytes[0:2] → 16-bit value, rejection sampling → index into 910-word array
4. Select verb          bytes[2:4] → same process
5. Select noun          bytes[4:6] → same process
6. Join with hyphens    → "adjective-verb-noun"
```

Each word selection reads 2 bytes as a 16-bit unsigned integer (range 0–65535). Values >= 65520 are rejected to eliminate modulo bias (65520 is the largest multiple of 910 that fits in 16 bits). The accepted value is reduced mod 910 to index into the flat word array.

## Combinations

```
910 x 910 x 910 = 753,571,000 trilabel combinations (~29.5 bits of entropy)
910 x 910       =     828,100 bilabel combinations  (~19.7 bits of entropy)
```

## Collision Properties

With 753 million trilabel combinations, the [birthday paradox](https://en.wikipedia.org/wiki/Birthday_problem) means collision probability grows quadratically with the number of inputs:

| Input pairs | Collision probability |
|------------|---------------------|
| 1,000 | 0.066% |
| 5,000 | 1.6% |
| 10,000 | 6.4% |
| ~32,000 | 50% |

Use `appendNumbers` to add a numeric suffix that effectively eliminates collisions, or use `checkCollisions()` to verify uniqueness for your input set. See the [API Reference](05-api-reference.md) for details.

## TypeScript

The library is written in TypeScript but compiles to JavaScript. You can use it from plain JS — TypeScript types are available automatically if your editor supports them.

---

[<- Previous: Quickstart](03-quickstart.md) | [Next: API Reference ->](05-api-reference.md)
