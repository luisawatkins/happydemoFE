import { render } from '@testing-library/react';

import Confetti from './confetti';

describe('Confetti', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<Confetti />);
    expect(baseElement).toBeTruthy();
  });
});
