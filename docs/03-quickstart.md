[<- Previous: What Is deterministic-trilabel?](02-what-is-deterministic-labels.md) | [Next: Core Concepts ->](04-core-concepts.md)

---

# Quickstart

## Setup

```bash
$ mkdir my-label-project && cd my-label-project
$ npm init -y
$ npm install deterministic-trilabel
```

## Create `index.js`

```javascript
const { createLabels } = require('deterministic-trilabel');

const generateUrl = createLabels({});

console.log(generateUrl('acme-corp', 'app'));   // vivid-gather-tiger
console.log(generateUrl('acme-corp', 'api'));   // tired-direct-lance
console.log(generateUrl('test-company', 'api')); // ancient-jot-user
```

## Run It

```bash
$ node index.js
vivid-gather-tiger
tired-direct-lance
ancient-jot-user
```

## Experiment

Try different inputs — notice that the same inputs always produce the same output, and different inputs produce different labels. Labels follow an `adjective-verb-noun` format.

## What Just Happened?

The library hashed your inputs with SHA-256, then used rejection sampling on portions of the hash to uniformly select words from collections of 910 adjectives, 910 verbs, and 910 nouns — giving over 753 million possible combinations without a database.

---

[<- Previous: What Is deterministic-trilabel?](02-what-is-deterministic-labels.md) | [Next: Core Concepts ->](04-core-concepts.md)
