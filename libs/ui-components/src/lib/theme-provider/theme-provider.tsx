import './theme-provider.module.scss';

import {
  ThemeProvider as RBThemeProvider,
  ThemeProviderProps,
} from 'react-bootstrap';

export const ThemeProvider = (props: ThemeProviderProps) => {
  return <RBThemeProvider {...props}></RBThemeProvider>;
};
