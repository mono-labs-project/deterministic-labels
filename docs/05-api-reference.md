[<- Previous: Core Concepts](04-core-concepts.md) | [Next: Modes & Options ->](06-modes-and-options.md)

---

# API Reference

## `createLabels(options)` — Primary API

Creates and returns a URL generator function.

### Options

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `exceptionKey` | `string` | `undefined` | Client name that bypasses generation (returns route as-is) |
| `useCompositeUrls` | `boolean` | `false` | Return `client-route` format instead of word labels |
| `generatesTrilabel` | `boolean` | `true` | `true` = adjective-verb-noun, `false` = adjective-noun |
| `useGuids` | `boolean` | `false` | Use UUID/GUID as input. When `true`, only `appendNumbers` may be used alongside it |
| `appendNumbers` | `boolean` | `false` | Append a decimal numeric suffix from unused hash/GUID bytes for collision elimination |
| `shortSuffix` | `boolean` | `false` | Use compact 10-digit suffix (4 bytes). Requires `appendNumbers` |

### Return Type

```typescript
(clientName: string, routeName?: string, trilabel?: boolean) => string
```

- In standard mode, pass `clientName` and `routeName`. The optional third parameter `trilabel` overrides the default mode for that call.
- In GUID mode (`useGuids: true`), pass the UUID as the first argument. Accepts with or without hyphens (32 hex characters). The second and third parameters are ignored.

### Examples

```javascript
const { createLabels } = require('deterministic-trilabel');

// Default: trilabel mode
const gen = createLabels({});
gen('acme-corp', 'app');          // "vivid-gather-tiger"

// With exception key
const gen2 = createLabels({ exceptionKey: 'mycompany' });
gen2('mycompany', 'app');         // "app" (bypassed)
gen2('acme-corp', 'app');         // "vivid-gather-tiger"

// Bilabel mode
const gen3 = createLabels({ generatesTrilabel: false });
gen3('acme-corp', 'app');         // "vivid-tiger"

// Composite URL mode
const gen4 = createLabels({ useCompositeUrls: true });
gen4('manchester-city', 'app');   // "manchester-city-app"

// Per-call override
gen('acme-corp', 'app', false);   // "vivid-tiger" (bilabel from trilabel generator)
gen3('acme-corp', 'app', true);   // "vivid-gather-tiger" (trilabel from bilabel generator)
```

### GUID Mode

```javascript
const guidGen = createLabels({ useGuids: true });

guidGen('550e8400-e29b-41d4-a716-446655440000'); // "yummy-divide-ticket"
guidGen('550e8400e29b41d4a716446655440000');      // "yummy-divide-ticket" (same without hyphens)
guidGen('6ba7b810-9dad-11d1-80b4-00c04fd430c8'); // "hostile-urge-jazz"
```

### Append Numbers

```javascript
// Standard mode with numbers
const appendGen = createLabels({ appendNumbers: true });
appendGen('acme-corp', 'app'); // "vivid-gather-tiger-27163738176725723472341469084"

// GUID mode with numbers
const guidAppend = createLabels({ useGuids: true, appendNumbers: true });
guidAppend('550e8400-e29b-41d4-a716-446655440000'); // "yummy-divide-ticket-310876571016013493305344"

// Short suffix (10 digits max)
const shortGen = createLabels({ appendNumbers: true, shortSuffix: true });
shortGen('acme-corp', 'app'); // "vivid-gather-tiger-1472549197"
```

---

## `checkCollisions(pairs, options?)`

Checks an array of `{ clientName, routeName }` pairs for label collisions.

```javascript
const { checkCollisions } = require('deterministic-trilabel');

const pairs = [
  { clientName: 'client-a', routeName: 'app' },
  { clientName: 'client-b', routeName: 'app' },
  { clientName: 'client-c', routeName: 'api' },
];

const collisions = checkCollisions(pairs);
// Returns [] if all labels are unique
// Returns [{ label: 'word-word-word', inputs: [...] }] if any collide
```

**Returns:** `CollisionResult[]` — array of `{ label: string, inputs: Array<{ clientName, routeName }> }` for any labels that appear more than once. Empty array means no collisions.

An optional second argument accepts the same options as `createLabels()` to check collisions under different modes.

---

## `generateUrl(clientName, routeName)` — Legacy API

Standalone generator that always produces trilabels.

```javascript
const { generateUrl } = require('deterministic-trilabel');

generateUrl('acme-corp', 'app');   // "vivid-gather-tiger"
```

> **Recommendation:** Use `createLabels()` instead — it's more flexible and supports all modes.

---

## `calculatePotentialVariations()`

Returns statistics about the word collections and label space.

### Return Type: `SystemCapacity`

| Field | Type | Value | Description |
|-------|------|-------|-------------|
| `nouns` | `number` | `910` | Total nouns |
| `verbs` | `number` | `910` | Total verbs |
| `adjectives` | `number` | `910` | Total adjectives |
| `totalCombinations` | `number` | `753571000` | 910^3 |
| `bitsOfEntropy` | `number` | `~29.49` | log2(totalCombinations) |
| `maxUrlLength` | `number` | `44` | Longest possible label (3 max-length words + 2 hyphens) |

```javascript
const { calculatePotentialVariations } = require('deterministic-trilabel');
console.log(calculatePotentialVariations());
```

---

## Validation Rules

### Client Names

| Rule | Detail |
|------|--------|
| Length | 3–63 characters |
| Characters | Letters, numbers, hyphens |
| Start/end | Cannot start or end with a hyphen |
| Consecutive | No consecutive hyphens (`--`) |
| Standard | RFC 1035 (DNS label) compliance |

### Route Names

| Rule | Detail |
|------|--------|
| Length | 2–16 characters |
| Characters | Letters, numbers, hyphens |

### Error Messages

```
"Client name must be at least 3 characters long"
"Client name must be no more than 63 characters long"
"Client name contains invalid characters. Use only letters, numbers, and hyphens"
"Client name cannot contain consecutive hyphens"
"Client name cannot start or end with a hyphen"
"Route name must be at least 2 characters long"
"Route name must be no more than 16 characters long"
"Route name contains invalid characters. Use only letters, numbers, and hyphens"
```

---

## TypeScript Types

```typescript
// Options for createLabels()
interface LabelOptions {
  exceptionKey?: string;
  useCompositeUrls?: boolean;
  generatesTrilabel?: boolean;
  useGuids?: boolean;
  appendNumbers?: boolean;
  shortSuffix?: boolean;
}

// Return type of the generated function
type GenerateUrlFunction = (clientName: string, routeName?: string, trilabel?: boolean) => string;

// Return type of calculatePotentialVariations()
interface SystemCapacity {
  readonly nouns: number;
  readonly verbs: number;
  readonly adjectives: number;
  readonly totalCombinations: number;
  readonly bitsOfEntropy: number;
  readonly maxUrlLength: number;
}

// Return type of checkCollisions()
interface CollisionResult {
  label: string;
  inputs: Array<{ clientName: string; routeName: string }>;
}

// Validation config shape
interface ValidationRules {
  readonly minLength: number;
  readonly maxLength: number;
  readonly pattern: RegExp;
  readonly reservedPatterns: Array<{ clientPattern: RegExp; routePattern: RegExp; reason: string }>;
}

// Word collection structure: { "a": ["able", ...], "b": ["bad", ...], ... }
interface WordCollections { [key: string]: string[] }

// Lowercase letter union type
type Letter = 'a' | 'b' | 'c' | ... | 'z';
```

---

[<- Previous: Core Concepts](04-core-concepts.md) | [Next: Modes & Options ->](06-modes-and-options.md)
