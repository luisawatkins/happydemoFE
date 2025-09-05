import { render } from '@testing-library/react';

import UseToast from './use-toast';

describe('UseToast', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<UseToast />);
    expect(baseElement).toBeTruthy();
  });
});
