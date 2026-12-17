import { useCallback, useEffect, useRef, useState } from 'react';
import { Box } from '@mui/material';
import { FILL, INK, INK_SECONDARY, RADIUS, transition } from '../theme/tokens';

const STEP_BY_KEY = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

export default function SegmentedControl({ options, value, onChange, label }) {
  const trackRef = useRef(null);
  const itemRefs = useRef([]);
  const selectedIndex = options.findIndex((option) => option.value === value);
  const tabbableIndex = Math.max(selectedIndex, 0);
  const [overflow, setOverflow] = useState({ start: false, end: false });

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const start = track.scrollLeft > 4;
    const end = track.scrollLeft + track.clientWidth < track.scrollWidth - 4;
    setOverflow((current) => (current.start === start && current.end === end ? current : { start, end }));
  }, []);

  useEffect(() => {
    measure();
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, [measure, options.length]);

  useEffect(() => {
    const track = trackRef.current;
    const item = itemRefs.current[selectedIndex];
    if (!track || !item || !track.scrollTo) return;
    track.scrollTo({ left: item.offsetLeft - (track.clientWidth - item.offsetWidth) / 2, behavior: 'smooth' });
  }, [selectedIndex]);

  const handleKeyDown = (event, index) => {
    const last = options.length - 1;
    let next = null;
    if (STEP_BY_KEY[event.key]) next = (index + STEP_BY_KEY[event.key] + options.length) % options.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = last;
    if (next === null) return;
    event.preventDefault();
    onChange(options[next].value);
    itemRefs.current[next]?.focus();
  };

  return (
    <Box
      ref={trackRef}
      role="radiogroup"
      aria-label={label}
      onScroll={measure}
      sx={{
        display: 'flex',
        gap: '2px',
        p: '4px',
        minWidth: 0,
        maxWidth: '100%',
        overflowX: 'auto',
        overscrollBehaviorX: 'contain',
        scrollbarWidth: 'none',
        '&::-webkit-scrollbar': { display: 'none' },
        bgcolor: FILL,
        borderRadius: `${RADIUS.pill}px`,
        ...((overflow.start || overflow.end) && {
          maskImage: `linear-gradient(to right, ${overflow.start ? 'transparent, #000 28px' : '#000, #000 28px'}, ${overflow.end ? '#000 calc(100% - 28px), transparent' : '#000 100%, #000'})`,
          WebkitMaskImage: `linear-gradient(to right, ${overflow.start ? 'transparent, #000 28px' : '#000, #000 28px'}, ${overflow.end ? '#000 calc(100% - 28px), transparent' : '#000 100%, #000'})`,
        }),
      }}
    >
      {options.map((option, index) => {
        const selected = index === selectedIndex;
        return (
          <Box
            key={option.value}
            component="button"
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={index === tabbableIndex ? 0 : -1}
            ref={(node) => {
              itemRefs.current[index] = node;
            }}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            sx={(theme) => ({
              flexShrink: 0,
              height: 36,
              minWidth: { xs: 44, md: 0 },
              px: '12px',
              border: 0,
              borderRadius: `${RADIUS.pill}px`,
              cursor: 'pointer',
              font: 'inherit',
              fontSize: '0.9375rem',
              fontWeight: selected ? 600 : 500,
              letterSpacing: '-0.01em',
              whiteSpace: 'nowrap',
              color: selected ? '#fff' : INK_SECONDARY,
              bgcolor: selected ? INK : 'transparent',
              transition: transition('background-color', 'color'),
              '&:hover': { color: selected ? '#fff' : INK },
              '&:focus-visible': { outlineOffset: '-2px', boxShadow: 'inset 0 0 0 4px rgba(0, 113, 227, 0.28)' },
              [theme.breakpoints.down('md')]: { height: 44 },
            })}
          >
            {option.label}
          </Box>
        );
      })}
    </Box>
  );
}
