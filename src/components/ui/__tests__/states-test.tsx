import { render } from '@testing-library/react-native';

import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';

describe('feedback states', () => {
  test('renders an empty state', async () => {
    const screen = await render(<EmptyState title="No bookings" body="Nothing is stored." />);
    expect(screen.getByText('No bookings')).toBeTruthy();
    expect(screen.getByText('Nothing is stored.')).toBeTruthy();
  });

  test('renders an error state action', async () => {
    const screen = await render(
      <ErrorState title="Location needs attention" body="Choose a city." actionLabel="Choose location" onAction={jest.fn()} />,
    );
    expect(screen.getByText('Location needs attention')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Choose location' })).toBeTruthy();
  });

  test('renders a loading placeholder', async () => {
    const screen = await render(<LoadingSkeleton label="Loading" />);
    expect(screen.getByLabelText('Loading')).toBeTruthy();
  });
});
