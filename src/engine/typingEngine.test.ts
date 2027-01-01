import { describe, expect, it } from 'vitest';
import {
  createTypingState,
  pickRandomPhrase,
  processKeyInput,
  shouldIgnoreKey,
} from './typingEngine';

describe('typingEngine', () => {
  it('initializes all characters as pending with cursor at 0', () => {
    const state = createTypingState('Hola.');
    expect(state.cursor).toBe(0);
    expect(state.isCompleted).toBe(false);
    expect(state.chars).toEqual([
      { char: 'H', status: 'pending' },
      { char: 'o', status: 'pending' },
      { char: 'l', status: 'pending' },
      { char: 'a', status: 'pending' },
      { char: '.', status: 'pending' },
    ]);
  });

  it('normalizes decomposed target text to NFC', () => {
    const decomposed = 'cafe\u0301'; // café in NFD
    const state = createTypingState(decomposed);
    expect(state.targetText).toBe('café');
    expect(state.chars).toHaveLength(4);
    expect(state.chars[3].char).toBe('é');
  });

  it('marks character correct and advances cursor on matching key', () => {
    let state = createTypingState('Ab');
    state = processKeyInput(state, 'A');
    expect(state.chars[0]).toEqual({ char: 'A', status: 'correct' });
    expect(state.chars[1]).toEqual({ char: 'b', status: 'pending' });
    expect(state.cursor).toBe(1);
    expect(state.isCompleted).toBe(false);
  });

  it('marks character as error and keeps cursor in place on mismatch', () => {
    let state = createTypingState('Ab');
    state = processKeyInput(state, 'a'); // wrong case
    expect(state.chars[0]).toEqual({ char: 'A', status: 'error' });
    expect(state.cursor).toBe(0);
    expect(state.errorPulse).toBe(1);
  });

  it('allows fixing an errored character and bumps errorPulse on repeated mistakes', () => {
    let state = createTypingState('Ab');
    state = processKeyInput(state, 'x');
    state = processKeyInput(state, 'y');
    expect(state.chars[0].status).toBe('error');
    expect(state.cursor).toBe(0);
    expect(state.errorPulse).toBe(2);

    state = processKeyInput(state, 'A');
    expect(state.chars[0].status).toBe('correct');
    expect(state.cursor).toBe(1);
  });

  it('ignores dead keys and evaluates the composed Spanish accented character', () => {
    let state = createTypingState('áüÁ');

    state = processKeyInput(state, 'Dead');
    expect(state.cursor).toBe(0);
    expect(state.chars[0].status).toBe('pending');
    expect(state.errorPulse).toBe(0);

    state = processKeyInput(state, 'á');
    expect(state.cursor).toBe(1);
    expect(state.chars[0].status).toBe('correct');

    state = processKeyInput(state, 'Dead');
    state = processKeyInput(state, 'ü');
    expect(state.cursor).toBe(2);
    expect(state.chars[1].status).toBe('correct');

    state = processKeyInput(state, 'Dead');
    state = processKeyInput(state, 'A\u0301'); // decomposed Á
    expect(state.cursor).toBe(3);
    expect(state.chars[2].status).toBe('correct');
    expect(state.isCompleted).toBe(true);
  });

  it('ignores Backspace, modifiers, navigation, and non-printable keys', () => {
    const ignored = [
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
      'ArrowLeft',
      'ArrowRight',
      'F1',
      'Dead',
    ];

    const initial = createTypingState('Hola');
    for (const key of ignored) {
      expect(shouldIgnoreKey(key)).toBe(true);
      const next = processKeyInput(initial, key);
      expect(next).toBe(initial);
    }
  });

  it('handles Spanish punctuation, spaces, and special characters', () => {
    const phrase = '¿@€-ñ&/';
    let state = createTypingState(phrase);
    for (const ch of phrase) {
      state = processKeyInput(state, ch);
    }
    expect(state.isCompleted).toBe(true);
    expect(state.chars.every((c) => c.status === 'correct')).toBe(true);
  });

  it('handles spaces accurately', () => {
    let state = createTypingState('a b');
    state = processKeyInput(state, 'a');
    state = processKeyInput(state, 'x');
    expect(state.chars[1]).toEqual({ char: ' ', status: 'error' });
    expect(state.cursor).toBe(1);

    state = processKeyInput(state, ' ');
    expect(state.chars[1]).toEqual({ char: ' ', status: 'correct' });
    expect(state.cursor).toBe(2);
  });

  it('ignores further keys once completed', () => {
    let state = createTypingState('a');
    state = processKeyInput(state, 'a');
    expect(state.isCompleted).toBe(true);

    const after = processKeyInput(state, 'x');
    expect(after).toBe(state);
  });

  it('picks a phrase randomly within bounds and rejects empty lists', () => {
    const list = ['uno', 'dos', 'tres'];
    expect(pickRandomPhrase(list, () => 0)).toBe('uno');
    expect(pickRandomPhrase(list, () => 0.5)).toBe('dos');
    expect(pickRandomPhrase(list, () => 0.9999)).toBe('tres');
    expect(() => pickRandomPhrase([])).toThrow();
  });
});
