import { render } from '@testing-library/react';

import WorkspaceSetting from './workspace-setting';

describe('WorkspaceSetting', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<WorkspaceSetting />);
    expect(baseElement).toBeTruthy();
  });
});
