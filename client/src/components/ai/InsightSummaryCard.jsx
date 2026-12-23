import { Box, Card, CardContent, Typography, Button, useTheme } from '@mui/material';
import { ArrowForwardRounded } from '@mui/icons-material';
import { getWarmTokens } from '../../theme/tokens';
import { getAiSemantic } from './aiTheme';
import StatusBadge from './StatusBadge';
import HelpExplainDialog from './HelpExplainDialog';

export default function InsightSummaryCard({
  icon,
  title,
  value,
  explanation,
  helpText,
  tone = 'primary',
  badgeVariant,
  badgeLabel,
  actionLabel,
  onAction,
}) {
  const theme = useTheme();
  const t = getWarmTokens(theme.palette.mode);
  const semantic = getAiSemantic(theme.palette.mode);

  const tonePalette =
    tone === 'primary'
      ? { bg: t.primarySoft, text: t.primary, border: t.successBorder }
      : semantic[tone] || semantic.demand;

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        bgcolor: t.paper,
        border: `1px solid ${t.border}`,
        borderRadius: 4,
        boxShadow: t.shadowCard,
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: t.shadowHover,
          borderColor: tonePalette.border || t.borderStrong,
        },
      }}
    >
      <CardContent sx={{ p: { xs: 2.25, sm: 2.75 }, pb: 1.5, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1.5, mb: 1.75 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 3,
              bgcolor: tonePalette.bg,
              color: tonePalette.text,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {icon}
          </Box>
          {badgeVariant && <StatusBadge variant={badgeVariant} label={badgeLabel} size="small" />}
        </Box>

        <Typography
          variant="subtitle2"
          sx={{ color: t.textSecondary, fontWeight: 600, fontSize: '0.875rem', mb: 0.75 }}
        >
          {title}
        </Typography>

        <Typography
          variant="h4"
          className="tabular-nums"
          sx={{
            color: t.textPrimary,
            fontWeight: 800,
            fontSize: { xs: '1.45rem', sm: '1.7rem' },
            lineHeight: 1.2,
            mb: 1,
            wordBreak: 'break-word',
          }}
        >
          {value}
        </Typography>

        <Typography
          variant="body2"
          sx={{ color: t.textSecondary, fontSize: '0.875rem', lineHeight: 1.55, mt: 'auto' }}
        >
          {explanation}
        </Typography>
      </CardContent>

      {(helpText || actionLabel) && (
        <Box
          sx={{
            px: { xs: 1.75, sm: 2.25 },
            py: 1.25,
            borderTop: `1px solid ${t.border}`,
            bgcolor: t.subtle,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1,
          }}
        >
          <Box>
            {helpText && <HelpExplainDialog topic={title} explanation={helpText} compact />}
          </Box>
          {actionLabel && onAction && (
            <Button
              size="small"
              variant="text"
              endIcon={<ArrowForwardRounded sx={{ fontSize: 16 }} />}
              onClick={onAction}
              sx={{
                color: t.textPrimary,
                fontWeight: 700,
                fontSize: '0.78rem',
                px: 1,
                '&:hover': {
                  color: t.primary,
                  bgcolor: t.primarySoft,
                },
              }}
            >
              {actionLabel}
            </Button>
          )}
        </Box>
      )}
    </Card>
  );
}
