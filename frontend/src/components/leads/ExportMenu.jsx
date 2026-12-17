import { useState } from 'react';
import { Button, CircularProgress, Menu, MenuItem } from '@mui/material';
import ArrowDownIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import { getErrorInfo } from '../../api/errors';
import { exportLeads } from '../../api/leads';
import { EXPORT_FORMATS } from '../../utils/constants';
import { downloadBlob } from '../../utils/download';
import { useNotify } from '../NotifyProvider';

export default function ExportMenu({ filters }) {
  const notify = useNotify();
  const [anchor, setAnchor] = useState(null);
  const [exporting, setExporting] = useState(false);

  const handleExport = async (format) => {
    setAnchor(null);
    setExporting(true);
    try {
      const { blob, filename } = await exportLeads(filters, format);
      downloadBlob(blob, filename);
    } catch (error) {
      notify.error(getErrorInfo(error).message);
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <Button
        onClick={(event) => setAnchor(event.currentTarget)}
        variant="contained"
        color="neutral"
        disabled={exporting}
        aria-haspopup="menu"
        aria-expanded={Boolean(anchor)}
        startIcon={exporting ? <CircularProgress size={16} color="inherit" /> : null}
        endIcon={<ArrowDownIcon />}
      >
        Export
      </Button>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
        {EXPORT_FORMATS.map(({ value, label }) => (
          <MenuItem key={value} onClick={() => handleExport(value)}>
            {label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
