import { render } from '@testing-library/react';

import WorkspaceDropDown from './workspace-drop-down';

describe('WorkspaceDropDown', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<WorkspaceDropDown />);
    expect(baseElement).toBeTruthy();
  });
});
