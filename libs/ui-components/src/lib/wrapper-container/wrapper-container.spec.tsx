import { render } from '@testing-library/react';

import WrapperContainer from './wrapper-container';

describe('WrapperContainer', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<WrapperContainer />);
    expect(baseElement).toBeTruthy();
  });
});
