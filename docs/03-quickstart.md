[<- Previous: What Is deterministic-labels?](02-what-is-deterministic-labels.md) | [Next: Core Concepts ->](04-core-concepts.md)

---

# Quickstart

## Setup

```bash
$ mkdir my-label-project && cd my-label-project
$ npm init -y
$ npm install deterministic-labels
```

## Create `index.js`

```javascript
const { createLabels } = require('deterministic-labels');

const generateUrl = createLabels({});

console.log(generateUrl('acme-corp', 'app'));   // tense-carry-timber
console.log(generateUrl('acme-corp', 'api'));   // warm-govern-yokel
console.log(generateUrl('test-company', 'api')); // vexing-fit-star
```

## Run It

```bash
$ node index.js
tense-carry-timber
warm-govern-yokel
vexing-fit-star
```

## Experiment

Try different inputs — notice that the same inputs always produce the same output, and different inputs produce different labels. Labels follow an `adjective-verb-noun` format.

## What Just Happened?

The library hashed your inputs with SHA-256, then used portions of the hash to select words from collections of 910 adjectives, 910 verbs, and 910 nouns — giving over 753 million possible combinations without a database.

---

[<- Previous: What Is deterministic-labels?](02-what-is-deterministic-labels.md) | [Next: Core Concepts ->](04-core-concepts.md)
