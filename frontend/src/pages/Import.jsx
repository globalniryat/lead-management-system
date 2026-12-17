import { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, CircularProgress, Typography } from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUploadOutlined';
import DescriptionIcon from '@mui/icons-material/DescriptionOutlined';
import { getErrorInfo } from '../api/errors';
import { importLeads } from '../api/leads';
import DataTable from '../components/DataTable';
import { useNotify } from '../components/NotifyProvider';
import PageHeader from '../components/PageHeader';
import Section from '../components/Section';
import Surface from '../components/Surface';
import { CANVAS, DESTRUCTIVE_TEXT, INK_SECONDARY, INK_TERTIARY, RADIUS, transition } from '../theme/tokens';
import { IMPORT_EXTENSIONS, IMPORT_HEADERS, MAX_IMPORT_BYTES, ROUTES } from '../utils/constants';
import { downloadBlob } from '../utils/download';
import { validateImportFile } from '../utils/validators';

const TEMPLATE_FILENAME = 'leads-import-template.csv';
const MAX_IMPORT_MB = MAX_IMPORT_BYTES / (1024 * 1024);

const ERROR_COLUMNS = [
  { key: 'row', header: 'Row', primary: true, render: (error) => `Row ${error.row}` },
  { key: 'field', header: 'Field' },
  { key: 'message', header: 'Problem' },
];

function Summary({ label, value, color }) {
  return (
    <Surface sx={{ p: { xs: 2, sm: 3 } }}>
      <Typography variant="body2" sx={{ color: 'text.secondary' }} noWrap>
        {label}
      </Typography>
      <Typography component="p" sx={{ fontSize: { xs: '2rem', sm: '2.5rem' }, lineHeight: 1.1, mt: 0.5, fontWeight: 600, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums', color }}>
        {value}
      </Typography>
    </Surface>
  );
}

export default function Import() {
  const notify = useNotify();
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [uploadError, setUploadError] = useState('');
  const resultRef = useRef(null);

  useEffect(() => {
    if (result) resultRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  }, [result]);

  const handleTemplate = () =>
    downloadBlob(new Blob([`${IMPORT_HEADERS.join(',')}\n`], { type: 'text/csv' }), TEMPLATE_FILENAME);

  const accept = (chosen) => {
    setResult(null);
    setUploadError('');
    if (!chosen) return;
    const problem = validateImportFile(chosen);
    setFileError(problem);
    setFile(problem ? null : chosen);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    accept(event.dataTransfer.files[0]);
  };

  const handleUpload = async () => {
    setUploading(true);
    setUploadError('');
    try {
      const { data } = await importLeads(file);
      setResult(data);
      setFile(null);
      if (inputRef.current) inputRef.current.value = '';
      if (data.failed === 0) notify.success(`${data.success} leads imported`);
    } catch (error) {
      setUploadError(getErrorInfo(error).message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Box>
      <PageHeader title="Import leads" subtitle="Add many leads at once from a CSV or Excel file." backTo={ROUTES.leads} />

      <Box sx={{ display: 'grid', gap: 4 }}>
        <Section title="1. Get the template">
          <Typography sx={{ color: 'text.secondary', mb: 2 }}>
            Columns required: <strong>{IMPORT_HEADERS.join(', ')}</strong>. Keep the header row, in a .csv or .xlsx file. The status must match an existing active status.
          </Typography>
          <Button onClick={handleTemplate} variant="contained" color="neutral">
            Download CSV template
          </Button>
        </Section>

        <Section title="2. Upload your file">
          <input ref={inputRef} type="file" accept={IMPORT_EXTENSIONS.join(',')} hidden onChange={(event) => accept(event.target.files[0])} aria-label="Leads file" />
          <Box
            role="button"
            tabIndex={0}
            aria-label="Choose a CSV or Excel file"
            onClick={() => inputRef.current.click()}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                inputRef.current.click();
              }
            }}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            sx={{
              display: 'grid',
              justifyItems: 'center',
              gap: 0.5,
              px: 3,
              py: { xs: 5, sm: 7 },
              textAlign: 'center',
              cursor: 'pointer',
              borderRadius: `${RADIUS.surface}px`,
              border: '1.5px dashed',
              borderColor: dragging ? 'primary.main' : 'rgba(0, 0, 0, 0.18)',
              bgcolor: dragging ? 'rgba(0, 113, 227, 0.06)' : 'transparent',
              transition: transition('background-color', 'border-color'),
              '&:hover': { bgcolor: CANVAS, borderColor: 'rgba(0, 0, 0, 0.3)' },
            }}
          >
            {file ? <DescriptionIcon sx={{ fontSize: 40, color: 'primary.main' }} /> : <CloudUploadIcon sx={{ fontSize: 40, color: INK_TERTIARY }} />}
            <Typography variant="h6" component="p" sx={{ mt: 1 }}>
              {file ? file.name : 'Drop a CSV or Excel file here'}
            </Typography>
            <Typography sx={{ color: INK_SECONDARY }}>{file ? 'Ready to import' : `or click to browse. Max ${MAX_IMPORT_MB} MB.`}</Typography>
          </Box>
          {fileError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {fileError}
            </Alert>
          )}
          {uploadError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {uploadError}
            </Alert>
          )}
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2.5 }}>
            <Button
              onClick={handleUpload}
              disabled={!file || uploading}
              variant="contained"
              size="large"
              startIcon={uploading ? <CircularProgress size={16} color="inherit" /> : null}
              sx={{ width: { xs: '100%', sm: 'auto' } }}
            >
              Upload and import
            </Button>
          </Box>
        </Section>

        {result && (
          <Box ref={resultRef} sx={{ display: 'grid', gap: 2.5, scrollMarginTop: '72px' }}>
            <Alert severity={result.failed === 0 ? 'success' : 'warning'}>
              {result.failed === 0 ? 'Every row was imported.' : 'Valid rows were saved. Fix the rows below in your file and upload them again.'}
            </Alert>
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
              <Summary label="Total" value={result.total} />
              <Summary label="Imported" value={result.success} />
              <Summary label="Failed" value={result.failed} color={result.failed ? DESTRUCTIVE_TEXT : undefined} />
            </Box>
            {result.errors.length > 0 && (
              <Box>
                <Typography variant="h4" component="h2" sx={{ mb: 1.25, px: 0.5 }}>
                  Row errors
                </Typography>
                {result.errors_truncated && (
                  <Typography sx={{ color: 'text.secondary', mb: 1.25, px: 0.5 }}>
                    Showing the first {result.errors.length} errors. {result.failed} rows failed in total; fix these and upload again to see the rest.
                  </Typography>
                )}
                <DataTable label="Import errors" columns={ERROR_COLUMNS} rows={result.errors} getRowKey={(row) => `${row.row}-${row.field}-${row.message}`} />
              </Box>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
}
