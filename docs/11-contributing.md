[<- Previous: Project Structure](10-project-structure.md) | [Next: Troubleshooting & FAQ ->](12-troubleshooting-and-faq.md)

---

# Contributing

## Ways to Contribute

- **Report bugs** — Open a [GitHub Issue](https://github.com/jawdrop-sports/deterministic-labels/issues)
- **Improve docs** — Fix typos, clarify explanations, add examples
- **Add words** — Expand the word collections (see rules below)
- **Fix bugs** — Submit a pull request with a fix and test
- **Add features** — Discuss in an issue first, then submit a PR

## Dev Environment Setup

```bash
$ git clone https://github.com/jawdrop-sports/deterministic-labels.git
$ cd deterministic-labels
$ npm install
$ npm test       # verify everything passes
$ npm run build  # compile TypeScript
```

## Fork-and-Branch Workflow

1. **Fork** the repo on GitHub (click "Fork" button)
2. **Clone** your fork: `git clone https://github.com/YOUR-USERNAME/deterministic-labels.git`
3. **Create a branch**: `git checkout -b my-feature`
4. **Make your changes** and add tests
5. **Run checks**: `npm test && npm run lint`
6. **Commit** and **push**: `git push origin my-feature`
7. **Open a Pull Request** on GitHub from your branch to `main`

## Code Style

The project uses Prettier for formatting and ESLint for linting:

```bash
$ npm run format   # auto-format code
$ npm run lint     # check for lint errors
```

Run both before committing. The `prepublishOnly` script enforces this automatically before npm publish.

## Adding Words to Collections

Word files are in `src/data/` (`adjectives.ts`, `verbs.ts`, `nouns.ts`).

Rules:

- **35 words per letter** — every letter A-Z must have exactly 35 words
- **No duplicates** — within a collection or across letters
- **Common English** — words should be widely understood
- **Appropriate** — no offensive, obscure, or easily confused words

> **Warning:** Adding or removing words changes the rejection-sampling index space, which changes existing labels. This is a breaking change.

## Writing Tests

Every behavior change or new feature should include tests. See [Running & Writing Tests](09-running-and-writing-tests.md).

## Pre-Publish Checks

The `prepublishOnly` script runs `npm test && npm run lint` automatically before `npm publish`. Make sure both pass before submitting a PR.

---

[<- Previous: Project Structure](10-project-structure.md) | [Next: Troubleshooting & FAQ ->](12-troubleshooting-and-faq.md)
