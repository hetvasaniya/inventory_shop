import { Box, Typography, Button, Paper, useTheme } from '@mui/material';
import { StorefrontRounded, ArrowForwardRounded } from '@mui/icons-material';
import { getWarmTokens } from '../../theme/tokens';

export default function EmptyState({
  icon,
  title = 'Nothing here yet',
  description = 'Items will appear here once data is recorded.',
  actionLabel,
  onAction,
  sx = {},
}) {
  const theme = useTheme();
  const t = getWarmTokens(theme.palette.mode);

  return (
    <Paper
      sx={{
        p: { xs: 3, sm: 4.5 },
        textAlign: 'center',
        borderRadius: 4,
        border: `1px dashed ${t.borderStrong}`,
        bgcolor: t.paper,
        ...sx,
      }}
    >
      <Box
        sx={{
          width: 60,
          height: 60,
          borderRadius: 3.5,
          bgcolor: t.primarySoft,
          color: t.primary,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mx: 'auto',
          mb: 2,
        }}
      >
        {icon || <StorefrontRounded sx={{ fontSize: 30 }} />}
      </Box>
      <Typography variant="h6" sx={{ color: t.textPrimary, fontWeight: 700, mb: 0.75 }}>
        {title}
      </Typography>
      <Typography
        variant="body2"
        sx={{ color: t.textSecondary, maxWidth: 460, mx: 'auto', mb: actionLabel && onAction ? 2.5 : 0 }}
      >
        {description}
      </Typography>
      {actionLabel && onAction && (
        <Button
          variant="contained"
          endIcon={<ArrowForwardRounded />}
          onClick={onAction}
        >
          {actionLabel}
        </Button>
      )}
    </Paper>
  );
}
