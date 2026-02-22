[<- Previous: Modes & Options](06-modes-and-options.md) | [Next: Real-World Use Cases ->](08-real-world-use-cases.md)

---

# How It Works Under the Hood

> You don't need this section to use the library. It's for the curious.

All source code lives in `src/index.ts`. Here's the pipeline:

## Full Pipeline

```
  "acme-corp", "app"
         │
         ▼
  ┌─────────────────┐
  │  validateInput() │  Check length, characters, hyphens
  └────────┬────────┘
           ▼
  ┌─────────────────────────────┐
  │  generateDeterministicHash() │  SHA-256("acme-corp-app") → 64 hex chars
  └────────┬────────────────────┘
           ▼
  ┌──────────────────────┐
  │  getWordFromCollection│ x3 (adjective, verb, noun)
  │                      │
  │  hex[0:2] → % 26 → letter     (e.g., 'f')
  │  hex[2:4] → % 35 → word index (e.g., 3rd 'f' word)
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

Concatenates `clientName-routeName` and runs it through Node's `crypto.createHash('sha256')`:

```javascript
const input = `${clientName}-${routeName}`;
return createHash('sha256').update(input).digest('hex');
```

## Step 3: Word Selection — `getWordFromCollection()`

Takes the hash, an offset, and a word collection. Uses 4 hex characters (2 for letter, 2 for word):

```javascript
const letterIndex = parseInt(hash.substring(offset, offset + 2), 16) % 26;
const letter = String.fromCharCode(97 + letterIndex);       // 'a' through 'z'

const words = collection[letter];
const wordIndex = parseInt(hash.substring(offset + 2, offset + 4), 16) % words.length;

return words[wordIndex];
```

Each word type uses a different offset into the hash: adjective at 0, verb at 4, noun at 8.

## Step 4: Assembly

```javascript
return `${adjective}-${verb}-${noun}`;   // trilabel
return `${adjective}-${noun}`;           // bilabel
```

## ExceptionKeyManager

A singleton class that stores the exception key and composite URL setting. It exists for backwards compatibility with the legacy `generateUrl()` export. The `createLabels()` function captures options locally in a closure, making each generator independent, but also updates the singleton for legacy support.

## Word Collection Structure

Each JSON file (`src/data/adjectives.json`, `verbs.json`, `nouns.json`) maps letters to arrays:

```json
{
  "a": ["able", "active", "actual", ...],   // 35 words
  "b": ["bad", "basic", "beautiful", ...],   // 35 words
  ...
  "z": ["zany", "zealous", "zen", ...]       // 35 words
}
```

---

[<- Previous: Modes & Options](06-modes-and-options.md) | [Next: Real-World Use Cases ->](08-real-world-use-cases.md)
