import { NOUNS, ADJECTIVES } from "./words.js";

export interface friendlyIdOptions {
  separator?: string;
  capitalize?: boolean;
  addAdjective?: boolean;
  addNoun?: boolean;
  addNumber?: boolean;
  maxNumber?: number;
  minNumber?: number;
  adjective?: string;
  noun?: string;
}

export interface UniqueIdOptions extends friendlyIdOptions {
  includeTimestamp?: boolean;
}

function randomInt(max: number): number {
  return Math.floor(Math.random() * max);
}

function randomItem<T>(arr: readonly T[]): T {
  return arr[randomInt(arr.length)];
}

function capitalizeWord(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

export function friendlyId(options: friendlyIdOptions = {}): string {
  const {
    separator = "-",
    capitalize = false,
    addAdjective = true,
    addNoun = true,
    addNumber = true,
    maxNumber = 9999,
    minNumber = 1,
    adjective: forcedAdjective,
    noun: forcedNoun,
  } = options;

  const parts: string[] = [];

  if (addAdjective) {
    const adj = forcedAdjective || randomItem(ADJECTIVES);
    parts.push(capitalize ? capitalizeWord(adj) : adj);
  }

  if (addNoun) {
    const noun = forcedNoun || randomItem(NOUNS);
    parts.push(capitalize ? capitalizeWord(noun) : noun);
  }

  if (addNumber) {
    const num = randomInt(maxNumber - minNumber + 1) + minNumber;
    parts.push(String(num));
  }

  return parts.join(separator);
}

export function uniqueId(options: UniqueIdOptions = {}): string {
  const { includeTimestamp = true, ...rest } = options;
  const base = friendlyId(rest);
  if (!includeTimestamp) return base;
  const ts = Date.now().toString(36);
  return `${base}-${ts}`;
}

export function generatePool(
  count: number,
  options: friendlyIdOptions = {},
): string[] {
  const pool = new Set<string>();
  let attempts = 0;
  const maxAttempts = count * 100;

  while (pool.size < count && attempts < maxAttempts) {
    pool.add(friendlyId(options));
    attempts++;
  }

  if (pool.size < count) {
    throw new Error(
      `Could not generate ${count} unique IDs. Try increasing maxNumber.`,
    );
  }

  return Array.from(pool);
}
