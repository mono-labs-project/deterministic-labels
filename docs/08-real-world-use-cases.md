[<- Previous: How It Works](07-how-it-works-under-the-hood.md) | [Next: Testing ->](09-running-and-writing-tests.md)

---

# Real-World Use Cases

## Multi-Tenant SaaS Subdomains

Give each tenant a unique subdomain per route without a database lookup:

```javascript
const { createLabels } = require('deterministic-trilabel');

const generateUrl = createLabels({ exceptionKey: 'ourcompany' });

function getSubdomain(clientId, route) {
  const label = generateUrl(clientId, route);
  return `${label}.ourapp.com`;
}

getSubdomain('acme-corp', 'app');       // "vivid-gather-tiger.ourapp.com"
getSubdomain('acme-corp', 'api');       // "tired-direct-lance.ourapp.com"
getSubdomain('ourcompany', 'app');      // "app.ourapp.com"
```

## URL Shortening Without a Database

Generate persistent short-ish URLs from any identifier:

```javascript
const generateUrl = createLabels({});

function shortUrl(userId, resource) {
  return `https://short.link/${generateUrl(userId, resource)}`;
}

shortUrl('user-12345', 'profile');  // https://short.link/amusing-help-cheese
```

## Consistent Test Data

Generate deterministic fixture names that stay stable across test runs:

```javascript
const generateUrl = createLabels({});

function testTenantName(seed) {
  return generateUrl(seed, 'test');
}

testTenantName('suite-a');  // "jagged-kibitz-summer" (always the same)
testTenantName('suite-b');  // "grave-beam-imprint" (always a different label)
```

## Feature Flag Naming

Create readable, collision-resistant feature flag identifiers:

```javascript
const generateUrl = createLabels({ generatesTrilabel: false });

function featureFlag(team, feature) {
  return generateUrl(team, feature);
}

featureFlag('platform', 'dark-mode');   // "junior-life"
featureFlag('platform', 'new-nav');     // "intact-quid"
```

## Mapping GUIDs to Human-Readable Labels

Convert existing UUIDs to memorable subdomains:

```javascript
const { createLabels } = require('deterministic-trilabel');

const gen = createLabels({ useGuids: true });

function readableSubdomain(uuid) {
  return `${gen(uuid)}.ourapp.com`;
}

readableSubdomain('550e8400-e29b-41d4-a716-446655440000'); // "yummy-divide-ticket.ourapp.com"
readableSubdomain('6ba7b810-9dad-11d1-80b4-00c04fd430c8'); // "hostile-urge-jazz.ourapp.com"
```

## CI/CD Collision Check

Verify your tenant registry produces unique labels as part of your deployment pipeline:

```javascript
const { checkCollisions } = require('deterministic-trilabel');

const allPairs = loadTenantRegistry(); // your data source
const collisions = checkCollisions(allPairs);

if (collisions.length > 0) {
  console.error('Label collisions detected:', collisions);
  process.exit(1);
}
```

---

[<- Previous: How It Works](07-how-it-works-under-the-hood.md) | [Next: Testing ->](09-running-and-writing-tests.md)
