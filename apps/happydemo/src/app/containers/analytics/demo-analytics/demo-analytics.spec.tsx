import { render } from '@testing-library/react';

import DemoAnalytics from './demo-analytics';

describe('DemoAnalytics', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<DemoAnalytics />);
    expect(baseElement).toBeTruthy();
  });
});
