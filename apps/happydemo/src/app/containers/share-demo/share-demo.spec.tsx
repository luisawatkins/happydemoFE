import { render } from '@testing-library/react';

import ShareDemo from './share-demo';

describe('ShareDemo', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<ShareDemo />);
    expect(baseElement).toBeTruthy();
  });
});
