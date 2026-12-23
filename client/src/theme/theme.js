import { createTheme, alpha } from '@mui/material/styles';
import { FONT_BODY, FONT_HEADING, getWarmTokens } from './tokens';

const getDesignTokens = (mode) => {
  const t = getWarmTokens(mode);
  const isDark = mode === 'dark';

  return {
    palette: {
      mode: isDark ? 'dark' : 'light',
      primary: {
        main: t.primary,
        dark: t.primaryHover,
        light: isDark ? '#6CAE8E' : '#3B6E57',
        contrastText: '#FFFFFF',
      },
      secondary: {
        main: t.secondary,
        dark: t.secondaryHover,
        light: isDark ? '#EEA588' : '#E79A7C',
        contrastText: '#FFFFFF',
      },
      success: {
        main: isDark ? '#6CAE8E' : '#244C3A',
        light: t.successBg,
        dark: t.successText,
        contrastText: '#FFFFFF',
      },
      warning: {
        main: isDark ? '#EBCB82' : '#C98A1C',
        light: t.warningBg,
        dark: t.warningText,
        contrastText: '#282D2A',
      },
      error: {
        main: isDark ? '#E28965' : '#C24D2C',
        light: t.criticalBg,
        dark: t.criticalText,
        contrastText: '#FFFFFF',
      },
      info: {
        main: isDark ? '#8AB8C6' : '#35687A',
        light: t.infoBg,
        dark: t.infoText,
        contrastText: '#FFFFFF',
      },
      background: {
        default: t.background,
        paper: t.paper,
      },
      text: {
        primary: t.textPrimary,
        secondary: t.textSecondary,
        disabled: isDark ? 'rgba(242, 239, 231, 0.38)' : 'rgba(40, 45, 42, 0.38)',
      },
      divider: t.border,
      action: {
        hover: isDark ? 'rgba(242, 239, 231, 0.05)' : 'rgba(36, 76, 58, 0.045)',
        selected: isDark ? 'rgba(77, 139, 110, 0.16)' : 'rgba(36, 76, 58, 0.08)',
        disabled: isDark ? 'rgba(242, 239, 231, 0.3)' : 'rgba(40, 45, 42, 0.3)',
        disabledBackground: isDark ? 'rgba(242, 239, 231, 0.08)' : 'rgba(40, 45, 42, 0.07)',
      },
    },
    typography: {
      fontFamily: FONT_BODY,
      h1: { fontFamily: FONT_HEADING, fontWeight: 800, fontSize: '2.75rem', lineHeight: 1.15, letterSpacing: '-0.025em' },
      h2: { fontFamily: FONT_HEADING, fontWeight: 800, fontSize: '2.15rem', lineHeight: 1.2, letterSpacing: '-0.02em' },
      h3: { fontFamily: FONT_HEADING, fontWeight: 800, fontSize: '1.75rem', lineHeight: 1.25, letterSpacing: '-0.02em' },
      h4: { fontFamily: FONT_HEADING, fontWeight: 800, fontSize: '1.5rem', lineHeight: 1.3, letterSpacing: '-0.015em' },
      h5: { fontFamily: FONT_HEADING, fontWeight: 700, fontSize: '1.25rem', lineHeight: 1.35, letterSpacing: '-0.01em' },
      h6: { fontFamily: FONT_HEADING, fontWeight: 700, fontSize: '1.05rem', lineHeight: 1.4 },
      subtitle1: { fontWeight: 600, fontSize: '1rem' },
      subtitle2: { fontWeight: 600, fontSize: '0.875rem' },
      body1: { fontSize: '0.96rem', lineHeight: 1.6 },
      body2: { fontSize: '0.875rem', lineHeight: 1.55 },
      caption: { fontSize: '0.75rem', lineHeight: 1.45 },
      overline: { fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.08em' },
      button: { textTransform: 'none', fontWeight: 600, fontFamily: FONT_BODY },
    },
    shape: {
      borderRadius: 12,
    },
    spacing: 8,
  };
};

const getComponents = (theme, mode) => {
  const t = getWarmTokens(mode);

  return {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: t.background,
          color: t.textPrimary,
          scrollbarWidth: 'thin',
          scrollbarColor: `${t.borderStrong} transparent`,
        },
        '*::-webkit-scrollbar': { width: 8, height: 8 },
        '*::-webkit-scrollbar-track': { background: 'transparent' },
        '*::-webkit-scrollbar-thumb': {
          background: t.borderStrong,
          borderRadius: 8,
        },
        '*::-webkit-scrollbar-thumb:hover': {
          background: t.textMuted,
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 10,
          fontWeight: 600,
          padding: '8px 18px',
          gap: 6,
          transition: 'background-color 0.18s ease, box-shadow 0.18s ease, transform 0.12s ease, border-color 0.18s ease',
          '&:active': { transform: 'scale(0.985)' },
          '& .MuiButton-startIcon, & .MuiButton-endIcon': {
            margin: 0,
          },
        },
        containedPrimary: {
          backgroundColor: t.primary,
          color: '#FFFFFF',
          '&:hover': {
            backgroundColor: t.primaryHover,
            boxShadow: `0 4px 14px ${alpha(t.primary, 0.25)}`,
          },
        },
        containedSecondary: {
          backgroundColor: t.secondary,
          color: '#FFFFFF',
          '&:hover': {
            backgroundColor: t.secondaryHover,
            boxShadow: `0 4px 14px ${alpha(t.secondary, 0.25)}`,
          },
        },
        outlined: {
          borderWidth: 1,
          borderColor: t.borderStrong,
          color: t.textPrimary,
          '&:hover': {
            borderWidth: 1,
            borderColor: t.primary,
            backgroundColor: t.primarySoft,
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          transition: 'background-color 0.18s ease, transform 0.12s ease',
          '&:active': { transform: 'scale(0.95)' },
        },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: t.paper,
          borderRadius: 16,
          border: `1px solid ${t.border}`,
        },
        elevation1: { boxShadow: t.shadowCard },
        elevation3: { boxShadow: t.shadowElevated },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: t.paper,
          borderRadius: 16,
          border: `1px solid ${t.border}`,
          boxShadow: t.shadowCard,
          transition: 'box-shadow 0.22s ease, transform 0.22s ease, border-color 0.22s ease',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          borderRadius: 999,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: t.paper,
          transition: 'border-color 0.18s ease, box-shadow 0.18s ease',
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: t.borderStrong,
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: t.primary,
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderWidth: 1.5,
            borderColor: t.primary,
          },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 18,
          backgroundImage: 'none',
          backgroundColor: t.paper,
          border: `1px solid ${t.border}`,
          boxShadow: t.shadowElevated,
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          fontFamily: FONT_HEADING,
          fontWeight: 700,
          fontSize: '1.2rem',
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: 14,
          boxShadow: t.shadowElevated,
          border: `1px solid ${t.border}`,
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          margin: '2px 6px',
          fontSize: '0.875rem',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          padding: '13px 16px',
          borderBottomColor: t.border,
          fontVariantNumeric: 'tabular-nums',
        },
        head: {
          fontWeight: 700,
          fontSize: '0.78rem',
          letterSpacing: '0.03em',
          textTransform: 'uppercase',
          color: t.textSecondary,
          backgroundColor: t.subtle,
          borderBottom: `1px solid ${t.border}`,
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:last-child .MuiTableCell-root': { borderBottom: 'none' },
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          fontSize: '0.9rem',
          minHeight: 44,
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          border: `1px solid ${t.border}`,
        },
        standardSuccess: { backgroundColor: t.successBg, color: t.successText, borderColor: t.successBorder },
        standardWarning: { backgroundColor: t.warningBg, color: t.warningText, borderColor: t.warningBorder },
        standardError: { backgroundColor: t.criticalBg, color: t.criticalText, borderColor: t.criticalBorder },
        standardInfo: { backgroundColor: t.infoBg, color: t.infoText, borderColor: t.infoBorder },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: mode === 'dark' ? '#F2EFE7' : '#282D2A',
          color: mode === 'dark' ? '#141916' : '#FFFFFF',
          fontSize: '0.75rem',
          fontWeight: 600,
          borderRadius: 8,
          padding: '6px 10px',
        },
      },
    },
  };
};

export const getTheme = (mode = 'light') => {
  const normalized = mode === 'dark' ? 'dark' : 'light';
  let theme = createTheme(getDesignTokens(normalized));
  theme = createTheme(theme, {
    components: getComponents(theme, normalized),
  });
  return theme;
};

export default getTheme;
