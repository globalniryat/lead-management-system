import { Box, Skeleton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography, useMediaQuery } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { DURATION, EASE, INK_SECONDARY, TABLET_MIN_WIDTH, transition } from '../theme/tokens';
import EmptyState from './EmptyState';
import ErrorState from './ErrorState';
import { InsetListItem } from './InsetList';
import PaginationBar from './PaginationBar';
import Surface from './Surface';

const SKELETON_ROWS = 5;
const INTERACTIVE = 'a, button, input, [role="switch"], [role="menuitem"]';

const cellValue = (column, row) => (column.render ? column.render(row, { compact: false }) : row[column.key]);
const compactValue = (column, row) => (column.mobileRender ?? column.render)?.(row, { compact: true }) ?? row[column.key];

const revealOnHover = {
  '& .row-actions': { opacity: 0, transition: transition('opacity') },
  '&:hover .row-actions, &:focus-within .row-actions': { opacity: 1 },
  '@media (hover: none)': { '& .row-actions': { opacity: 1 } },
};

function TableView({ columns, rows, loading, getRowKey, getRowHref, label }) {
  const navigate = useNavigate();
  const handleRowClick = (event, row) => {
    if (!getRowHref || event.target.closest(INTERACTIVE) || window.getSelection()?.toString()) return;
    navigate(getRowHref(row));
  };

  return (
    <TableContainer>
      <Table aria-label={label}>
        <TableHead>
          <TableRow>
            {columns.map((column) => (
              <TableCell key={column.key} align={column.actions ? 'right' : 'left'}>
                {column.actions ? <span className="visually-hidden">{column.header}</span> : column.header}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {loading
            ? Array.from({ length: SKELETON_ROWS }, (_, index) => (
                <TableRow key={index}>
                  {columns.map((column) => (
                    <TableCell key={column.key}>
                      <Skeleton variant="text" width={column.actions ? 56 : '70%'} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            : rows.map((row) => (
                <TableRow
                  key={getRowKey(row)}
                  hover
                  onClick={(event) => handleRowClick(event, row)}
                  sx={{ ...(getRowHref && { cursor: 'pointer' }), ...revealOnHover, animation: `lmsFade ${DURATION} ${EASE} both` }}
                >
                  {columns.map((column) => (
                    <TableCell key={column.key} align={column.actions ? 'right' : 'left'} sx={column.actions ? { whiteSpace: 'nowrap' } : undefined}>
                      {column.actions && column.revealOnHover ? <Box className="row-actions">{cellValue(column, row)}</Box> : cellValue(column, row)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

function ListView({ columns, rows, loading, getRowKey, getRowHref, label }) {
  const primary = columns.find((column) => column.primary);
  const actions = columns.find((column) => column.actions);
  const meta = columns.filter((column) => column !== primary && column !== actions && column.mobile !== false);

  if (loading) {
    return (
      <Box aria-hidden="true">
        {Array.from({ length: 4 }, (_, index) => (
          <Box key={index} sx={{ px: 2, py: 1.5, minHeight: 64 }}>
            <Skeleton variant="text" width="45%" />
            <Skeleton variant="text" width="65%" />
          </Box>
        ))}
      </Box>
    );
  }

  return (
    <Box component="ul" aria-label={label} sx={{ listStyle: 'none', m: 0, p: 0 }}>
      {rows.map((row) => {
        const href = getRowHref?.(row);
        const body = (
          <>
            <Typography component="div" sx={{ fontWeight: 500, wordBreak: 'break-word' }}>
              {primary && compactValue(primary, row)}
            </Typography>
            {meta.length > 0 && (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 1.5, rowGap: 0.25, color: INK_SECONDARY, fontSize: '0.8125rem', lineHeight: '18px' }}>
                {meta.map((column) => (
                  <Box key={column.key} component="span" sx={{ color: column.key === 'status' ? 'text.primary' : undefined }}>
                    {compactValue(column, row)}
                  </Box>
                ))}
              </Box>
            )}
          </>
        );
        return (
          <InsetListItem key={getRowKey(row)} to={href} trailing={actions ? compactValue(actions, row) : null}>
            {body}
          </InsetListItem>
        );
      })}
    </Box>
  );
}

export default function DataTable({
  columns,
  rows = [],
  loading = false,
  error,
  onRetry,
  empty,
  meta,
  onPageChange,
  onPerPageChange,
  getRowKey = (row) => row.id,
  getRowHref,
  label,
}) {
  const compact = useMediaQuery((theme) => theme.breakpoints.down(TABLET_MIN_WIDTH));
  const View = compact ? ListView : TableView;

  let body;
  if (error) body = <ErrorState message={error} onRetry={onRetry} />;
  else if (!loading && rows.length === 0) body = empty ?? <EmptyState title="Nothing here yet" />;
  else body = <View columns={columns} rows={rows} loading={loading} getRowKey={getRowKey} getRowHref={getRowHref} label={label} />;

  const showPagination = meta && !error && meta.total > 0;

  return (
    <Surface aria-busy={loading} sx={{ overflow: 'hidden' }}>
      {loading && <Box role="status" aria-label="Loading" className="visually-hidden" />}
      {body}
      {showPagination && (
        <Box sx={{ borderTop: '1px solid', borderColor: 'divider' }}>
          <PaginationBar meta={meta} onPageChange={onPageChange} onPerPageChange={onPerPageChange} />
        </Box>
      )}
    </Surface>
  );
}
