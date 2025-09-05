import { render } from '@testing-library/react';

import SharedDemo from './shared-demo';

describe('SharedDemo', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<SharedDemo />);
    expect(baseElement).toBeTruthy();
  });
});
