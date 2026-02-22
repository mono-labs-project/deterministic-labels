import { createLabels, calculatePotentialVariations } from './index';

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
      // No more reserved name checks
    });

    it('should throw error for invalid route names', () => {
      expect(() => generateUrl('test-company', 'a')).toThrow(/must be at least/);
      // No more reserved name checks
    });

    it('should generate different URLs for different inputs', () => {
      const url1 = generateUrl('client1', 'api');
      const url2 = generateUrl('client2', 'api');
      const url3 = generateUrl('client1', 'web');
      expect(url1).not.toBe(url2); // Different clients
      expect(url1).not.toBe(url3); // Different routes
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
});
