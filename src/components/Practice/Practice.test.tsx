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
  const input = screen.getByLabelText('Campo de escritura para la frase') as HTMLInputElement;
  return { onBack, input };
}

function getPhraseChars(phrase: string): HTMLElement[] {
  const container = screen.getByLabelText(phrase);
  return Array.from(container.querySelectorAll('[data-status]'));
}

describe('Practice', () => {
  it('renders all characters initially as pending with cursor on the first char and focuses input', () => {
    const { input } = renderPractice('Hola.');
    const chars = getPhraseChars('Hola.');

    expect(input).toHaveFocus();
    expect(chars).toHaveLength(5);
    expect(chars[0]).toHaveAttribute('data-status', 'pending');
    expect(chars[0]).toHaveAttribute('data-current', 'true');
    expect(chars[1]).toHaveAttribute('data-status', 'pending');
    expect(chars[1]).toHaveAttribute('data-current', 'false');
  });

  it('marks correct keys as correct and advances cursor', async () => {
    const user = userEvent.setup();
    const { input } = renderPractice('Ab');
    await user.keyboard('A');

    const chars = getPhraseChars('Ab');
    expect(chars[0]).toHaveAttribute('data-status', 'correct');
    expect(chars[0]).toHaveAttribute('data-current', 'false');
    expect(chars[1]).toHaveAttribute('data-status', 'pending');
    expect(chars[1]).toHaveAttribute('data-current', 'true');
    expect(input.value).toBe('');
  });

  it('marks wrong keys as error without advancing cursor, then clears on correct key', async () => {
    const user = userEvent.setup();
    renderPractice('Ab');
    await user.keyboard('a');

    let chars = getPhraseChars('Ab');
    expect(chars[0]).toHaveAttribute('data-status', 'error');
    expect(chars[0]).toHaveAttribute('data-current', 'true');

    await user.keyboard('A');
    chars = getPhraseChars('Ab');
    expect(chars[0]).toHaveAttribute('data-status', 'correct');
    expect(chars[1]).toHaveAttribute('data-current', 'true');
  });

  it('ignores Backspace cleanly', async () => {
    const user = userEvent.setup();
    renderPractice('á');
    await user.keyboard('{Backspace}');

    const chars = getPhraseChars('á');
    expect(chars[0]).toHaveAttribute('data-status', 'pending');
    expect(chars[0]).toHaveAttribute('data-current', 'true');
  });

  it('handles dead-key composition for accented characters without false errors', () => {
    const { input } = renderPractice('íü');

    // First dead key: ´ + i -> í
    fireEvent.compositionStart(input);
    input.value = '´';
    fireEvent.input(input, { isComposing: true });

    let chars = getPhraseChars('íü');
    expect(chars[0]).toHaveAttribute('data-status', 'pending');
    expect(chars[0]).toHaveAttribute('data-current', 'true');

    input.value = 'í';
    fireEvent.compositionEnd(input, { data: 'í' });

    chars = getPhraseChars('íü');
    expect(chars[0]).toHaveAttribute('data-status', 'correct');
    expect(chars[1]).toHaveAttribute('data-current', 'true');
    expect(input.value).toBe('');

    // Trailing non-composing input event with empty value must not cause errors
    fireEvent.input(input);
    chars = getPhraseChars('íü');
    expect(chars[1]).toHaveAttribute('data-status', 'pending');

    // Second dead key: ¨ + u -> ü
    fireEvent.compositionStart(input);
    input.value = '¨';
    fireEvent.input(input, { isComposing: true });
    input.value = 'ü';
    fireEvent.compositionEnd(input, { data: 'ü' });

    chars = getPhraseChars('íü');
    expect(chars[1]).toHaveAttribute('data-status', 'correct');
  });

  it('handles special Spanish characters such as @ and €', async () => {
    const user = userEvent.setup();
    renderPractice('@€');
    await user.keyboard('@€');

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
