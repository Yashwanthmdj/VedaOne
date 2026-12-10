import { fireEvent, render } from '@testing-library/react-native';

import { AppButton } from '@/components/ui/AppButton';

describe('AppButton', () => {
  test('presses when enabled and exposes its label', async () => {
    const onPress = jest.fn();
    const screen = await render(<AppButton label="Continue" onPress={onPress} />);
    fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('does not press when disabled', async () => {
    const onPress = jest.fn();
    const screen = await render(<AppButton label="Continue" onPress={onPress} disabled />);
    fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
    expect(onPress).not.toHaveBeenCalled();
  });
});
