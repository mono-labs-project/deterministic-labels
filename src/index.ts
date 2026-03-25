import { createHash } from 'crypto';
import { ValidationRules, WordCollections, SystemCapacity, CollisionResult } from './types';
import { nouns } from './data/nouns';
import { verbs } from './data/verbs';
import { adjectives } from './data/adjectives';

// Flatten word collections into single arrays for uniform indexing
function flattenCollection(collection: WordCollections): string[] {
  const flat: string[] = [];
  for (let i = 0; i < 26; i++) {
    flat.push(...collection[String.fromCharCode(97 + i)]);
  }
  return flat;
}

const flatAdjectives = flattenCollection(adjectives);
const flatVerbs = flattenCollection(verbs);
const flatNouns = flattenCollection(nouns);

const COLLECTION_SIZE = 910;
// Rejection threshold: largest multiple of 910 that fits in 16 bits (65536)
// 72 * 910 = 65520, so values 65520-65535 are rejected to eliminate modulo bias
const REJECTION_THRESHOLD = Math.floor(65536 / COLLECTION_SIZE) * COLLECTION_SIZE;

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

function generateDeterministicHash(clientName: string, routeName: string): Buffer {
  const input = `${clientName}-${routeName}`;
  return createHash('sha256').update(input).digest();
}

function getWordFromFlat(
  flatCollection: string[],
  hashBuffer: Buffer,
  primaryByteOffset: number
): string {
  // Use 2 bytes (16 bits, range 0-65535) with rejection sampling for uniform distribution.
  // Values >= REJECTION_THRESHOLD (65520) are rejected to avoid modulo bias.
  // Primary offsets: adj=0, verb=2, noun=4. Fallbacks step by 6 to avoid overlap.
  const val = hashBuffer.readUInt16BE(primaryByteOffset);
  if (val < REJECTION_THRESHOLD) {
    return flatCollection[val % COLLECTION_SIZE];
  }

  // Rejection fallback: try subsequent non-overlapping slots
  for (let fallback = primaryByteOffset + 6; fallback + 2 <= hashBuffer.length; fallback += 6) {
    const fbVal = hashBuffer.readUInt16BE(fallback);
    if (fbVal < REJECTION_THRESHOLD) {
      return flatCollection[fbVal % COLLECTION_SIZE];
    }
  }

  // Final fallback (probability ~2^-48): accept with negligible bias
  return flatCollection[val % COLLECTION_SIZE];
}

export function generateUrl(clientName: string, routeName: string): string {
  const validatedClientName = validateInput(clientName, CLIENT_NAME_RULES, 'Client name');
  const validatedRouteName = validateInput(routeName, ROUTE_NAME_RULES, 'Route name');

  const hashBuffer = generateDeterministicHash(validatedClientName, validatedRouteName);

  const adjective = getWordFromFlat(flatAdjectives, hashBuffer, 0);
  const verb = getWordFromFlat(flatVerbs, hashBuffer, 2);
  const noun = getWordFromFlat(flatNouns, hashBuffer, 4);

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

function bufferToDecimal(buf: Buffer, start: number, end: number): string {
  let hex = '';
  for (let i = start; i < end; i++) {
    hex += buf[i].toString(16).padStart(2, '0');
  }
  return BigInt('0x' + hex).toString(10);
}

const GUID_PATTERN = /^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i;

function validateGuid(input: string): Buffer {
  const stripped = input.replace(/-/g, '').toLowerCase();
  if (stripped.length !== 32 || !GUID_PATTERN.test(input)) {
    throw new Error('GUID must be a valid UUID (32 hex characters, with or without hyphens)');
  }
  // Reverse byte order so that for UUID v7, the random suffix bytes
  // (not the timestamp prefix) drive word selection.
  const reversed = stripped.match(/.{2}/g)!.reverse().join('');
  return Buffer.from(reversed, 'hex');
}

interface LabelOptions {
  exceptionKey?: string;
  useCompositeUrls?: boolean;
  generatesTrilabel?: boolean;
  useGuids?: boolean;
  appendNumbers?: boolean;
  shortSuffix?: boolean;
}

export function createLabels(options: LabelOptions) {
  const useGuids = options.useGuids || false;
  const appendNumbers = options.appendNumbers || false;
  const shortSuffix = options.shortSuffix || false;

  if (shortSuffix && !appendNumbers) {
    throw new Error('shortSuffix requires appendNumbers to be enabled');
  }

  // When useGuids is enabled, only appendNumbers and shortSuffix are allowed alongside it
  if (useGuids) {
    if (options.exceptionKey !== undefined || options.useCompositeUrls !== undefined || options.generatesTrilabel !== undefined) {
      throw new Error('When useGuids is enabled, exceptionKey, useCompositeUrls, and generatesTrilabel must not be set');
    }
  }

  const exceptionKey = options.exceptionKey || null;
  const useCompositeUrls = options.useCompositeUrls || false;
  const defaultTrilabel = options.generatesTrilabel !== false; // true by default

  // Also update the singleton for backwards compatibility
  const manager = ExceptionKeyManager.getInstance();
  if (exceptionKey) {
    manager.setExceptionKey(exceptionKey);
  }
  manager.setUseCompositeUrls(useCompositeUrls);

  return function generateUrl(clientName: string, routeName?: string, trilabel?: boolean): string {
    if (useGuids) {
      // GUID mode: clientName is the GUID, routeName is ignored.
      // Strip hyphens, validate as 32 hex chars, use raw bytes directly.
      const guidBuffer = validateGuid(clientName);
      // guidBuffer is 16 bytes — bytes 0-5 for word selection, bytes 6-15 available for numeric suffix
      const adjective = getWordFromFlat(flatAdjectives, guidBuffer, 0);
      const verb = getWordFromFlat(flatVerbs, guidBuffer, 2);
      const noun = getWordFromFlat(flatNouns, guidBuffer, 4);
      const label = `${adjective}-${verb}-${noun}`;
      if (appendNumbers) {
        const suffixStart = shortSuffix ? 12 : 6;
        return `${label}-${bufferToDecimal(guidBuffer, suffixStart, 16)}`;
      }
      return label;
    }

    // Standard mode: both clientName and routeName required
    if (!routeName) {
      throw new Error('routeName is required when useGuids is not enabled');
    }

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
    const hashBuffer = generateDeterministicHash(validatedClientName, validatedRouteName);

    // Resolve trilabel vs bilabel
    const useTrilabel = trilabel !== undefined ? trilabel : defaultTrilabel;

    const adjective = getWordFromFlat(flatAdjectives, hashBuffer, 0);
    const noun = getWordFromFlat(flatNouns, hashBuffer, 4);

    let label: string;
    if (useTrilabel) {
      const verb = getWordFromFlat(flatVerbs, hashBuffer, 2);
      label = `${adjective}-${verb}-${noun}`;
    } else {
      label = `${adjective}-${noun}`;
    }

    if (appendNumbers) {
      const suffixEnd = shortSuffix ? 10 : 18;
      return `${label}-${bufferToDecimal(hashBuffer, 6, suffixEnd)}`;
    }
    return label;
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

export function checkCollisions(
  pairs: Array<{ clientName: string; routeName: string }>,
  options?: LabelOptions
): CollisionResult[] {
  const generator = createLabels(options || {});
  const labelMap = new Map<string, Array<{ clientName: string; routeName: string }>>();

  for (const pair of pairs) {
    const label = generator(pair.clientName, pair.routeName);
    const existing = labelMap.get(label);
    if (existing) {
      existing.push(pair);
    } else {
      labelMap.set(label, [pair]);
    }
  }

  return Array.from(labelMap.entries())
    .filter(([, inputs]) => inputs.length > 1)
    .map(([label, inputs]) => ({ label, inputs }));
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

    // GUID mode
    console.log('\nGUID Mode:');
    const guidGenerator = createLabels({ useGuids: true });
    console.log('GUID 1:', guidGenerator('550e8400-e29b-41d4-a716-446655440000'));
    console.log('GUID 1 (again):', guidGenerator('550e8400-e29b-41d4-a716-446655440000'));
    console.log('GUID 2:', guidGenerator('6ba7b810-9dad-11d1-80b4-00c04fd430c8'));

    // Append numbers (GUID mode)
    console.log('\nAppend Numbers (GUID mode):');
    const guidWithNumbers = createLabels({ useGuids: true, appendNumbers: true });
    console.log('GUID 1:', guidWithNumbers('550e8400-e29b-41d4-a716-446655440000'));
    console.log('GUID 2:', guidWithNumbers('6ba7b810-9dad-11d1-80b4-00c04fd430c8'));

    // Append numbers (standard mode)
    console.log('\nAppend Numbers (standard mode):');
    const standardWithNumbers = createLabels({ appendNumbers: true });
    console.log('acme-corp/app:', standardWithNumbers('acme-corp', 'app'));
    console.log('acme-corp/api:', standardWithNumbers('acme-corp', 'api'));

    // Short suffix (10-digit max)
    console.log('\nShort Suffix (GUID mode):');
    const guidShort = createLabels({ useGuids: true, appendNumbers: true, shortSuffix: true });
    console.log('GUID 1:', guidShort('550e8400-e29b-41d4-a716-446655440000'));
    console.log('GUID 2:', guidShort('6ba7b810-9dad-11d1-80b4-00c04fd430c8'));

    console.log('\nShort Suffix (standard mode):');
    const standardShort = createLabels({ appendNumbers: true, shortSuffix: true });
    console.log('acme-corp/app:', standardShort('acme-corp', 'app'));
    console.log('acme-corp/api:', standardShort('acme-corp', 'api'));
  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : error);
  }
}
