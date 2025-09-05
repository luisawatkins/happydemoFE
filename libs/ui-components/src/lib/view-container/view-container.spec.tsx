import { render } from '@testing-library/react';

import ViewContainer from './view-container';

describe('ViewContainer', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<ViewContainer />);
    expect(baseElement).toBeTruthy();
  });
});
