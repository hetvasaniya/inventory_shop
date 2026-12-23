import { Box, Typography, useTheme } from '@mui/material';
import {
  CheckCircleRounded,
  WarningAmberRounded,
  ErrorOutlineRounded,
  TrendingUpRounded,
  WorkspacesRounded,
  HourglassTopRounded,
  InfoOutlined,
} from '@mui/icons-material';
import { getAiSemantic } from './aiTheme';

const STATUS_META = {
  good: { label: 'Good', icon: CheckCircleRounded },
  enough_stock: { label: 'Enough stock', icon: CheckCircleRounded },
  order_soon: { label: 'Order soon', icon: WarningAmberRounded },
  fair: { label: 'Fair', icon: InfoOutlined },
  order_now: { label: 'Order now', icon: ErrorOutlineRounded },
  demand: { label: 'Forecast', icon: TrendingUpRounded },
  groups: { label: 'Group', icon: WorkspacesRounded },
  learning: { label: 'Still learning', icon: HourglassTopRounded },
};

export default function StatusBadge({
  variant = 'good',
  label,
  icon: CustomIcon,
  size = 'medium',
  sx = {},
}) {
  const theme = useTheme();
  const semantic = getAiSemantic(theme.palette.mode);
  const meta = STATUS_META[variant] || STATUS_META.good;
  const palette = semantic[variant] || semantic.good;
  const IconComp = CustomIcon || meta.icon;
  const isSmall = size === 'small';

  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: isSmall ? 0.5 : 0.75,
        px: isSmall ? 1.1 : 1.5,
        py: isSmall ? 0.35 : 0.55,
        borderRadius: 999,
        bgcolor: palette.bg,
        color: palette.text,
        border: `1px solid ${palette.border}`,
        lineHeight: 1.2,
        whiteSpace: 'nowrap',
        ...sx,
      }}
    >
      <IconComp sx={{ fontSize: isSmall ? 15 : 17, color: palette.text, flexShrink: 0 }} />
      <Typography
        component="span"
        sx={{
          fontSize: isSmall ? '0.75rem' : '0.8125rem',
          fontWeight: 700,
          color: palette.text,
          lineHeight: 1.2,
        }}
      >
        {label || meta.label}
      </Typography>
    </Box>
  );
}
