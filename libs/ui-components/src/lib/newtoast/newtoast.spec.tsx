import { render } from '@testing-library/react';

import Newtoast from './newtoast';

describe('Newtoast', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<Newtoast />);
    expect(baseElement).toBeTruthy();
  });
});
