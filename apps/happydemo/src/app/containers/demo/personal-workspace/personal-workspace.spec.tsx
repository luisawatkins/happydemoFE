import { render } from '@testing-library/react';

import PersonalWorkspace from './personal-workspace';

describe('PersonalWorkspace', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<PersonalWorkspace />);
    expect(baseElement).toBeTruthy();
  });
});
