import { render } from '@testing-library/react';

import ItemSwipe from './item-swipe';

describe('ItemSwipe', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<ItemSwipe />);
    expect(baseElement).toBeTruthy();
  });
});
