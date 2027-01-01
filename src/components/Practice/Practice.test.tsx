import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { LocaleProvider } from '../../hooks/useLocale';
import { Practice } from './Practice';

function renderPractice(phrase = 'Hola á', onBack = vi.fn()) {
  render(
    <LocaleProvider>
      <Practice groupId="punctuation-accents" phrase={phrase} onBack={onBack} />
    </LocaleProvider>,
  );
  return { onBack };
}

function getPhraseChars(phrase: string): HTMLElement[] {
  const container = screen.getByLabelText(phrase);
  return Array.from(container.querySelectorAll('[data-status]'));
}

describe('Practice', () => {
  it('renders all characters initially as pending with cursor on the first char', () => {
    renderPractice('Hola.');
    const chars = getPhraseChars('Hola.');

    expect(chars).toHaveLength(5);
    expect(chars[0]).toHaveAttribute('data-status', 'pending');
    expect(chars[0]).toHaveAttribute('data-current', 'true');
    expect(chars[1]).toHaveAttribute('data-status', 'pending');
    expect(chars[1]).toHaveAttribute('data-current', 'false');
  });

  it('marks correct keys as correct and advances cursor', () => {
    renderPractice('Ab');
    fireEvent.keyDown(window, { key: 'A' });

    const chars = getPhraseChars('Ab');
    expect(chars[0]).toHaveAttribute('data-status', 'correct');
    expect(chars[0]).toHaveAttribute('data-current', 'false');
    expect(chars[1]).toHaveAttribute('data-status', 'pending');
    expect(chars[1]).toHaveAttribute('data-current', 'true');
  });

  it('marks wrong keys as error without advancing cursor, then clears on correct key', () => {
    renderPractice('Ab');
    fireEvent.keyDown(window, { key: 'a' });

    let chars = getPhraseChars('Ab');
    expect(chars[0]).toHaveAttribute('data-status', 'error');
    expect(chars[0]).toHaveAttribute('data-current', 'true');

    fireEvent.keyDown(window, { key: 'A' });
    chars = getPhraseChars('Ab');
    expect(chars[0]).toHaveAttribute('data-status', 'correct');
    expect(chars[1]).toHaveAttribute('data-current', 'true');
  });

  it('ignores Backspace and Dead keys cleanly', () => {
    renderPractice('á');
    fireEvent.keyDown(window, { key: 'Backspace' });
    fireEvent.keyDown(window, { key: 'Dead' });

    let chars = getPhraseChars('á');
    expect(chars[0]).toHaveAttribute('data-status', 'pending');
    expect(chars[0]).toHaveAttribute('data-current', 'true');

    fireEvent.keyDown(window, { key: 'á' });
    chars = getPhraseChars('á');
    expect(chars[0]).toHaveAttribute('data-status', 'correct');
  });

  it('handles AltGr combos reported as ctrlKey + altKey on Windows', () => {
    renderPractice('@€');
    fireEvent.keyDown(window, { key: '@', ctrlKey: true, altKey: true });
    fireEvent.keyDown(window, { key: '€', ctrlKey: true, altKey: true });

    const chars = getPhraseChars('@€');
    expect(chars[0]).toHaveAttribute('data-status', 'correct');
    expect(chars[1]).toHaveAttribute('data-status', 'correct');
  });

  it('returns to Landing when Back button is clicked', async () => {
    const user = userEvent.setup();
    const { onBack } = renderPractice('Hola');

    await user.click(screen.getByRole('button', { name: /volver/i }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
