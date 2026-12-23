import { Box, Typography, useTheme } from '@mui/material';
import { getWarmTokens } from '../../theme/tokens';

export default function PageHeader({ eyebrow, title, subtitle, actions, sx = {} }) {
  const theme = useTheme();
  const t = getWarmTokens(theme.palette.mode);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { xs: 'flex-start', sm: 'flex-end' },
        justifyContent: 'space-between',
        gap: 2,
        mb: 3,
        ...sx,
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        {eyebrow && (
          <Typography
            variant="overline"
            sx={{
              display: 'inline-block',
              color: t.secondary,
              fontWeight: 800,
              letterSpacing: '0.09em',
              mb: 0.4,
            }}
          >
            {eyebrow}
          </Typography>
        )}
        <Typography
          variant="h4"
          sx={{
            color: t.textPrimary,
            fontSize: { xs: '1.45rem', sm: '1.75rem' },
            lineHeight: 1.2,
          }}
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography
            variant="body2"
            sx={{
              color: t.textSecondary,
              mt: 0.5,
              maxWidth: 680,
            }}
          >
            {subtitle}
          </Typography>
        )}
      </Box>

      {actions && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 1.25,
            width: { xs: '100%', sm: 'auto' },
            justifyContent: { xs: 'flex-start', sm: 'flex-end' },
          }}
        >
          {actions}
        </Box>
      )}
    </Box>
  );
}
