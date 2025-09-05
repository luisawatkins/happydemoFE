import { render } from '@testing-library/react';

import TextColorPicker from './text-color-picker';

describe('TextColorPicker', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<TextColorPicker />);
    expect(baseElement).toBeTruthy();
  });
});
