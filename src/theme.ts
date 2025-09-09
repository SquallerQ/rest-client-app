import { createTheme } from '@mui/material/styles';
import variables from '~/styles/variables.module.scss';

export const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: variables.darkPrimary,
    },
    secondary: {
      main: variables.darkSecondary,
    },
    text: {
      primary: variables.darkTextPrimary,
      secondary: variables.darkTextSecondary,
    },
  },
});

export const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: variables.lightPrimary,
    },
    secondary: {
      main: variables.lightSecondary,
    },
    background: {
      default: variables.lightBackgroundDefault,
      paper: variables.lightBackgroundPaper,
    },
    text: {
      primary: variables.lightTextPrimary,
      secondary: variables.lightTextSecondary,
    },
  },
});
