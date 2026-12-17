import { Box, IconButton, MenuItem, Select, Typography } from '@mui/material';
import PrevIcon from '@mui/icons-material/ChevronLeftRounded';
import NextIcon from '@mui/icons-material/ChevronRightRounded';
import { PER_PAGE_OPTIONS } from '../utils/constants';
import { INK } from '../theme/tokens';

const circleButton = { width: 36, height: 36, bgcolor: 'rgba(0, 0, 0, 0.05)', color: INK, '&.Mui-disabled': { opacity: 0.35 } };

export default function PaginationBar({ meta, onPageChange, onPerPageChange }) {
  const first = (meta.current_page - 1) * meta.per_page + 1;
  const last = Math.min(meta.current_page * meta.per_page, meta.total);

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', px: { xs: 0.5, sm: 3 }, py: 1.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography id="rows-per-page-label" component="span" variant="body2" sx={{ color: 'text.secondary' }}>
          Rows per page
        </Typography>
        <Select
          labelId="rows-per-page-label"
          size="small"
          value={meta.per_page}
          onChange={(event) => onPerPageChange(Number(event.target.value))}
          variant="standard"
          disableUnderline
          sx={{ fontSize: '0.8125rem', fontWeight: 500, '& .MuiSelect-select': { py: 1, pl: 1, pr: '28px !important', borderRadius: '8px', minHeight: { xs: '44px !important', md: 'auto' }, boxSizing: 'border-box', display: 'flex', alignItems: 'center' }, '& .MuiSelect-icon': { right: 4 } }}
        >
          {PER_PAGE_OPTIONS.map((option) => (
            <MenuItem key={option} value={option}>
              {option}
            </MenuItem>
          ))}
        </Select>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Typography variant="body2" sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
          {`${first}–${last} of ${meta.total}`}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton aria-label="Go to previous page" disabled={meta.current_page <= 1} onClick={() => onPageChange(meta.current_page - 1)} sx={circleButton}>
            <PrevIcon />
          </IconButton>
          <IconButton aria-label="Go to next page" disabled={meta.current_page >= meta.total_pages} onClick={() => onPageChange(meta.current_page + 1)} sx={circleButton}>
            <NextIcon />
          </IconButton>
        </Box>
      </Box>
    </Box>
  );
}
