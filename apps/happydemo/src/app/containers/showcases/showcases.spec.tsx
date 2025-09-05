import { render } from '@testing-library/react';

import Showcases from './showcases';

describe('Showcases', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<Showcases />);
    expect(baseElement).toBeTruthy();
  });
});
