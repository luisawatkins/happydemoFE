import { render } from '@testing-library/react';

import TitleCard from './title-card';

describe('TitleCard', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<TitleCard />);
    expect(baseElement).toBeTruthy();
  });
});
