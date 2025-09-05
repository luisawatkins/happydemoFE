import { render } from '@testing-library/react';

import Custom from './custom';

describe('Custom', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<Custom />);
    expect(baseElement).toBeTruthy();
  });
});
