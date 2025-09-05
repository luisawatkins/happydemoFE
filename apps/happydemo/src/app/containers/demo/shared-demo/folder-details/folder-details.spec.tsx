import { render } from '@testing-library/react';

import FolderDetails from './folder-details';

describe('FolderDetails', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<FolderDetails />);
    expect(baseElement).toBeTruthy();
  });
});
