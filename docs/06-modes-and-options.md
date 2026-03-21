[<- Previous: API Reference](05-api-reference.md) | [Next: How It Works ->](07-how-it-works-under-the-hood.md)

---

# Modes & Options

`deterministic-trilabel` has several URL generation modes. The library evaluates them in priority order:

```
  Is useGuids enabled?
  ├── YES → use GUID bytes for word selection        (GUID Mode)
  │    └── appendNumbers? → add numeric suffix
  └── NO
       └── Is the client the exception key?
           ├── YES → return route name as-is          (Exception Bypass)
           └── NO
                └── Is useCompositeUrls enabled?
                    ├── YES → return "client-route"   (Composite)
                    └── NO
                         └── Is trilabel enabled?
                             ├── YES → adjective-verb-noun  (Trilabel)
                             └── NO  → adjective-noun       (Bilabel)
                                  └── appendNumbers? → add numeric suffix
```

## Mode 1: Trilabel (Default)

Produces an `adjective-verb-noun` label. This is the default.

```javascript
const gen = createLabels({});
gen('acme-corp', 'app');  // "vivid-gather-tiger"
```

**When to use:** Most cases. Gives 753M combinations and the most memorable labels.

## Mode 2: Bilabel

Produces a shorter `adjective-noun` label.

```javascript
const gen = createLabels({ generatesTrilabel: false });
gen('acme-corp', 'app');  // "vivid-tiger"
```

**When to use:** When brevity matters more than collision resistance (828K combinations).

## Mode 3: Composite

Returns the `client-route` pair directly as the label.

```javascript
const gen = createLabels({ useCompositeUrls: true });
gen('manchester-city', 'app');  // "manchester-city-app"
```

**When to use:** When you want readable URLs that directly identify the client.

## Mode 4: Exception Bypass

When the client matches the exception key, the route name is returned as-is.

```javascript
const gen = createLabels({ exceptionKey: 'sportbuddy' });
gen('sportbuddy', 'app');   // "app"
gen('acme-corp', 'app');    // "vivid-gather-tiger" (normal behavior)
```

**When to use:** For your own company's URLs — bypass generation and use clean route names.

## Mode 5: GUID Mode

Use a UUID/GUID as the input instead of client + route names. The GUID's raw bytes are used directly for word selection — no hashing step needed since GUIDs already contain sufficient entropy.

```javascript
const gen = createLabels({ useGuids: true });
gen('550e8400-e29b-41d4-a716-446655440000'); // "yummy-divide-ticket"
gen('6ba7b810-9dad-11d1-80b4-00c04fd430c8'); // "hostile-urge-jazz"
```

When `useGuids` is enabled, only `appendNumbers` (and `shortSuffix`) may be used alongside it — all other options must be omitted.

**When to use:** When your identifiers are already UUIDs and you want to convert them to human-readable labels.

## Append Numbers

Appends a decimal numeric suffix derived from unused hash/GUID bytes, effectively eliminating collisions. Works in both standard and GUID modes.

```javascript
// Standard mode
const gen = createLabels({ appendNumbers: true });
gen('acme-corp', 'app'); // "vivid-gather-tiger-27163738176725723472341469084"

// With short suffix (10 digits max)
const short = createLabels({ appendNumbers: true, shortSuffix: true });
short('acme-corp', 'app'); // "vivid-gather-tiger-1472549197"
```

The word prefix remains the same whether `appendNumbers` is enabled or not — the suffix is purely additive. `shortSuffix` requires `appendNumbers` to be enabled.

**When to use:** When you need near-100% collision elimination without a database.

## Per-Call Overrides

The third parameter to the generator function overrides trilabel/bilabel mode for a single call:

```javascript
const gen = createLabels({});                       // trilabel default
gen('acme-corp', 'app', false);                     // "vivid-tiger" (bilabel for this call)

const gen2 = createLabels({ generatesTrilabel: false }); // bilabel default
gen2('acme-corp', 'app', true);                     // "vivid-gather-tiger" (trilabel for this call)
```

## Combining Modes

Exception bypass takes priority over all other modes:

```javascript
const gen = createLabels({ exceptionKey: 'myco', useCompositeUrls: true });
gen('myco', 'app');         // "app" (exception wins)
gen('acme-corp', 'app');    // "acme-corp-app" (composite for non-exception)
```

---

[<- Previous: API Reference](05-api-reference.md) | [Next: How It Works ->](07-how-it-works-under-the-hood.md)
