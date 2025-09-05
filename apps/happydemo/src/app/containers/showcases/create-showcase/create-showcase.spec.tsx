import { render } from '@testing-library/react';

import CreateShowcase from './create-showcase';

describe('CreateShowcase', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<CreateShowcase />);
    expect(baseElement).toBeTruthy();
  });
});
