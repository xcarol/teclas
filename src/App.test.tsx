import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { esEsExercises } from './data/exercises/es/es-ES';

describe('App', () => {
  it('renders Landing with title and 4 Spanish keyboard exercise buttons', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Teclas' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Mayúsculas y minúsculas/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Puntuación y acentuación/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Exclamación e interrogación/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Caracteres especiales/i })).toBeInTheDocument();
  });

  it('opens Practice with a phrase from the selected group and navigates back to Landing', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Exclamación e interrogación/i }));

    const backButton = screen.getByRole('button', { name: /volver/i });
    expect(backButton).toBeInTheDocument();

    const matchedPhrase = esEsExercises['exclamation-question'].find((phrase) =>
      screen.queryByLabelText(phrase),
    );
    expect(matchedPhrase).toBeDefined();

    await user.click(backButton);
    expect(screen.getByRole('heading', { name: 'Teclas' })).toBeInTheDocument();
  });
});
