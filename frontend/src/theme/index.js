import { createTheme } from '@mui/material/styles';
import UnfoldMoreIcon from '@mui/icons-material/UnfoldMoreRounded';
import { glass, scrim } from './glass';
import {
  ACCENT,
  ACCENT_HOVER,
  ACCENT_PRESSED,
  ACCENT_TEXT,
  AMBIENT_WASH,
  CANVAS,
  COARSE_POINTER,
  DESTRUCTIVE,
  DESTRUCTIVE_TEXT,
  EASE,
  FILL,
  FOCUS_RING,
  FONT_STACK,
  HAIRLINE,
  INK,
  INK_SECONDARY,
  INPUT_BORDER,
  INPUT_BORDER_HOVER,
  RADIUS,
  SUCCESS,
  SUCCESS_TEXT,
  WARNING_TEXT,
  transition,
} from './tokens';

// Icon buttons inside a field stay smaller than the 48px field so their hover and focus fill never touches the border.
const ADORNMENT_BUTTON = 40;

const touchTarget = (theme, size = 44) => ({
  [theme.breakpoints.down('md')]: { minHeight: size },
  [COARSE_POINTER]: { minHeight: size },
});

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: ACCENT, dark: ACCENT_PRESSED, light: '#4da3ff', contrastText: '#ffffff' },
    secondary: { main: INK_SECONDARY },
    neutral: { main: FILL, dark: '#dcdce2', light: '#f2f2f5', contrastText: INK },
    success: { main: SUCCESS_TEXT },
    warning: { main: WARNING_TEXT },
    error: { main: DESTRUCTIVE_TEXT, light: DESTRUCTIVE },
    background: { default: CANVAS, paper: '#ffffff' },
    text: { primary: INK, secondary: INK_SECONDARY },
    divider: HAIRLINE,
  },
  shape: { borderRadius: RADIUS.control },
  typography: {
    fontFamily: FONT_STACK,
    htmlFontSize: 16,
    h1: { fontSize: '2.5rem', lineHeight: 1.1, fontWeight: 700, letterSpacing: '-0.02em' },
    h2: { fontSize: '2.125rem', lineHeight: 1.18, fontWeight: 700, letterSpacing: '-0.02em' },
    h3: { fontSize: '1.75rem', lineHeight: 1.2, fontWeight: 700, letterSpacing: '-0.02em' },
    h4: { fontSize: '1.375rem', lineHeight: 1.27, fontWeight: 600, letterSpacing: '-0.018em' },
    h5: { fontSize: '1.25rem', lineHeight: 1.3, fontWeight: 600, letterSpacing: '-0.015em' },
    h6: { fontSize: '1.0625rem', lineHeight: 1.35, fontWeight: 600, letterSpacing: '-0.012em' },
    subtitle1: { fontSize: '0.9375rem', lineHeight: '22px', fontWeight: 500, letterSpacing: '-0.01em' },
    subtitle2: { fontSize: '0.8125rem', lineHeight: '18px', fontWeight: 500, letterSpacing: '-0.005em' },
    body1: { fontSize: '0.9375rem', lineHeight: '22px', letterSpacing: '-0.01em' },
    body2: { fontSize: '0.8125rem', lineHeight: '18px', letterSpacing: '-0.005em' },
    caption: { fontSize: '0.75rem', lineHeight: '16px', letterSpacing: '-0.01em' },
    button: { textTransform: 'none', fontWeight: 500, letterSpacing: '-0.01em' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: { WebkitTextSizeAdjust: '100%' },
        body: {
          backgroundColor: CANVAS,
          fontSize: '0.9375rem',
          lineHeight: '22px',
          letterSpacing: '-0.01em',
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale',
          textRendering: 'optimizeLegibility',
        },
        'body::before': { content: '""', position: 'fixed', inset: 0, zIndex: -1, pointerEvents: 'none', background: AMBIENT_WASH },
        '::selection': { backgroundColor: 'rgba(0, 113, 227, 0.2)' },
        'input[type="search"]::-webkit-search-cancel-button': { WebkitAppearance: 'none', appearance: 'none' },
        '.visually-hidden': {
          position: 'absolute',
          width: 1,
          height: 1,
          overflow: 'hidden',
          clip: 'rect(0 0 0 0)',
          whiteSpace: 'nowrap',
        },
        ':where(a, button, [role="button"], [role="radio"], [role="switch"]):focus-visible': {
          outline: `2px solid ${ACCENT}`,
          outlineOffset: 0,
          boxShadow: '0 0 0 6px rgba(0, 113, 227, 0.28)',
        },
        '@keyframes lmsRise': { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'none' } },
        '@keyframes lmsFade': { from: { opacity: 0 }, to: { opacity: 1 } },
        '@keyframes lmsShimmer': { '0%': { backgroundPosition: '200% 0' }, '100%': { backgroundPosition: '-200% 0' } },
        '@media (prefers-reduced-motion: reduce)': {
          '*, *::before, *::after': {
            animationDuration: '0.01ms !important',
            animationIterationCount: '1 !important',
            transitionDuration: '0.01ms !important',
            scrollBehavior: 'auto !important',
          },
        },
      },
    },
    MuiButtonBase: { defaultProps: { disableRipple: true } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: RADIUS.pill,
          padding: '9px 20px',
          minHeight: 40,
          fontSize: '0.9375rem',
          lineHeight: '22px',
          fontWeight: 500,
          whiteSpace: 'nowrap',
          transition: transition('background-color', 'color', 'transform', 'box-shadow'),
          '&:active': { transform: 'scale(0.98)' },
          ...touchTarget(theme),
        }),
        sizeSmall: ({ theme }) => ({ padding: '5px 14px', minHeight: 32, fontSize: '0.8125rem', lineHeight: '20px', ...touchTarget(theme) }),
        sizeLarge: { padding: '12px 24px', minHeight: 48, fontSize: '1rem' },
        containedPrimary: {
          backgroundColor: ACCENT,
          '&:hover': { backgroundColor: ACCENT_HOVER },
          '&:active': { backgroundColor: ACCENT_PRESSED },
          '&&.Mui-disabled': { backgroundColor: ACCENT, color: '#fff', opacity: 0.4 },
        },
        containedError: {
          backgroundColor: DESTRUCTIVE_TEXT,
          '&:hover': { backgroundColor: '#c10013' },
          '&&.Mui-disabled': { backgroundColor: DESTRUCTIVE_TEXT, color: '#fff', opacity: 0.4 },
        },
        outlined: {
          borderColor: INPUT_BORDER,
          color: INK,
          '&:hover': { borderColor: INPUT_BORDER_HOVER, backgroundColor: 'rgba(0, 0, 0, 0.03)' },
        },
        text: { '&:hover': { backgroundColor: 'rgba(0, 113, 227, 0.08)' } },
      },
      variants: [
        {
          props: { variant: 'contained', color: 'neutral' },
          style: {
            backgroundColor: FILL,
            color: INK,
            '&:hover': { backgroundColor: '#dcdce2' },
            '&:active': { backgroundColor: '#d2d2d8' },
            '&&.Mui-disabled': { backgroundColor: FILL, color: INK, opacity: 0.5 },
          },
        },
        { props: { variant: 'text', color: 'primary' }, style: { color: ACCENT_TEXT } },
        {
          props: { variant: 'text', color: 'error' },
          style: { backgroundColor: 'rgba(255, 59, 48, 0.1)', color: DESTRUCTIVE_TEXT, '&:hover': { backgroundColor: 'rgba(255, 59, 48, 0.18)' } },
        },
      ],
    },
    MuiIconButton: {
      styleOverrides: {
        root: ({ theme, ownerState }) => ({
          padding: 8,
          color: ownerState.color === 'default' || !ownerState.color ? INK_SECONDARY : undefined,
          transition: transition('background-color', 'color', 'transform'),
          '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.06)' },
          '&:active': { transform: 'scale(0.94)' },
          [theme.breakpoints.down('md')]: { minWidth: 44, minHeight: 44 },
          [COARSE_POINTER]: { minWidth: 44, minHeight: 44 },
        }),
        sizeSmall: { padding: 8 },
      },
    },
    MuiSvgIcon: {
      styleOverrides: { fontSizeSmall: { fontSize: '1.25rem' }, fontSizeMedium: { fontSize: '1.25rem' } },
    },
    MuiLink: {
      defaultProps: { underline: 'hover' },
      styleOverrides: { root: { color: ACCENT_TEXT, transition: transition('color', 'text-decoration-color') } },
    },
    MuiPaper: {
      styleOverrides: { root: { backgroundImage: 'none', color: INK } },
    },
    MuiDivider: { styleOverrides: { root: { borderColor: HAIRLINE } } },
    MuiTextField: { defaultProps: { fullWidth: true } },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          position: 'static',
          transform: 'none',
          maxWidth: '100%',
          marginBottom: 6,
          fontSize: '0.8125rem',
          lineHeight: '18px',
          fontWeight: 500,
          letterSpacing: '-0.005em',
          color: INK_SECONDARY,
          pointerEvents: 'auto',
          '&.Mui-focused, &.Mui-error, &.Mui-disabled': { color: INK_SECONDARY },
          '& .MuiFormLabel-asterisk': { color: INK_SECONDARY },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: RADIUS.control,
          backgroundColor: '#ffffff',
          minHeight: 48,
          fontSize: '0.9375rem',
          transition: transition('box-shadow', 'background-color'),
          [theme.breakpoints.down('md')]: { fontSize: '1.0625rem' },
          '& .MuiOutlinedInput-notchedOutline': {
            top: 0,
            borderWidth: 1,
            borderColor: INPUT_BORDER,
            transition: transition('border-color'),
            '& legend': { display: 'none' },
          },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: INPUT_BORDER_HOVER },
          '&.Mui-focused': { boxShadow: FOCUS_RING },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderWidth: 1, borderColor: ACCENT },
          '&.Mui-error .MuiOutlinedInput-notchedOutline': { borderColor: DESTRUCTIVE },
          '&.Mui-error.Mui-focused': { boxShadow: '0 0 0 4px rgba(255, 59, 48, 0.24)' },
          '&.Mui-disabled': { backgroundColor: CANVAS },
          '&.Mui-disabled .MuiOutlinedInput-notchedOutline': { borderColor: HAIRLINE },
          '&.MuiInputBase-multiline': { padding: 0 },
        }),
        input: {
          padding: '12px 14px',
          height: 'auto',
          lineHeight: '24px',
          '&::placeholder': { color: INK_SECONDARY, opacity: 1 },
        },
        inputMultiline: { padding: '12px 14px' },
        adornedStart: { paddingLeft: 12 },
        adornedEnd: { paddingRight: 4 },
      },
    },
    MuiInputAdornment: {
      styleOverrides: {
        root: {
          '& .MuiIconButton-root': {
            width: ADORNMENT_BUTTON,
            height: ADORNMENT_BUTTON,
            minWidth: ADORNMENT_BUTTON,
            minHeight: ADORNMENT_BUTTON,
            margin: 0,
            padding: 0,
            borderRadius: RADIUS.control - 2,
            // The usual halo would spill over the field border, so the ring sits inside the button.
            '&:focus-visible': { outline: 'none', boxShadow: `inset 0 0 0 2px ${ACCENT}` },
          },
        },
      },
    },
    MuiSelect: {
      defaultProps: { IconComponent: UnfoldMoreIcon },
      styleOverrides: {
        select: { '&.MuiOutlinedInput-input': { paddingRight: 40 } },
        icon: { right: 12, fontSize: 18, color: INK_SECONDARY },
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          display: 'flex',
          alignItems: 'flex-start',
          gap: 6,
          margin: '6px 2px 0',
          fontSize: '0.8125rem',
          lineHeight: '18px',
          letterSpacing: '-0.005em',
          color: INK_SECONDARY,
          '&.Mui-error': { color: DESTRUCTIVE_TEXT },
        },
      },
    },
    MuiPopover: {
      styleOverrides: {
        paper: { ...glass('sheet'), borderRadius: 14, marginTop: 6, animation: `lmsRise 0.32s ${EASE}` },
      },
    },
    MuiMenu: {
      styleOverrides: { list: { padding: 6 } },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 8,
          minHeight: 36,
          padding: '7px 12px',
          fontSize: '0.9375rem',
          transition: transition('background-color', 'color'),
          '&:hover, &.Mui-focusVisible': { backgroundColor: 'rgba(0, 0, 0, 0.06)' },
          '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: 'rgba(0, 113, 227, 0.12)', color: ACCENT_TEXT },
          ...touchTarget(theme),
        }),
      },
    },
    MuiListItemIcon: { styleOverrides: { root: { minWidth: 32, color: 'inherit' } } },
    MuiBackdrop: {
      styleOverrides: {
        root: { ...scrim, '&.MuiBackdrop-invisible': { backgroundColor: 'transparent', backdropFilter: 'none', WebkitBackdropFilter: 'none' } },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { ...glass('sheet'), borderRadius: RADIUS.sheet, margin: 16, animation: `lmsRise 0.32s ${EASE}` },
      },
    },
    MuiDialogTitle: {
      styleOverrides: { root: { padding: '24px 24px 8px', fontSize: '1.25rem', lineHeight: 1.3, fontWeight: 600, letterSpacing: '-0.015em' } },
    },
    MuiDialogContent: { styleOverrides: { root: { padding: '8px 24px' } } },
    MuiDialogContentText: { styleOverrides: { root: { fontSize: '0.9375rem', lineHeight: '22px', color: INK_SECONDARY } } },
    MuiDialogActions: {
      styleOverrides: {
        root: ({ theme }) => ({
          padding: '16px 24px 24px',
          gap: 8,
          '& > :not(style) ~ :not(style)': { marginLeft: 0 },
          '& .MuiButton-colorNeutral': { backgroundColor: 'rgba(0, 0, 0, 0.07)', '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.11)' } },
          [theme.breakpoints.down('sm')]: { flexDirection: 'column-reverse', alignItems: 'stretch', '& > *': { width: '100%' } },
        }),
      },
    },
    MuiDrawer: {
      styleOverrides: { paper: { backgroundImage: 'none' } },
    },
    MuiTooltip: {
      defaultProps: { enterTouchDelay: 0 },
      styleOverrides: {
        tooltip: {
          backgroundColor: 'rgba(29, 29, 31, 0.92)',
          backdropFilter: 'blur(12px)',
          borderRadius: 8,
          padding: '6px 10px',
          fontSize: '0.75rem',
          lineHeight: '16px',
          fontWeight: 500,
          letterSpacing: '-0.005em',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { height: 24, borderRadius: RADIUS.pill, fontSize: '0.8125rem', fontWeight: 500, backgroundColor: 'rgba(0, 0, 0, 0.05)', color: INK_SECONDARY },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: { borderRadius: 14, padding: '10px 14px', alignItems: 'center', fontSize: '0.9375rem', color: INK },
        icon: { padding: 0, marginRight: 10, opacity: 1 },
        message: { padding: 0 },
        standardError: { backgroundColor: 'rgba(255, 59, 48, 0.09)', '& .MuiAlert-icon': { color: DESTRUCTIVE } },
        standardWarning: { backgroundColor: 'rgba(255, 149, 0, 0.13)', '& .MuiAlert-icon': { color: '#ff9500' } },
        standardSuccess: { backgroundColor: 'rgba(52, 199, 89, 0.13)', '& .MuiAlert-icon': { color: SUCCESS_TEXT } },
        standardInfo: { backgroundColor: 'rgba(0, 113, 227, 0.09)', '& .MuiAlert-icon': { color: ACCENT } },
      },
    },
    MuiTable: { styleOverrides: { root: { borderCollapse: 'separate' } } },
    MuiTableCell: {
      styleOverrides: {
        root: ({ theme }) => ({
          height: 56,
          padding: '0 16px',
          fontSize: '0.9375rem',
          lineHeight: '22px',
          borderBottom: `1px solid ${HAIRLINE}`,
          '&:first-of-type': { paddingLeft: 24 },
          '&:last-of-type': { paddingRight: 20 },
          [theme.breakpoints.down('lg')]: { paddingInline: 12 },
        }),
        head: { height: 44, fontSize: '0.75rem', lineHeight: '16px', fontWeight: 500, letterSpacing: '-0.005em', color: INK_SECONDARY, backgroundColor: 'transparent' },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          transition: transition('background-color'),
          '&:last-child td': { borderBottom: 0 },
          '&.MuiTableRow-hover:hover': { backgroundColor: CANVAS },
        },
      },
    },
    MuiSkeleton: {
      defaultProps: { animation: false },
      styleOverrides: {
        root: {
          backgroundColor: 'rgba(0, 0, 0, 0.04)',
          backgroundImage: 'linear-gradient(90deg, transparent 30%, rgba(255, 255, 255, 0.65) 50%, transparent 70%)',
          backgroundSize: '200% 100%',
          animation: 'lmsShimmer 1.8s linear infinite',
        },
      },
    },
    MuiAvatar: {
      styleOverrides: { root: { backgroundColor: FILL, color: INK, fontWeight: 600, fontSize: '0.8125rem', letterSpacing: 0 } },
    },
    MuiCircularProgress: { defaultProps: { thickness: 4 } },
    MuiSwitch: {
      defaultProps: { disableRipple: true },
      styleOverrides: {
        root: {
          width: 51,
          height: 31,
          padding: 0,
          overflow: 'visible',
          '&:has(.Mui-focusVisible) .MuiSwitch-track': { outline: `2px solid ${ACCENT}`, outlineOffset: 0, boxShadow: '0 0 0 6px rgba(0, 113, 227, 0.28)' },
        },
        switchBase: {
          padding: 2,
          '&.Mui-checked': {
            transform: 'translateX(20px)',
            color: '#ffffff',
            '& + .MuiSwitch-track': { backgroundColor: SUCCESS, opacity: 1 },
          },
          '&.Mui-disabled + .MuiSwitch-track': { opacity: 0.5 },
        },
        input: { top: -6, height: 44 },
        thumb: { width: 27, height: 27, color: '#ffffff', boxShadow: '0 3px 8px rgba(0, 0, 0, 0.15), 0 1px 1px rgba(0, 0, 0, 0.16), 0 3px 1px rgba(0, 0, 0, 0.1)' },
        track: { borderRadius: 31 / 2, backgroundColor: '#d1d1d6', opacity: 1, transition: transition('background-color') },
      },
    },
  },
});

export default theme;
