import { render } from '@testing-library/react';

import CheckMail from './check-mail';

describe('CheckMail', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<CheckMail />);
    expect(baseElement).toBeTruthy();
  });
});
