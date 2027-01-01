export type CharacterStatus = 'pending' | 'correct' | 'error';

export interface CharacterState {
  char: string;
  status: CharacterStatus;
}

export interface TypingState {
  targetText: string;
  chars: CharacterState[];
  cursor: number;
  isCompleted: boolean;
  /** Monotonic counter bumped only on a wrong key press, to re-trigger subtle feedback. */
  errorPulse: number;
}

const IGNORED_KEYS = new Set([
  'Dead',
  'Process',
  'Unidentified',
  'Backspace',
  'Delete',
  'Enter',
  'Tab',
  'Escape',
  'Shift',
  'Control',
  'Alt',
  'AltGraph',
  'Meta',
  'CapsLock',
  'NumLock',
  'ScrollLock',
]);

export function shouldIgnoreKey(key: string): boolean {
  if (IGNORED_KEYS.has(key)) {
    return true;
  }
  const normalized = key.normalize('NFC');
  // Printable characters resolve to a single Unicode code point after NFC normalization.
  return Array.from(normalized).length !== 1;
}

export function createTypingState(targetText: string): TypingState {
  const normalized = targetText.normalize('NFC');
  const chars: CharacterState[] = Array.from(normalized).map((char) => ({
    char,
    status: 'pending',
  }));

  return {
    targetText: normalized,
    chars,
    cursor: 0,
    isCompleted: chars.length === 0,
    errorPulse: 0,
  };
}

export function processKeyInput(state: TypingState, rawKey: string): TypingState {
  if (state.isCompleted || shouldIgnoreKey(rawKey)) {
    return state;
  }

  const key = rawKey.normalize('NFC');
  const currentChar = state.chars[state.cursor];

  if (!currentChar) {
    return state;
  }

  const nextChars = state.chars.slice();

  if (key === currentChar.char) {
    nextChars[state.cursor] = { char: currentChar.char, status: 'correct' };
    const nextCursor = state.cursor + 1;

    return {
      ...state,
      chars: nextChars,
      cursor: nextCursor,
      isCompleted: nextCursor >= nextChars.length,
    };
  }

  nextChars[state.cursor] = { char: currentChar.char, status: 'error' };
  return {
    ...state,
    chars: nextChars,
    errorPulse: state.errorPulse + 1,
  };
}

export function pickRandomPhrase(
  phrases: readonly string[],
  randomFn: () => number = Math.random,
): string {
  if (phrases.length === 0) {
    throw new Error('Cannot pick a phrase from an empty list.');
  }
  const index = Math.floor(randomFn() * phrases.length);
  const boundedIndex = Math.min(Math.max(index, 0), phrases.length - 1);
  return phrases[boundedIndex];
}
