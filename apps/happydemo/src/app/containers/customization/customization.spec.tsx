import { render } from '@testing-library/react';

import Customization from './customization';

describe('Customization', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<Customization />);
    expect(baseElement).toBeTruthy();
  });
});
