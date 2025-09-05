import { render } from '@testing-library/react';

import ErrorNotFound from './error-not-found';

describe('ErrorNotFound', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<ErrorNotFound />);
    expect(baseElement).toBeTruthy();
  });
});
