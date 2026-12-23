import { Box, Typography, useTheme } from '@mui/material';
import {
  CheckCircleRounded,
  WarningAmberRounded,
  ErrorOutlineRounded,
  ScheduleRounded,
  LocalShippingRounded,
  InfoOutlined,
  CancelOutlined,
} from '@mui/icons-material';
import { getWarmTokens } from '../../theme/tokens';

export default function StatusPill({
  status = 'healthy',
  label,
  icon: CustomIcon,
  size = 'medium',
  sx = {},
}) {
  const theme = useTheme();
  const t = getWarmTokens(theme.palette.mode);

  const map = {
    healthy: { bg: t.successBg, text: t.successText, border: t.successBorder, Icon: CheckCircleRounded, defaultLabel: 'Healthy' },
    active: { bg: t.successBg, text: t.successText, border: t.successBorder, Icon: CheckCircleRounded, defaultLabel: 'Active' },
    completed: { bg: t.successBg, text: t.successText, border: t.successBorder, Icon: CheckCircleRounded, defaultLabel: 'Completed' },
    received: { bg: t.successBg, text: t.successText, border: t.successBorder, Icon: CheckCircleRounded, defaultLabel: 'Received' },
    low: { bg: t.warningBg, text: t.warningText, border: t.warningBorder, Icon: WarningAmberRounded, defaultLabel: 'Running low' },
    warning: { bg: t.warningBg, text: t.warningText, border: t.warningBorder, Icon: WarningAmberRounded, defaultLabel: 'Warning' },
    pending: { bg: t.warningBg, text: t.warningText, border: t.warningBorder, Icon: ScheduleRounded, defaultLabel: 'Pending' },
    critical: { bg: t.criticalBg, text: t.criticalText, border: t.criticalBorder, Icon: ErrorOutlineRounded, defaultLabel: 'Critical' },
    out: { bg: t.criticalBg, text: t.criticalText, border: t.criticalBorder, Icon: ErrorOutlineRounded, defaultLabel: 'Out of stock' },
    cancelled: { bg: t.criticalBg, text: t.criticalText, border: t.criticalBorder, Icon: CancelOutlined, defaultLabel: 'Cancelled' },
    expired: { bg: t.criticalBg, text: t.criticalText, border: t.criticalBorder, Icon: ErrorOutlineRounded, defaultLabel: 'Expired' },
    ordered: { bg: t.infoBg, text: t.infoText, border: t.infoBorder, Icon: LocalShippingRounded, defaultLabel: 'Ordered' },
    info: { bg: t.infoBg, text: t.infoText, border: t.infoBorder, Icon: InfoOutlined, defaultLabel: 'Info' },
    inactive: { bg: t.subtle, text: t.textSecondary, border: t.borderStrong, Icon: ScheduleRounded, defaultLabel: 'Inactive' },
  };

  const cfg = map[status] || map.info;
  const IconComp = CustomIcon || cfg.Icon;
  const isSmall = size === 'small';

  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: isSmall ? 0.5 : 0.7,
        px: isSmall ? 1 : 1.35,
        py: isSmall ? 0.3 : 0.5,
        borderRadius: 999,
        bgcolor: cfg.bg,
        color: cfg.text,
        border: `1px solid ${cfg.border}`,
        whiteSpace: 'nowrap',
        lineHeight: 1.2,
        ...sx,
      }}
    >
      <IconComp sx={{ fontSize: isSmall ? 14 : 16, color: cfg.text, flexShrink: 0 }} />
      <Typography
        component="span"
        sx={{
          fontSize: isSmall ? '0.73rem' : '0.8rem',
          fontWeight: 700,
          color: cfg.text,
          lineHeight: 1.2,
        }}
      >
        {label || cfg.defaultLabel}
      </Typography>
    </Box>
  );
}
