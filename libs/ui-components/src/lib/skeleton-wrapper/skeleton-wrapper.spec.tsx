import { render } from '@testing-library/react';

import SkeletonWrapper from './skeleton-wrapper';

describe('SkeletonWrapper', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<SkeletonWrapper />);
    expect(baseElement).toBeTruthy();
  });
});
