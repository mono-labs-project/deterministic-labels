[<- Previous: Modes & Options](06-modes-and-options.md) | [Next: Real-World Use Cases ->](08-real-world-use-cases.md)

---

# How It Works Under the Hood

> You don't need this section to use the library. It's for the curious.

All source code lives in `src/index.ts`. Here's the pipeline:

## Full Pipeline (Standard Mode)

```
  "acme-corp", "app"
         │
         ▼
  ┌─────────────────┐
  │  validateInput() │  Check length, characters, hyphens
  └────────┬────────┘
           ▼
  ┌─────────────────────────────┐
  │  generateDeterministicHash() │  SHA-256("acme-corp-app") → 32-byte Buffer
  └────────┬────────────────────┘
           ▼
  ┌──────────────────────┐
  │  getWordFromFlat()   │ x3 (adjective, verb, noun)
  │                      │
  │  bytes[0:2] → UInt16BE → reject if >= 65520
  │  val % 910 → index into flat 910-word array
  └────────┬─────────────┘
           ▼
     "adjective-verb-noun"
```

## Step 1: Input Validation — `validateInput()`

Lowercases and trims the input, then checks:

- **Length** — client: 3–63 chars, route: 2–16 chars
- **Pattern** — client must match `/^[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?$/` (RFC 1035), route must match `/^[a-zA-Z0-9-]+$/`
- **Client-specific** — no consecutive hyphens (`--`), can't start/end with `-`

Throws descriptive errors on validation failure.

## Step 2: Hash Generation — `generateDeterministicHash()`

Concatenates `clientName-routeName` and runs it through Node's `crypto.createHash('sha256')`, returning a raw Buffer (not a hex string):

```javascript
const input = `${clientName}-${routeName}`;
return createHash('sha256').update(input).digest();
```

The 32-byte Buffer provides the raw bytes used for word selection and numeric suffixes.

## Step 3: Word Selection — `getWordFromFlat()`

At startup, each word collection (adjectives, verbs, nouns) is flattened from a letter-grouped structure into a single 910-element array using `flattenCollection()`. This allows uniform indexing without the two-level letter → word lookup.

The function reads 2 bytes from the hash buffer as a 16-bit unsigned integer (range 0–65535) and uses **rejection sampling** to ensure perfectly uniform word distribution:

```javascript
const val = hashBuffer.readUInt16BE(primaryByteOffset);
if (val < REJECTION_THRESHOLD) {     // 65520 = 72 × 910
  return flatCollection[val % 910];
}
// Fallback: try subsequent non-overlapping 2-byte slots
```

Values >= 65520 are rejected because 65536 is not evenly divisible by 910 — the 16 values in 65520–65535 would cause certain words to appear slightly more often (modulo bias). Rejected values fall through to subsequent non-overlapping byte offsets (stepping by 6 to avoid overlapping with other word selections).

Byte offsets: adjective at 0, verb at 2, noun at 4.

## Step 4: Assembly

```javascript
return `${adjective}-${verb}-${noun}`;   // trilabel
return `${adjective}-${noun}`;           // bilabel
```

## GUID Mode Pipeline

When `useGuids` is enabled, the pipeline skips hashing entirely. The UUID string is parsed into a 16-byte Buffer directly using `validateGuid()`:

```
"550e8400-e29b-41d4-a716-446655440000"
         │
         ▼
  Strip hyphens → parse as hex → 16-byte Buffer
         │
         ▼
  getWordFromFlat() x3 (same rejection sampling, same byte offsets)
         │
         ▼
  "yummy-divide-ticket"
```

Since GUIDs already contain sufficient entropy, no SHA-256 step is needed.

## Append Numbers Pipeline

When `appendNumbers` is enabled, unused bytes from the hash/GUID buffer are converted to a decimal numeric suffix using `bufferToDecimal()`:

- **Standard mode**: uses bytes 6–17 (12 bytes / 96 bits) from the SHA-256 hash
- **GUID mode**: uses bytes 6–15 (10 bytes / 80 bits) from the GUID buffer
- **Short suffix** (`shortSuffix: true`): uses only 4 bytes for a compact 10-digit max suffix

The function converts the byte range to a hex string, then to a BigInt decimal:

```javascript
function bufferToDecimal(buf, start, end) {
  let hex = '';
  for (let i = start; i < end; i++) {
    hex += buf[i].toString(16).padStart(2, '0');
  }
  return BigInt('0x' + hex).toString(10);
}
```

## ExceptionKeyManager

A singleton class that stores the exception key and composite URL setting. It exists for backwards compatibility with the legacy `generateUrl()` export. The `createLabels()` function captures options locally in a closure, making each generator independent, but also updates the singleton for legacy support.

## Word Collection Structure

Each TypeScript file (`src/data/adjectives.ts`, `verbs.ts`, `nouns.ts`) exports a typed `WordCollections` object mapping letters to arrays:

```typescript
import { WordCollections } from '../types';

export const adjectives: WordCollections = {
  a: ['able', 'active', 'actual', ...],   // 35 words
  b: ['bad', 'basic', 'beautiful', ...],   // 35 words
  ...
  z: ['zany', 'zealous', 'zen', ...]       // 35 words
};
```

At startup, `flattenCollection()` merges these into a single 910-element array for uniform indexing.

---

[<- Previous: Modes & Options](06-modes-and-options.md) | [Next: Real-World Use Cases ->](08-real-world-use-cases.md)
