import { render } from '@testing-library/react';

import Happydemo from './happydemo';

describe('Happydemo', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<Happydemo />);
    expect(baseElement).toBeTruthy();
  });
});
