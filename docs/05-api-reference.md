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

### Return Type

```typescript
(clientName: string, routeName: string, trilabel?: boolean) => string
```

The optional third parameter `trilabel` overrides the default mode on a per-call basis.

### Examples

```javascript
const { createLabels } = require('deterministic-labels');

// Default: trilabel mode
const gen = createLabels({});
gen('acme-corp', 'app');          // "tense-carry-timber"

// With exception key
const gen2 = createLabels({ exceptionKey: 'mycompany' });
gen2('mycompany', 'app');         // "app" (bypassed)
gen2('acme-corp', 'app');         // "tense-carry-timber"

// Bilabel mode
const gen3 = createLabels({ generatesTrilabel: false });
gen3('acme-corp', 'app');         // "tense-timber"

// Composite URL mode
const gen4 = createLabels({ useCompositeUrls: true });
gen4('manchester-city', 'app');   // "manchester-city-app"

// Per-call override
gen('acme-corp', 'app', false);   // "tense-timber" (bilabel from trilabel generator)
gen3('acme-corp', 'app', true);   // "tense-carry-timber" (trilabel from bilabel generator)
```

---

## `generateUrl(clientName, routeName)` — Legacy API

Standalone generator with a hardcoded exception key of `'sportbuddy'`. Always produces trilabels.

```javascript
const { generateUrl } = require('deterministic-labels');

generateUrl('acme-corp', 'app');   // "tense-carry-timber"
generateUrl('sportbuddy', 'app');  // "app"
```

> **Recommendation:** Use `createLabels()` instead — it's more flexible and doesn't have a hardcoded exception key.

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
const { calculatePotentialVariations } = require('deterministic-labels');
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
}

// Return type of the generated function
type GenerateUrlFunction = (clientName: string, routeName: string, trilabel?: boolean) => string;

// Return type of calculatePotentialVariations()
interface SystemCapacity {
  readonly nouns: number;
  readonly verbs: number;
  readonly adjectives: number;
  readonly totalCombinations: number;
  readonly bitsOfEntropy: number;
  readonly maxUrlLength: number;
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
