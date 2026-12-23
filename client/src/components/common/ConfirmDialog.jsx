import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Button,
  Box,
  CircularProgress,
  useTheme,
} from '@mui/material';
import { WarningAmberRounded } from '@mui/icons-material';
import { getWarmTokens } from '../../theme/tokens';

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'critical',
  loading = false,
  children,
}) {
  const theme = useTheme();
  const t = getWarmTokens(theme.palette.mode);

  const iconColors =
    tone === 'critical'
      ? { bg: t.criticalBg, color: t.criticalText }
      : { bg: t.warningBg, color: t.warningText };

  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: 2.5,
              bgcolor: iconColors.bg,
              color: iconColors.color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <WarningAmberRounded fontSize="small" />
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 700, color: t.textPrimary }}>
            {title}
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ pt: 1 }}>
        {description && (
          <Typography variant="body2" sx={{ color: t.textSecondary, lineHeight: 1.6 }}>
            {description}
          </Typography>
        )}
        {children}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button variant="outlined" onClick={onClose} disabled={loading}>
          {cancelLabel}
        </Button>
        <Button
          variant="contained"
          color={tone === 'critical' ? 'error' : 'primary'}
          onClick={onConfirm}
          disabled={loading}
          startIcon={loading ? <CircularProgress size={16} color="inherit" /> : null}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
