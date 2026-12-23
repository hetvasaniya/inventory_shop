import { Box, Card, CardContent, Typography, useTheme } from '@mui/material';
import { getWarmTokens } from '../../theme/tokens';

export default function SectionCard({
  title,
  subtitle,
  action,
  children,
  noPadding = false,
  sx = {},
  contentSx = {},
}) {
  const theme = useTheme();
  const t = getWarmTokens(theme.palette.mode);

  return (
    <Card
      sx={{
        bgcolor: t.paper,
        border: `1px solid ${t.border}`,
        borderRadius: 4,
        boxShadow: t.shadowCard,
        overflow: 'hidden',
        ...sx,
      }}
    >
      {(title || subtitle || action) && (
        <Box
          sx={{
            px: { xs: 2, sm: 2.75 },
            pt: { xs: 2, sm: 2.5 },
            pb: noPadding ? 2 : 0,
            borderBottom: noPadding ? `1px solid ${t.border}` : 'none',
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            gap: 1.25,
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            {title && (
              <Typography variant="h6" sx={{ color: t.textPrimary, fontWeight: 700 }}>
                {title}
              </Typography>
            )}
            {subtitle && (
              <Typography variant="body2" sx={{ color: t.textSecondary, mt: 0.25 }}>
                {subtitle}
              </Typography>
            )}
          </Box>
          {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
        </Box>
      )}

      {noPadding ? (
        children
      ) : (
        <CardContent sx={{ p: { xs: 2, sm: 2.75 }, '&:last-child': { pb: { xs: 2, sm: 2.75 } }, ...contentSx }}>
          {children}
        </CardContent>
      )}
    </Card>
  );
}
