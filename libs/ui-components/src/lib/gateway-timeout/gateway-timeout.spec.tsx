import { render } from '@testing-library/react';

import GatewayTimeout from './gateway-timeout';

describe('GatewayTimeout', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<GatewayTimeout />);
    expect(baseElement).toBeTruthy();
  });
});
