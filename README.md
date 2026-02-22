# deterministic-labels

Generate human-readable, deterministic URLs like `tense-carry-timber` from any client/route pair. Same input always produces the same output. Zero dependencies.

## Quick Start

```bash
npm install deterministic-labels
```

```javascript
const { createLabels } = require('deterministic-labels');

const generateUrl = createLabels({ exceptionKey: 'mycompany' });

console.log(generateUrl('acme-corp', 'app'));  // -> 'tense-carry-timber'
console.log(generateUrl('acme-corp', 'api'));  // -> 'warm-govern-yokel'
console.log(generateUrl('mycompany', 'app'));  // -> 'app' (exception bypass)
```

> **New to programming?** Start with our [beginner-friendly guide](docs/00-welcome.md) that walks you through everything from installation to understanding the code.

## Documentation

| Guide | Description |
|-------|-------------|
| [Welcome](docs/00-welcome.md) | How to read this guide |
| [Prerequisites](docs/01-prerequisites.md) | What you need before starting |
| [What Is deterministic-labels?](docs/02-what-is-deterministic-labels.md) | The problem this library solves |
| [Quickstart](docs/03-quickstart.md) | Your first label in 5 minutes |
| [Core Concepts](docs/04-core-concepts.md) | Hashing, word collections, and combinations |
| [API Reference](docs/05-api-reference.md) | Complete API documentation |
| [Modes & Options](docs/06-modes-and-options.md) | Trilabel, bilabel, composite, and exception bypass |
| [How It Works](docs/07-how-it-works-under-the-hood.md) | Technical deep dive into the internals |
| [Real-World Use Cases](docs/08-real-world-use-cases.md) | Practical applications with code examples |
| [Testing](docs/09-running-and-writing-tests.md) | Running and writing tests |
| [Project Structure](docs/10-project-structure.md) | Understanding the codebase |
| [Contributing](docs/11-contributing.md) | How to contribute |
| [Troubleshooting & FAQ](docs/12-troubleshooting-and-faq.md) | Common issues and answers |
| [Glossary](docs/glossary.md) | Definitions of key terms |

## API Summary

| Function | Description |
|----------|-------------|
| `createLabels(options)` | Returns a URL generator function configured with your options |
| `generateUrl(client, route)` | Standalone generator with hardcoded `'sportbuddy'` exception key |
| `calculatePotentialVariations()` | Returns word counts, total combinations, and entropy stats |

### `createLabels(options)`

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `exceptionKey` | `string` | `undefined` | Client name that bypasses generation (returns route as-is) |
| `useCompositeUrls` | `boolean` | `false` | Use `client-route` format instead of word combinations |
| `generatesTrilabel` | `boolean` | `true` | `true` = adjective-verb-noun, `false` = adjective-noun |

The returned function has the signature: `(clientName: string, routeName: string, trilabel?: boolean) => string`

## Word Collections

- **910** adjectives, **910** verbs, **910** nouns (35 per letter, A-Z)
- **753,571,000** possible trilabel combinations
- **~29.5 bits** of entropy

## License

[MIT](LICENSE)

## Contributing

Contributions are welcome! See the [Contributing Guide](docs/11-contributing.md) for details.
