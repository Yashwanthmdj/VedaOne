import { fireEvent, render } from '@testing-library/react-native';

import { OtpField } from '@/features/auth/OtpField';

describe('OtpField', () => {
  test('shows one input and the pasted digits, including a leading zero', async () => {
    const onChange = jest.fn();
    const onOverflow = jest.fn();
    const screen = await render(
      <OtpField value="" length={6} onChange={onChange} onOverflow={onOverflow} accessibilityLabel="Enter the code" />,
    );
    expect(screen.getAllByLabelText('Enter the code')).toHaveLength(1);
    fireEvent.changeText(screen.getByLabelText('Enter the code'), '012345');
    expect(onChange).toHaveBeenCalledWith('012345');
    expect(onOverflow).not.toHaveBeenCalled();
  });

  test('does not shorten an autofilled code that is longer than six digits', async () => {
    const onChange = jest.fn();
    const onOverflow = jest.fn();
    const screen = await render(
      <OtpField value="" length={6} onChange={onChange} onOverflow={onOverflow} accessibilityLabel="Enter the code" />,
    );
    fireEvent.changeText(screen.getByLabelText('Enter the code'), '01234567');
    expect(onChange).toHaveBeenCalledWith('');
    expect(onOverflow).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalledWith('012345');
  });
});
