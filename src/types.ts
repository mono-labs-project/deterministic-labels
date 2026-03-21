// Single lowercase letter type (a-z)
export type Letter =
  | 'a'
  | 'b'
  | 'c'
  | 'd'
  | 'e'
  | 'f'
  | 'g'
  | 'h'
  | 'i'
  | 'j'
  | 'k'
  | 'l'
  | 'm'
  | 'n'
  | 'o'
  | 'p'
  | 'q'
  | 'r'
  | 's'
  | 't'
  | 'u'
  | 'v'
  | 'w'
  | 'x'
  | 'y'
  | 'z';

export interface ValidationRules {
  readonly minLength: number;
  readonly maxLength: number;
  readonly pattern: RegExp;
  readonly reservedPatterns: Array<{
    clientPattern: RegExp;
    routePattern: RegExp;
    reason: string;
  }>;
}

export interface WordCollections {
  [key: string]: string[];
}

export interface SystemCapacity {
  readonly nouns: number;
  readonly verbs: number;
  readonly adjectives: number;
  readonly totalCombinations: number;
  readonly bitsOfEntropy: number;
  readonly maxUrlLength: number;
}

export interface CollisionResult {
  label: string;
  inputs: Array<{ clientName: string; routeName: string }>;
}

// Export types for public API
export type GenerateUrlFunction = (clientName: string, routeName: string, trilabel?: boolean) => string;
export type CalculatePotentialVariationsFunction = () => SystemCapacity;
