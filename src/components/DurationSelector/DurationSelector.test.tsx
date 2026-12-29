import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { DurationSelector } from '.';

describe('DurationSelector', () => {
  it('renders the duration options and marks the current one', () => {
    render(
      <DurationSelector duration={30} disabled={false} onChange={vi.fn()} />,
    );

    const group = screen.getByRole('group', {
      name: 'Test duration',
    });
    const fifteen = screen.getByRole('radio', {
      name: '15 seconds',
    });
    const thirty = screen.getByRole('radio', {
      name: '30 seconds',
    });
    const sixty = screen.getByRole('radio', {
      name: '60 seconds',
    });

    expect(group).toBeVisible();
    expect(fifteen).not.toBeChecked();
    expect(thirty).toBeChecked();
    expect(sixty).not.toBeChecked();
    expect(screen.getByText('15s')).toBeVisible();
    expect(screen.getByText('30s')).toBeVisible();
    expect(screen.getByText('60s')).toBeVisible();
  });

  it('calls onChange with the chosen duration', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <DurationSelector duration={30} disabled={false} onChange={onChange} />,
    );

    await user.click(screen.getByRole('radio', { name: '15 seconds' }));
    expect(onChange).toHaveBeenCalledWith(15);

    await user.click(screen.getByRole('radio', { name: '60 seconds' }));
    expect(onChange).toHaveBeenCalledWith(60);
  });

  it('disables all options while a test is running', () => {
    render(<DurationSelector duration={15} disabled onChange={vi.fn()} />);

    expect(screen.getByRole('radio', { name: '15 seconds' })).toBeDisabled();
    expect(screen.getByRole('radio', { name: '30 seconds' })).toBeDisabled();
    expect(screen.getByRole('radio', { name: '60 seconds' })).toBeDisabled();
  });
});
