import { render } from '@testing-library/react';

import ImageSlideshow from './image-slideshow';

describe('ImageSlideshow', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<ImageSlideshow />);
    expect(baseElement).toBeTruthy();
  });
});
