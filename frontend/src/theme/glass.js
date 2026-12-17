const NO_BACKDROP_FILTER = '@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))';
const REDUCED_TRANSPARENCY = '@media (prefers-reduced-transparency: reduce)';

const RECIPES = {
  sheet: {
    fill: 'rgba(255, 255, 255, 0.72)',
    solid: '#ffffff',
    filter: 'saturate(180%) blur(24px)',
    border: '1px solid rgba(255, 255, 255, 0.65)',
    shadow: '0 0 0 1px rgba(0, 0, 0, 0.05), 0 8px 32px rgba(0, 0, 0, 0.08)',
  },
  bar: {
    fill: 'rgba(255, 255, 255, 0.72)',
    solid: '#ffffff',
    filter: 'saturate(180%) blur(20px)',
    shadow: '0 1px 0 rgba(0, 0, 0, 0.06)',
  },
  sidebar: {
    fill: 'rgba(255, 255, 255, 0.6)',
    solid: '#fafafc',
    filter: 'saturate(180%) blur(24px)',
    shadow: 'inset -1px 0 0 rgba(0, 0, 0, 0.06)',
  },
  surface: {
    fill: 'rgba(255, 255, 255, 0.94)',
    solid: '#ffffff',
  },
};

export function glass(variant = 'sheet') {
  const { fill, solid, filter, border, shadow } = RECIPES[variant];
  return {
    backgroundColor: fill,
    ...(filter && { backdropFilter: filter, WebkitBackdropFilter: filter }),
    ...(border && { border }),
    ...(shadow && { boxShadow: shadow }),
    ...(filter && { [NO_BACKDROP_FILTER]: { backgroundColor: solid } }),
    [REDUCED_TRANSPARENCY]: {
      backgroundColor: solid,
      ...(filter && { backdropFilter: 'none', WebkitBackdropFilter: 'none' }),
    },
  };
}

export const scrim = {
  backgroundColor: 'rgba(0, 0, 0, 0.28)',
  backdropFilter: 'blur(6px)',
  WebkitBackdropFilter: 'blur(6px)',
  [REDUCED_TRANSPARENCY]: { backgroundColor: 'rgba(0, 0, 0, 0.4)', backdropFilter: 'none', WebkitBackdropFilter: 'none' },
};
