import { render } from '@testing-library/react';

import NewCard from './new-card';

describe('NewCard', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<NewCard />);
    expect(baseElement).toBeTruthy();
  });
});
