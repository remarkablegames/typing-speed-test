import { render, screen } from '@testing-library/react';

import { App } from '.';

describe('App component', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders the game shell and header', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Typing Speed Test',
      }),
    ).toBeVisible();
    expect(
      screen.getByText('Find your rhythm. See how fast your fingers can fly.'),
    ).toBeVisible();
    expect(screen.getByRole('region', { name: 'Typing test' })).toBeVisible();
    expect(
      screen.getByText(/personal bests stay in this browser/i),
    ).toBeVisible();
  });

  it('starts idle with the input focused and no saved best', () => {
    render(<App />);

    expect(screen.getByRole('radio', { name: '30 seconds' })).toBeChecked();
    expect(
      screen.getByRole('textbox', { name: 'Type the words' }),
    ).toHaveFocus();
    expect(screen.getByText('Best')).toBeVisible();
    expect(screen.getByText('—')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Restart' })).toBeVisible();
    expect(
      screen.getByRole('region', { name: 'Live statistics' }),
    ).toHaveTextContent(/Time left30sWPM0Accuracy100%/);
  });
});
