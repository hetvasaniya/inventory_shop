import { Paper, Box, TextField, InputAdornment, useTheme } from '@mui/material';
import { SearchRounded } from '@mui/icons-material';
import { getWarmTokens } from '../../theme/tokens';

export default function SearchFilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  children,
  sx = {},
}) {
  const theme = useTheme();
  const t = getWarmTokens(theme.palette.mode);

  return (
    <Paper
      sx={{
        p: { xs: 1.75, sm: 2 },
        mb: 2.5,
        borderRadius: 3.5,
        border: `1px solid ${t.border}`,
        bgcolor: t.paper,
        boxShadow: t.shadowCard,
        ...sx,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          alignItems: { xs: 'stretch', md: 'center' },
          gap: 1.5,
          flexWrap: 'wrap',
        }}
      >
        {onSearchChange && (
          <TextField
            size="small"
            placeholder={searchPlaceholder}
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            sx={{ flex: 1, minWidth: { xs: '100%', md: 240 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRounded sx={{ color: t.textMuted, fontSize: 20 }} />
                </InputAdornment>
              ),
            }}
          />
        )}
        {children && (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 1.25,
            }}
          >
            {children}
          </Box>
        )}
      </Box>
    </Paper>
  );
}
