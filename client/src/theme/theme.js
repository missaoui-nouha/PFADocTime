/**
 * ============================================
 * Thème Material UI personnalisé
 * ============================================
 * 
 * Configure les couleurs, typographie et styles
 * des composants MUI pour correspondre au design
 * de Doctime.
 */

import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  // Palette de couleurs personnalisée
  palette: {
    primary: {
      main: '#00a7b8',      // Teal principal
      light: '#b2ebf2',
      dark: '#008a98',
      contrastText: '#fff'
    },
    secondary: {
      main: '#00bcd4',      // Cyan
      light: '#b2ebf2',
      dark: '#008a98',
      contrastText: '#fff'
    },
    success: {
      main: '#10b981'
    },
    warning: {
      main: '#f59e0b'
    },
    error: {
      main: '#ef4444'
    },
    background: {
      default: '#f4f7fe',
      paper: '#ffffff'
    },
    text: {
      primary: '#1a1a2e',
      secondary: '#636e8a'
    }
  },

  // Typographie avec la police Inter
  typography: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    h1: { fontWeight: 700, fontSize: '2.5rem' },
    h2: { fontWeight: 700, fontSize: '2rem' },
    h3: { fontWeight: 600, fontSize: '1.5rem' },
    h4: { fontWeight: 600, fontSize: '1.25rem' },
    h5: { fontWeight: 600, fontSize: '1.1rem' },
    h6: { fontWeight: 600, fontSize: '1rem' },
    button: { textTransform: 'none', fontWeight: 600 }
  },

  // Formes arrondies
  shape: {
    borderRadius: 12
  },

  // Personnalisation des composants MUI
  components: {
    // Boutons avec coins arrondis et ombre
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '10px',
          padding: '10px 24px',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 4px 12px rgba(0, 167, 184, 0.3)'
          }
        },
        contained: {
          background: 'linear-gradient(135deg, #00a7b8 0%, #00d4c4 100%)',
          '&:hover': {
            background: 'linear-gradient(135deg, #008a98 0%, #00b8a9 100%)'
          }
        }
      }
    },

    // Champs de texte avec styles modernes
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: '10px',
            '&:hover fieldset': {
              borderColor: '#00a7b8'
            }
          }
        }
      }
    },

    // Cartes avec ombres subtiles
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: '16px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.06)',
          border: '1px solid rgba(0, 0, 0, 0.04)'
        }
      }
    },

    // Papier (Paper) avec coins arrondis
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: '12px'
        }
      }
    }
  }
});

export default theme;
