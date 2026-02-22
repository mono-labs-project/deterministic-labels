[<- Previous: API Reference](05-api-reference.md) | [Next: How It Works ->](07-how-it-works-under-the-hood.md)

---

# Modes & Options

`deterministic-labels` has four URL generation modes. The library evaluates them in priority order:

```
  Is the client the exception key?
  ├── YES → return route name as-is              (Exception Bypass)
  └── NO
       └── Is useCompositeUrls enabled?
           ├── YES → return "client-route"        (Composite)
           └── NO
                └── Is trilabel enabled?
                    ├── YES → adjective-verb-noun  (Trilabel)
                    └── NO  → adjective-noun       (Bilabel)
```

## Mode 1: Trilabel (Default)

Produces an `adjective-verb-noun` label. This is the default.

```javascript
const gen = createLabels({});
gen('acme-corp', 'app');  // "tense-carry-timber"
```

**When to use:** Most cases. Gives 753M combinations and the most memorable labels.

## Mode 2: Bilabel

Produces a shorter `adjective-noun` label.

```javascript
const gen = createLabels({ generatesTrilabel: false });
gen('acme-corp', 'app');  // "tense-timber"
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
gen('acme-corp', 'app');    // "tense-carry-timber" (normal behavior)
```

**When to use:** For your own company's URLs — bypass generation and use clean route names.

## Per-Call Overrides

The third parameter to the generator function overrides trilabel/bilabel mode for a single call:

```javascript
const gen = createLabels({});                       // trilabel default
gen('acme-corp', 'app', false);                     // "tense-timber" (bilabel for this call)

const gen2 = createLabels({ generatesTrilabel: false }); // bilabel default
gen2('acme-corp', 'app', true);                     // "tense-carry-timber" (trilabel for this call)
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
