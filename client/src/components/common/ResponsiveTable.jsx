import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Stack,
  useMediaQuery,
  useTheme,
  CircularProgress,
  Typography,
} from '@mui/material';
import { getWarmTokens } from '../../theme/tokens';

export default function ResponsiveTable({
  columns = [],
  rows = [],
  getRowKey,
  renderMobileCard,
  loading = false,
  loadingText = 'Loading records...',
  emptyState,
  onRowClick,
  footer,
}) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const t = getWarmTokens(theme.palette.mode);

  if (loading) {
    return (
      <Paper sx={{ p: 5, textAlign: 'center', borderRadius: 4, border: `1px solid ${t.border}` }}>
        <CircularProgress size={32} sx={{ color: t.primary, mb: 1.5 }} />
        <Typography variant="body2" sx={{ color: t.textSecondary }}>
          {loadingText}
        </Typography>
      </Paper>
    );
  }

  if (!rows || rows.length === 0) {
    return emptyState || null;
  }

  if (isMobile && renderMobileCard) {
    return (
      <Box>
        <Stack spacing={1.5}>
          {rows.map((row, idx) => (
            <Paper
              key={getRowKey ? getRowKey(row, idx) : idx}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              sx={{
                p: 2,
                borderRadius: 3.5,
                border: `1px solid ${t.border}`,
                bgcolor: t.paper,
                boxShadow: t.shadowCard,
                cursor: onRowClick ? 'pointer' : 'default',
              }}
            >
              {renderMobileCard(row, idx)}
            </Paper>
          ))}
        </Stack>
        {footer && <Box sx={{ mt: 2 }}>{footer}</Box>}
      </Box>
    );
  }

  return (
    <Paper sx={{ borderRadius: 4, border: `1px solid ${t.border}`, overflow: 'hidden', boxShadow: t.shadowCard }}>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              {columns.map((col) => (
                <TableCell key={col.id} align={col.align || 'left'} sx={col.headSx}>
                  {col.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row, idx) => (
              <TableRow
                key={getRowKey ? getRowKey(row, idx) : idx}
                hover
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                sx={{ cursor: onRowClick ? 'pointer' : 'default' }}
              >
                {columns.map((col) => (
                  <TableCell key={col.id} align={col.align || 'left'} sx={col.cellSx}>
                    {col.render ? col.render(row, idx) : row[col.id]}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      {footer}
    </Paper>
  );
}
