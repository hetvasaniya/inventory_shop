import { useState } from 'react';
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Box,
  IconButton,
  useTheme,
} from '@mui/material';
import { HelpOutlineRounded, CloseRounded, LightbulbOutlined } from '@mui/icons-material';
import { getWarmTokens } from '../../theme/tokens';

export default function HelpExplainDialog({
  explanation,
  topic,
  buttonLabel = 'What does this mean?',
  compact = false,
}) {
  const theme = useTheme();
  const t = getWarmTokens(theme.palette.mode);
  const [open, setOpen] = useState(false);

  if (!explanation) return null;

  return (
    <>
      <Button
        size="small"
        variant="text"
        startIcon={<HelpOutlineRounded sx={{ fontSize: 16 }} />}
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        sx={{
          color: t.primary,
          fontSize: compact ? '0.75rem' : '0.8rem',
          fontWeight: 600,
          px: 1,
          py: 0.4,
          minWidth: 0,
          borderRadius: 2,
          '&:hover': {
            bgcolor: t.primarySoft,
          },
        }}
      >
        {buttonLabel}
      </Button>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            pb: 1,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: 2.5,
                bgcolor: t.primarySoft,
                color: t.primary,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <LightbulbOutlined sx={{ fontSize: 18 }} />
            </Box>
            <span>What does this mean?</span>
          </Box>
          <IconButton
            size="small"
            onClick={() => setOpen(false)}
            aria-label="Close explanation"
            sx={{ color: t.textSecondary }}
          >
            <CloseRounded fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ pt: 1 }}>
          {topic && (
            <Typography
              variant="overline"
              sx={{
                display: 'block',
                fontWeight: 800,
                color: t.secondary,
                mb: 0.5,
              }}
            >
              {topic}
            </Typography>
          )}
          <Typography variant="body2" sx={{ color: t.textPrimary, fontSize: '0.9375rem', lineHeight: 1.65 }}>
            {explanation}
          </Typography>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button variant="contained" onClick={() => setOpen(false)}>
            Got it
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
