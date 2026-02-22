import { readFileSync } from 'fs';
import { createHash } from 'crypto';
import { join } from 'path';
import { ValidationRules, WordCollections, SystemCapacity } from './types';

// Load our word collections
const dataDir = join(__dirname, 'data');
const nouns: WordCollections = JSON.parse(readFileSync(join(dataDir, 'nouns.json'), 'utf8'));
const verbs: WordCollections = JSON.parse(readFileSync(join(dataDir, 'verbs.json'), 'utf8'));
const adjectives: WordCollections = JSON.parse(
  readFileSync(join(dataDir, 'adjectives.json'), 'utf8')
);

// Validation rules
export const CLIENT_NAME_RULES: ValidationRules = {
  minLength: 3,
  maxLength: 63, // DNS label max length
  pattern: /^[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?$/, // RFC 1035 compliance
  reservedPatterns: [],
};

export const ROUTE_NAME_RULES: ValidationRules = {
  minLength: 2,
  maxLength: 16,
  pattern: /^[a-zA-Z0-9-]+$/,
  reservedPatterns: [],
};

function validateInput(input: string, rules: ValidationRules, type: string): string {
  const value = input.toLowerCase().trim();

  // Check length
  if (value.length < rules.minLength) {
    throw new Error(`${type} must be at least ${rules.minLength} characters long`);
  }
  if (value.length > rules.maxLength) {
    throw new Error(`${type} must be no more than ${rules.maxLength} characters long`);
  }

  // Check pattern
  if (!rules.pattern.test(value)) {
    throw new Error(`${type} contains invalid characters. Use only letters, numbers, and hyphens`);
  }

  // Additional checks for client names
  if (type === 'Client name') {
    // Prevent consecutive hyphens
    if (value.includes('--')) {
      throw new Error('Client name cannot contain consecutive hyphens');
    }
    // Prevent starting/ending with hyphen (although pattern already checks this)
    if (value.startsWith('-') || value.endsWith('-')) {
      throw new Error('Client name cannot start or end with a hyphen');
    }
  }

  return value;
}

function generateDeterministicHash(clientName: string, routeName: string): string {
  // Create a deterministic hash by combining inputs
  const input = `${clientName}-${routeName}`;
  return createHash('sha256').update(input).digest('hex');
}

function getWordFromCollection(collection: WordCollections, hash: string, offset: number): string {
  // Use a portion of the hash to select a letter and then a word
  const letterIndex = parseInt(hash.substring(offset, offset + 2), 16) % 26;
  const letter = String.fromCharCode(97 + letterIndex); // Convert to a-z

  const words = collection[letter];
  const wordIndex = parseInt(hash.substring(offset + 2, offset + 4), 16) % words.length;

  return words[wordIndex];
}

export function generateUrl(clientName: string, routeName: string): string {
  // Validate inputs
  const validatedClientName = validateInput(clientName, CLIENT_NAME_RULES, 'Client name');
  const validatedRouteName = validateInput(routeName, ROUTE_NAME_RULES, 'Route name');

  // Special case: if the client is sportbuddy, return the route name as-is
  if (validatedClientName === 'sportbuddy') {
    return validatedRouteName;
  }

  // For all other clients, generate the deterministic URL
  const hash = generateDeterministicHash(validatedClientName, validatedRouteName);

  // Use different portions of the hash to select words
  const adjective = getWordFromCollection(adjectives, hash, 0);
  const verb = getWordFromCollection(verbs, hash, 4);
  const noun = getWordFromCollection(nouns, hash, 8);

  // Combine the words to create the subdomain
  return `${adjective}-${verb}-${noun}`;
}

// Singleton class to manage exception key state
class ExceptionKeyManager {
  private static instance: ExceptionKeyManager;
  private _exceptionKey: string | null = null;
  private _useCompositeUrls: boolean = false;

  private constructor() {}

  static getInstance(): ExceptionKeyManager {
    if (!ExceptionKeyManager.instance) {
      ExceptionKeyManager.instance = new ExceptionKeyManager();
    }
    return ExceptionKeyManager.instance;
  }

  setExceptionKey(key: string) {
    this._exceptionKey = key;
  }

  getExceptionKey(): string | null {
    return this._exceptionKey;
  }

  setUseCompositeUrls(value: boolean) {
    this._useCompositeUrls = value;
  }

  getUseCompositeUrls(): boolean {
    return this._useCompositeUrls;
  }
}

interface LabelOptions {
  exceptionKey?: string;
  useCompositeUrls?: boolean;
  generatesTrilabel?: boolean;
}

export function createLabels(options: LabelOptions) {
  // Capture options locally so each generator is independent
  const exceptionKey = options.exceptionKey || null;
  const useCompositeUrls = options.useCompositeUrls || false;
  const defaultTrilabel = options.generatesTrilabel !== false; // true by default

  // Also update the singleton for backwards compatibility
  const manager = ExceptionKeyManager.getInstance();
  if (exceptionKey) {
    manager.setExceptionKey(exceptionKey);
  }
  manager.setUseCompositeUrls(useCompositeUrls);

  return function generateUrl(clientName: string, routeName: string, trilabel?: boolean): string {
    // Validate inputs
    const validatedClientName = validateInput(clientName, CLIENT_NAME_RULES, 'Client name');
    const validatedRouteName = validateInput(routeName, ROUTE_NAME_RULES, 'Route name');

    // Special case: if the client matches exception key, return the route name as-is
    if (exceptionKey && validatedClientName === exceptionKey) {
      return validatedRouteName;
    }

    // If composite URLs are enabled, return client-route format
    if (useCompositeUrls) {
      return `${validatedClientName}-${validatedRouteName}`;
    }

    // For all other cases, generate the deterministic URL
    const hash = generateDeterministicHash(validatedClientName, validatedRouteName);

    // Resolve trilabel vs bilabel
    const useTrilabel = trilabel !== undefined ? trilabel : defaultTrilabel;

    // Use different portions of the hash to select words
    const adjective = getWordFromCollection(adjectives, hash, 0);
    const noun = getWordFromCollection(nouns, hash, 8);

    if (useTrilabel) {
      const verb = getWordFromCollection(verbs, hash, 4);
      return `${adjective}-${verb}-${noun}`;
    }
    return `${adjective}-${noun}`;
  };
}

export function calculatePotentialVariations(): SystemCapacity {
  let totalNouns = 0;
  let totalVerbs = 0;
  let totalAdjectives = 0;

  // Count words in each collection
  Object.values(nouns).forEach((words) => (totalNouns += words.length));
  Object.values(verbs).forEach((words) => (totalVerbs += words.length));
  Object.values(adjectives).forEach((words) => (totalAdjectives += words.length));

  // Calculate total possible combinations
  const totalCombinations = totalNouns * totalVerbs * totalAdjectives;

  return {
    nouns: totalNouns,
    verbs: totalVerbs,
    adjectives: totalAdjectives,
    totalCombinations,
    bitsOfEntropy: Math.log2(totalCombinations),
    maxUrlLength:
      Math.max(
        ...Object.values(adjectives)
          .flat()
          .map((w) => w.length),
        ...Object.values(verbs)
          .flat()
          .map((w) => w.length),
        ...Object.values(nouns)
          .flat()
          .map((w) => w.length)
      ) *
        3 +
      2, // 3 words + 2 hyphens
  };
}

// Example usage with error handling
if (require.main === module) {
  try {
    const variations = calculatePotentialVariations();
    console.log('System Capacity:', variations);

    // Trilabel generation (default, no exception key)
    console.log('\nTrilabel Generation (default):');
    const trilabelGenerator = createLabels({});
    console.log('acme-corp/app:', trilabelGenerator('acme-corp', 'app'));
    console.log('acme-corp/api:', trilabelGenerator('acme-corp', 'api'));

    // Bilabel generation
    console.log('\nBilabel Generation:');
    const bilabelGenerator = createLabels({ generatesTrilabel: false });
    console.log('acme-corp/app:', bilabelGenerator('acme-corp', 'app'));
    console.log('acme-corp/api:', bilabelGenerator('acme-corp', 'api'));

    // Per-call override: bilabel from a trilabel generator
    console.log('\nPer-call override (trilabel generator → bilabel):');
    console.log('acme-corp/app (bilabel):', trilabelGenerator('acme-corp', 'app', false));

    // With exception key
    console.log('\nWith exception key:');
    const withException = createLabels({ exceptionKey: 'sportbuddy' });
    console.log('Regular client:', withException('acme-corp', 'app'));
    console.log('SportBuddy:', withException('sportbuddy', 'app'));

    // Composite URL generation
    console.log('\nComposite URL Generation:');
    const compositeGenerator = createLabels({
      exceptionKey: 'sportbuddy',
      useCompositeUrls: true,
    });
    console.log('Manchester City:', compositeGenerator('manchester-city', 'app'));
    console.log('SportBuddy:', compositeGenerator('sportbuddy', 'app'));
  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : error);
  }
}
