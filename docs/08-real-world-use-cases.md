[<- Previous: How It Works](07-how-it-works-under-the-hood.md) | [Next: Testing ->](09-running-and-writing-tests.md)

---

# Real-World Use Cases

## Multi-Tenant SaaS Subdomains

Give each tenant a unique subdomain per route without a database lookup:

```javascript
const { createLabels } = require('deterministic-labels');

const generateUrl = createLabels({ exceptionKey: 'ourcompany' });

function getSubdomain(clientId, route) {
  const label = generateUrl(clientId, route);
  return `${label}.ourapp.com`;
}

getSubdomain('acme-corp', 'app');       // "tense-carry-timber.ourapp.com"
getSubdomain('acme-corp', 'api');       // "warm-govern-yokel.ourapp.com"
getSubdomain('ourcompany', 'app');      // "app.ourapp.com"
```

## URL Shortening Without a Database

Generate persistent short-ish URLs from any identifier:

```javascript
const generateUrl = createLabels({});

function shortUrl(userId, resource) {
  return `https://short.link/${generateUrl(userId, resource)}`;
}

shortUrl('user-12345', 'profile');  // https://short.link/some-word-combo
```

## Consistent Test Data

Generate deterministic fixture names that stay stable across test runs:

```javascript
const generateUrl = createLabels({});

function testTenantName(seed) {
  return generateUrl(seed, 'test');
}

testTenantName('suite-a');  // always the same label
testTenantName('suite-b');  // always a different label
```

## Feature Flag Naming

Create readable, collision-resistant feature flag identifiers:

```javascript
const generateUrl = createLabels({ generatesTrilabel: false });

function featureFlag(team, feature) {
  return generateUrl(team, feature);
}

featureFlag('platform', 'dark-mode');   // "adjective-noun"
featureFlag('platform', 'new-nav');     // different "adjective-noun"
```

---

[<- Previous: How It Works](07-how-it-works-under-the-hood.md) | [Next: Testing ->](09-running-and-writing-tests.md)
