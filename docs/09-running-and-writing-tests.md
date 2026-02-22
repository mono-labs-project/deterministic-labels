[<- Previous: Real-World Use Cases](08-real-world-use-cases.md) | [Next: Project Structure ->](10-project-structure.md)

---

# Running & Writing Tests

Tests live in `src/index.test.ts` and use [Jest](https://jestjs.io/).

## Running Tests

```bash
$ git clone https://github.com/jawdrop-sports/deterministic-labels.git
$ cd deterministic-labels
$ npm install
$ npm test
```

You should see output like:

```
PASS  src/index.test.ts
  Deterministic TriLabel Generator
    createLabels
      ✓ should generate consistent URLs for the same input
      ✓ should handle exception key correctly
      ...
```

## Running a Single Test

Use `--testNamePattern` to run tests matching a string:

```bash
$ npx jest --testNamePattern "bilabel"
```

## Reading the Test File

Tests are organized with `describe` (groups) and `it` (individual tests):

```typescript
describe('createLabels', () => {             // group: createLabels tests
  const generateUrl = createLabels({});

  it('should generate consistent URLs', () => {   // single test
    const url1 = generateUrl('test-company', 'api');
    const url2 = generateUrl('test-company', 'api');
    expect(url1).toBe(url2);                       // assertion: url1 === url2
  });
});
```

Key Jest patterns used in this project:

| Pattern | Meaning |
|---------|---------|
| `expect(a).toBe(b)` | `a` strictly equals `b` |
| `expect(a).not.toBe(b)` | `a` does not equal `b` |
| `expect(a).toMatch(/regex/)` | `a` matches the regex |
| `expect(() => fn()).toThrow(/msg/)` | calling `fn()` throws an error matching `/msg/` |

## Writing a New Test

Add a new `it()` block inside an existing `describe`, or create a new `describe`:

```typescript
describe('my new tests', () => {
  const generateUrl = createLabels({});

  it('should produce a three-word label', () => {
    const label = generateUrl('my-client', 'app');
    const parts = label.split('-');
    expect(parts.length).toBe(3);
  });
});
```

Run `npm test` to verify your test passes.

---

[<- Previous: Real-World Use Cases](08-real-world-use-cases.md) | [Next: Project Structure ->](10-project-structure.md)
