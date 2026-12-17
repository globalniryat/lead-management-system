import { useState } from 'react';
import { Box, Button, IconButton, InputAdornment, Skeleton, TextField } from '@mui/material';
import ClearIcon from '@mui/icons-material/CancelRounded';
import SearchIcon from '@mui/icons-material/SearchRounded';
import useDebouncedCallback from '../hooks/useDebouncedCallback';
import { FILL, INK_SECONDARY, RADIUS, TOP_BAR_HEIGHT } from '../theme/tokens';
import SegmentedControl from './SegmentedControl';
import Surface from './Surface';

const ALL = '';

export default function FilterBar({ values, statuses, statusesLoading = false, onChange, onReset }) {
  const [term, setTerm] = useState(values.search);
  const applySearch = useDebouncedCallback((value) => onChange({ search: value.trim() }));

  const handleSearch = (event) => {
    setTerm(event.target.value);
    applySearch(event.target.value);
  };

  const clearSearch = () => {
    applySearch.cancel();
    setTerm('');
    onChange({ search: '' });
  };

  const handleReset = () => {
    applySearch.cancel();
    setTerm('');
    onReset();
  };

  const hasFilters = Boolean(term || values.status_id);
  const options = [{ value: ALL, label: 'All' }, ...statuses.map((status) => ({ value: String(status.id), label: status.name }))];

  return (
    <Surface
      variant="bar"
      radius={RADIUS.surface}
      role="search"
      sx={{
        position: 'sticky',
        top: TOP_BAR_HEIGHT + 8,
        zIndex: 5,
        mb: 2,
        p: 1,
        display: 'grid',
        alignItems: 'center',
        gap: 1,
        gridTemplateColumns: { xs: 'minmax(0, 1fr) 56px', lg: '224px minmax(0, 1fr) 56px' },
        gridTemplateAreas: { xs: '"search clear" "status status"', lg: '"search status clear"' },
        boxShadow: '0 0 0 1px rgba(0, 0, 0, 0.05), 0 4px 20px rgba(0, 0, 0, 0.05)',
      }}
    >
      <TextField
        value={term}
        onChange={handleSearch}
        placeholder="Search name or phone"
        type="search"
        slotProps={{
          htmlInput: { 'aria-label': 'Search leads' },
          input: {
            startAdornment: (
              <InputAdornment position="start" sx={{ color: INK_SECONDARY }}>
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
            endAdornment: term ? (
              <InputAdornment position="end">
                <IconButton onClick={clearSearch} aria-label="Clear search" size="small">
                  <ClearIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            ) : null,
          },
        }}
        sx={{
          gridArea: 'search',
          '& .MuiOutlinedInput-root': { minHeight: 44, bgcolor: FILL },
          '& .MuiOutlinedInput-input': { py: '10px', pl: 0.5, '&::placeholder': { color: INK_SECONDARY } },
          '& .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline': { borderColor: 'transparent' },
          '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'transparent' },
          '& .MuiOutlinedInput-root.Mui-focused': { bgcolor: 'background.paper' },
          '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'primary.main' },
        }}
      />
      <Box sx={{ gridArea: 'status', minWidth: 0 }}>
        {statusesLoading ? (
          <Skeleton variant="rounded" aria-hidden="true" sx={{ height: { xs: 52, md: 44 }, borderRadius: `${RADIUS.pill}px` }} />
        ) : (
          <SegmentedControl label="Filter by status" options={options} value={values.status_id} onChange={(next) => onChange({ status_id: next })} />
        )}
      </Box>
      <Box sx={{ gridArea: 'clear', display: 'flex', justifyContent: 'center' }}>
        {hasFilters && (
          <Button onClick={handleReset} size="small" sx={{ minWidth: 0, px: 1 }}>
            Clear
          </Button>
        )}
      </Box>
    </Surface>
  );
}
