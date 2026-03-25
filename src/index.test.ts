import { createLabels, calculatePotentialVariations, checkCollisions } from './index';

describe('Deterministic TriLabel Generator', () => {
  describe('createLabels', () => {
    const generateUrl = createLabels({ exceptionKey: 'sportbuddy' });
    const compositeGenerator = createLabels({
      exceptionKey: 'sportbuddy',
      useCompositeUrls: true,
    });

    it('should generate consistent URLs for the same input', () => {
      const url1 = generateUrl('test-company', 'api');
      const url2 = generateUrl('test-company', 'api');
      expect(url1).toBe(url2);
    });

    it('should handle exception key correctly', () => {
      expect(generateUrl('sportbuddy', 'app')).toBe('app');
      expect(generateUrl('sportbuddy', 'api')).toBe('api');
      expect(generateUrl('other-client', 'app')).not.toBe('app');
    });

    it('should generate composite URLs when enabled', () => {
      expect(compositeGenerator('test-company', 'api')).toBe('test-company-api');
      expect(compositeGenerator('sportbuddy', 'api')).toBe('api'); // Exception still works
    });

    it('should throw error for invalid client names', () => {
      expect(() => generateUrl('a', 'api')).toThrow(/must be at least/);
      expect(() => generateUrl('test--company', 'api')).toThrow(/consecutive hyphens/);
    });

    it('should throw error for invalid route names', () => {
      expect(() => generateUrl('test-company', 'a')).toThrow(/must be at least/);
    });

    it('should generate different URLs for different inputs', () => {
      const url1 = generateUrl('client1', 'api');
      const url2 = generateUrl('client2', 'api');
      const url3 = generateUrl('client1', 'web');
      expect(url1).not.toBe(url2); // Different clients
      expect(url1).not.toBe(url3); // Different routes
    });

    it('should produce trilabel format (word-word-word)', () => {
      const url = generateUrl('test-company', 'api');
      expect(url).toMatch(/^[a-z]+-[a-z]+-[a-z]+$/);
    });
  });

  describe('createLabels with no exception key', () => {
    const generateUrl = createLabels({});

    it('should generate trilabels by default', () => {
      const url = generateUrl('test-company', 'api');
      const parts = url.split('-');
      expect(parts.length).toBe(3);
    });
  });

  describe('bilabel support', () => {
    const bilabelGenerator = createLabels({ generatesTrilabel: false });
    const trilabelGenerator = createLabels({});

    it('should generate bilabels when generatesTrilabel is false', () => {
      const url = bilabelGenerator('test-company', 'api');
      const parts = url.split('-');
      expect(parts.length).toBe(2);
    });

    it('should produce bilabel via per-call override on a trilabel generator', () => {
      const url = trilabelGenerator('test-company', 'api', false);
      const parts = url.split('-');
      expect(parts.length).toBe(2);
    });

    it('should produce trilabel via per-call override on a bilabel generator', () => {
      const url = bilabelGenerator('test-company', 'api', true);
      const parts = url.split('-');
      expect(parts.length).toBe(3);
    });

    it('should produce consistent bilabels for the same input', () => {
      const url1 = bilabelGenerator('test-company', 'api');
      const url2 = bilabelGenerator('test-company', 'api');
      expect(url1).toBe(url2);
    });

    it('should produce bilabels matching word-word format', () => {
      const url = bilabelGenerator('test-company', 'api');
      expect(url).toMatch(/^[a-z]+-[a-z]+$/);
    });
  });

  describe('calculatePotentialVariations', () => {
    it('should return valid system capacity', () => {
      const capacity = calculatePotentialVariations();
      expect(capacity.nouns).toBe(910); // 35 words * 26 letters
      expect(capacity.verbs).toBe(910);
      expect(capacity.adjectives).toBe(910);
      expect(capacity.totalCombinations).toBe(910 * 910 * 910);
      expect(capacity.bitsOfEntropy).toBeGreaterThan(0);
      expect(capacity.maxUrlLength).toBeGreaterThan(0);
    });
  });

  describe('GUID mode', () => {
    const guidGenerator = createLabels({ useGuids: true });

    it('should generate consistent labels for the same GUID', () => {
      const url1 = guidGenerator('550e8400-e29b-41d4-a716-446655440000');
      const url2 = guidGenerator('550e8400-e29b-41d4-a716-446655440000');
      expect(url1).toBe(url2);
    });

    it('should generate different labels for different GUIDs', () => {
      const url1 = guidGenerator('550e8400-e29b-41d4-a716-446655440000');
      const url2 = guidGenerator('6ba7b810-9dad-11d1-80b4-00c04fd430c8');
      expect(url1).not.toBe(url2);
    });

    it('should accept GUIDs without hyphens', () => {
      const withHyphens = guidGenerator('550e8400-e29b-41d4-a716-446655440000');
      const withoutHyphens = guidGenerator('550e8400e29b41d4a716446655440000');
      expect(withHyphens).toBe(withoutHyphens);
    });

    it('should produce trilabel format', () => {
      const url = guidGenerator('550e8400-e29b-41d4-a716-446655440000');
      expect(url).toMatch(/^[a-z]+-[a-z]+-[a-z]+$/);
    });

    it('should throw for invalid GUIDs', () => {
      expect(() => guidGenerator('not-a-guid')).toThrow(/GUID/);
      expect(() => guidGenerator('550e8400-e29b-41d4-a716')).toThrow(/GUID/);
      expect(() => guidGenerator('zzzzzzzz-zzzz-zzzz-zzzz-zzzzzzzzzzzz')).toThrow(/GUID/);
    });

    it('should produce different labels for UUID v7s with the same timestamp', () => {
      // UUID v7 format: bytes 0-5 are ms timestamp, rest is random.
      // These two UUIDs share the same timestamp prefix but differ in random bits.
      const url1 = guidGenerator('01936d44-b7a0-7000-aaaa-aaaaaaaaaaaa');
      const url2 = guidGenerator('01936d44-b7a0-7000-bbbb-bbbbbbbbbbbb');
      expect(url1).not.toBe(url2);
    });

    it('should throw when combined with other options', () => {
      expect(() => createLabels({ useGuids: true, exceptionKey: 'test' })).toThrow(/must not be set/);
      expect(() => createLabels({ useGuids: true, useCompositeUrls: true })).toThrow(/must not be set/);
      expect(() => createLabels({ useGuids: true, generatesTrilabel: false })).toThrow(/must not be set/);
    });
  });

  describe('appendNumbers', () => {
    describe('with GUID mode', () => {
      const generator = createLabels({ useGuids: true, appendNumbers: true });

      it('should produce consistent output', () => {
        const url1 = generator('550e8400-e29b-41d4-a716-446655440000');
        const url2 = generator('550e8400-e29b-41d4-a716-446655440000');
        expect(url1).toBe(url2);
      });

      it('should append a numeric suffix after the words', () => {
        const url = generator('550e8400-e29b-41d4-a716-446655440000');
        // Format: word-word-word-digits
        expect(url).toMatch(/^[a-z]+-[a-z]+-[a-z]+-\d+$/);
      });

      it('should produce different labels for different GUIDs', () => {
        const url1 = generator('550e8400-e29b-41d4-a716-446655440000');
        const url2 = generator('6ba7b810-9dad-11d1-80b4-00c04fd430c8');
        expect(url1).not.toBe(url2);
      });

      it('should match word prefix with non-appended GUID mode', () => {
        const withNumbers = generator('550e8400-e29b-41d4-a716-446655440000');
        const withoutNumbers = createLabels({ useGuids: true })('550e8400-e29b-41d4-a716-446655440000');
        // The word prefix should be the same; only the numeric suffix differs
        const wordsWithNumbers = withNumbers.replace(/-\d+$/, '');
        expect(wordsWithNumbers).toBe(withoutNumbers);
      });
    });

    describe('with standard mode', () => {
      const generator = createLabels({ appendNumbers: true });

      it('should produce consistent output', () => {
        const url1 = generator('test-company', 'api');
        const url2 = generator('test-company', 'api');
        expect(url1).toBe(url2);
      });

      it('should append a numeric suffix after the words', () => {
        const url = generator('test-company', 'api');
        expect(url).toMatch(/^[a-z]+-[a-z]+-[a-z]+-\d+$/);
      });

      it('should produce different labels for different inputs', () => {
        const url1 = generator('client1', 'app');
        const url2 = generator('client2', 'app');
        expect(url1).not.toBe(url2);
      });

      it('should match word prefix with non-appended standard mode', () => {
        const withNumbers = generator('test-company', 'api');
        const withoutNumbers = createLabels({})('test-company', 'api');
        const wordsWithNumbers = withNumbers.replace(/-\d+$/, '');
        expect(wordsWithNumbers).toBe(withoutNumbers);
      });
    });
  });

  describe('shortSuffix', () => {
    it('should throw without appendNumbers', () => {
      expect(() => createLabels({ shortSuffix: true })).toThrow(/appendNumbers/);
    });

    describe('with GUID mode', () => {
      const generator = createLabels({ useGuids: true, appendNumbers: true, shortSuffix: true });

      it('should produce consistent output', () => {
        const url1 = generator('550e8400-e29b-41d4-a716-446655440000');
        const url2 = generator('550e8400-e29b-41d4-a716-446655440000');
        expect(url1).toBe(url2);
      });

      it('should produce a suffix with at most 10 digits', () => {
        const url = generator('550e8400-e29b-41d4-a716-446655440000');
        const suffix = url.match(/-(\d+)$/)?.[1];
        expect(suffix).toBeDefined();
        expect(suffix!.length).toBeLessThanOrEqual(10);
      });

      it('should produce a shorter suffix than full appendNumbers', () => {
        const short = generator('550e8400-e29b-41d4-a716-446655440000');
        const full = createLabels({ useGuids: true, appendNumbers: true })('550e8400-e29b-41d4-a716-446655440000');
        expect(short.length).toBeLessThan(full.length);
      });
    });

    describe('with standard mode', () => {
      const generator = createLabels({ appendNumbers: true, shortSuffix: true });

      it('should produce consistent output', () => {
        const url1 = generator('test-company', 'api');
        const url2 = generator('test-company', 'api');
        expect(url1).toBe(url2);
      });

      it('should produce a suffix with at most 10 digits', () => {
        const url = generator('test-company', 'api');
        const suffix = url.match(/-(\d+)$/)?.[1];
        expect(suffix).toBeDefined();
        expect(suffix!.length).toBeLessThanOrEqual(10);
      });
    });
  });

  describe('checkCollisions', () => {
    it('should return empty array when no collisions exist', () => {
      const pairs = [
        { clientName: 'client1', routeName: 'app' },
        { clientName: 'client2', routeName: 'app' },
        { clientName: 'client3', routeName: 'api' },
      ];
      const collisions = checkCollisions(pairs);
      expect(collisions).toEqual([]);
    });

    it('should return empty array for empty input', () => {
      expect(checkCollisions([])).toEqual([]);
    });

    it('should detect identical inputs as collisions', () => {
      const pairs = [
        { clientName: 'client1', routeName: 'app' },
        { clientName: 'client1', routeName: 'app' },
      ];
      const collisions = checkCollisions(pairs);
      expect(collisions.length).toBe(1);
      expect(collisions[0].inputs.length).toBe(2);
    });

    it('should respect label options', () => {
      const pairs = [
        { clientName: 'sportbuddy', routeName: 'app' },
        { clientName: 'sportbuddy', routeName: 'app' },
      ];
      const collisions = checkCollisions(pairs, { exceptionKey: 'sportbuddy' });
      expect(collisions.length).toBe(1);
      expect(collisions[0].label).toBe('app');
    });
  });
});
