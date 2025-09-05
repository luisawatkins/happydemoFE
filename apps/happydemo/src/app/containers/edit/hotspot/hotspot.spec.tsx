import { render } from '@testing-library/react';

import Hotspot from './hotspot';

describe('Hotspot', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<Hotspot />);
    expect(baseElement).toBeTruthy();
  });
});
