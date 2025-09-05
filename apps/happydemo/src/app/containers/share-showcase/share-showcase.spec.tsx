import { render } from '@testing-library/react';

import ShareShowcase from './share-showcase';

describe('ShareShowcase', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<ShareShowcase />);
    expect(baseElement).toBeTruthy();
  });
});
