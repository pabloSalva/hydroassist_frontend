import { createTheme } from '@mui/material/styles';

declare module '@mui/material/styles' {
  interface Theme {
    custom: {
      colors: {
        waterBlue: string;
        hopeGreen: string;
        alertOrange: string;
        backgroundLight: string;
        textPrimary: string;
        textSecondary: string;
      };
    };
  }

  interface ThemeOptions {
    custom?: {
      colors?: {
        waterBlue?: string;
        hopeGreen?: string;
        alertOrange?: string;
        backgroundLight?: string;
        textPrimary?: string;
        textSecondary?: string;
      };
    };
  }
}

export const createHydroTheme = (alertLevel: string = 'normal') => {
  const baseColors = {
    waterBlue: '#1E88E5',
    hopeGreen: '#43A047',
    alertOrange: '#FB8C00',
    backgroundLight: '#FAFAFA',
    textPrimary: '#37474F',
    textSecondary: '#455A64',
  };

  const getAlertColors = () => {
    switch (alertLevel) {
      case 'emergency':
        return { primary: '#D32F2F', secondary: '#FFCDD2' };
      case 'warning':
        return { primary: baseColors.alertOrange, secondary: '#FFE0B2' };
      case 'caution':
        return { primary: '#F57C00', secondary: '#FFE0B2' };
      default:
        return { primary: baseColors.waterBlue, secondary: '#E3F2FD' };
    }
  };

  const alertColors = getAlertColors();

  return createTheme({
    typography: {
      fontFamily: '"Nunito", "Roboto", "Helvetica", "Arial", sans-serif',
      h4: {
        fontWeight: 700,
        fontSize: '1.75rem',
        color: baseColors.textPrimary,
      },
      h5: {
        fontWeight: 600,
        fontSize: '1.5rem',
        color: baseColors.textPrimary,
      },
      h6: {
        fontWeight: 600,
        fontSize: '1.25rem',
        color: baseColors.textPrimary,
      },
      body1: {
        fontSize: '1rem',
        fontWeight: 400,
        color: baseColors.textPrimary,
        lineHeight: 1.6,
      },
      body2: {
        fontSize: '0.875rem',
        fontWeight: 400,
        color: baseColors.textSecondary,
        lineHeight: 1.5,
      },
      button: {
        fontWeight: 600,
        textTransform: 'none',
      },
    },
    palette: {
      primary: {
        main: alertColors.primary,
        light: '#42A5F5',
        dark: '#0D47A1',
        contrastText: '#FFFFFF',
      },
      secondary: {
        main: baseColors.hopeGreen,
        light: '#66BB6A',
        dark: '#2E7D32',
        contrastText: '#FFFFFF',
      },
      error: {
        main: '#F44336',
        light: '#EF5350',
        dark: '#C62828',
      },
      warning: {
        main: baseColors.alertOrange,
        light: '#FFB74D',
        dark: '#E65100',
      },
      info: {
        main: baseColors.waterBlue,
        light: '#42A5F5',
        dark: '#0D47A1',
      },
      success: {
        main: baseColors.hopeGreen,
        light: '#66BB6A',
        dark: '#2E7D32',
      },
      background: {
        default: baseColors.backgroundLight,
        paper: '#FFFFFF',
      },
      text: {
        primary: baseColors.textPrimary,
        secondary: baseColors.textSecondary,
      },
    },
    custom: {
      colors: baseColors,
    },
    shape: {
      borderRadius: 16,
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            padding: '12px 24px',
            fontSize: '1rem',
            fontWeight: 600,
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            transition: 'all 0.2s ease-in-out',
            '&:hover': {
              transform: 'translateY(-1px)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            },
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
            borderRadius: 16,
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 12,
              fontSize: '1rem',
              '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: baseColors.waterBlue,
              },
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            fontWeight: 500,
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundColor: baseColors.waterBlue,
            boxShadow: '0 2px 12px rgba(30,136,229,0.15)',
          },
        },
      },
    },
  });
};

export default createHydroTheme;