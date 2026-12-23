import { Box, Card, CardContent, Typography, useTheme } from '@mui/material';
import { getWarmTokens } from '../../theme/tokens';

export default function MetricTile({
  label,
  value,
  subtext,
  icon,
  tone = 'default',
  onClick,
  sx = {},
}) {
  const theme = useTheme();
  const t = getWarmTokens(theme.palette.mode);

  const toneStyles = {
    default: {
      cardBg: t.paper,
      border: t.border,
      iconBg: t.subtle,
      iconColor: t.primary,
      valueColor: t.textPrimary,
      labelColor: t.textSecondary,
    },
    forest: {
      cardBg: t.primary,
      border: t.primary,
      iconBg: 'rgba(255,255,255,0.16)',
      iconColor: '#FFFFFF',
      valueColor: '#FFFFFF',
      labelColor: 'rgba(255,255,255,0.82)',
    },
    sage: {
      cardBg: t.successBg,
      border: t.successBorder,
      iconBg: t.paper,
      iconColor: t.successText,
      valueColor: t.successText,
      labelColor: t.successText,
    },
    terracotta: {
      cardBg: t.criticalBg,
      border: t.criticalBorder,
      iconBg: t.paper,
      iconColor: t.criticalText,
      valueColor: t.criticalText,
      labelColor: t.criticalText,
    },
    butter: {
      cardBg: t.warningBg,
      border: t.warningBorder,
      iconBg: t.paper,
      iconColor: t.warningText,
      valueColor: t.warningText,
      labelColor: t.warningText,
    },
  };

  const s = toneStyles[tone] || toneStyles.default;

  return (
    <Card
      onClick={onClick}
      sx={{
        height: '100%',
        bgcolor: s.cardBg,
        borderColor: s.border,
        cursor: onClick ? 'pointer' : 'default',
        '&:hover': onClick
          ? {
              transform: 'translateY(-2px)',
              boxShadow: t.shadowHover,
            }
          : {},
        ...sx,
      }}
    >
      <CardContent
        sx={{
          p: { xs: 2, sm: 2.5 },
          '&:last-child': { pb: { xs: 2, sm: 2.5 } },
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          height: '100%',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, mb: 1.25 }}>
          <Typography
            variant="body2"
            sx={{
              color: s.labelColor,
              fontWeight: 600,
              fontSize: '0.84rem',
            }}
          >
            {label}
          </Typography>
          {icon && (
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: 2.5,
                bgcolor: s.iconBg,
                color: s.iconColor,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {icon}
            </Box>
          )}
        </Box>

        <Typography
          variant="h4"
          className="tabular-nums"
          sx={{
            color: s.valueColor,
            fontWeight: 800,
            fontSize: { xs: '1.35rem', sm: '1.6rem' },
            lineHeight: 1.2,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {value}
        </Typography>

        {subtext && (
          <Typography
            variant="caption"
            sx={{
              color: tone === 'forest' ? 'rgba(255,255,255,0.78)' : t.textSecondary,
              mt: 0.75,
              display: 'block',
            }}
          >
            {subtext}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}
