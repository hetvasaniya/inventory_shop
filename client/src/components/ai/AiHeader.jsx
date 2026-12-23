import { Box, Typography, Tabs, Tab, useTheme } from '@mui/material';
import {
  HomeRounded,
  ReceiptLongRounded,
  CategoryRounded,
  TrendingUpRounded,
  Inventory2Rounded,
  WorkspacesRounded,
  ShoppingBagRounded,
  VerifiedUserRounded,
  AutoAwesomeRounded,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { AI_MENU } from '../../utils/constants';
import { FONT_HEADING, getWarmTokens } from '../../theme/tokens';

const TAB_ICONS = {
  Home: HomeRounded,
  ReceiptLong: ReceiptLongRounded,
  Category: CategoryRounded,
  TrendingUp: TrendingUpRounded,
  Inventory2: Inventory2Rounded,
  Workspaces: WorkspacesRounded,
  ShoppingBag: ShoppingBagRounded,
  VerifiedUser: VerifiedUserRounded,
};

export default function AiHeader({ title, subtitle, action }) {
  const theme = useTheme();
  const t = getWarmTokens(theme.palette.mode);
  const navigate = useNavigate();
  const location = useLocation();

  const resolvedPath =
    location.pathname === '/ai/revenue-forecast' ? '/ai/demand-forecast' : location.pathname;

  const currentTab = AI_MENU.findIndex((item) => item.path === resolvedPath);

  const handleTabChange = (_, newValue) => {
    if (newValue >= 0 && newValue < AI_MENU.length) {
      navigate(AI_MENU[newValue].path);
    }
  };

  return (
    <Box sx={{ mb: 3 }}>
      {/* Editorial Title Header */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'flex-start', sm: 'center' },
          justifyContent: 'space-between',
          gap: 2,
          mb: 2.25,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.75 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 3,
              bgcolor: t.secondarySoft,
              color: t.secondary,
              border: `1px solid ${t.criticalBorder}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              mt: 0.25,
            }}
          >
            <AutoAwesomeRounded sx={{ fontSize: 22 }} />
          </Box>
          <Box>
            <Typography
              variant="overline"
              sx={{
                color: t.secondary,
                fontWeight: 800,
                letterSpacing: '0.09em',
                display: 'block',
                lineHeight: 1.2,
              }}
            >
              AI Business Assistant
            </Typography>
            <Typography
              variant="h4"
              sx={{
                fontFamily: FONT_HEADING,
                fontWeight: 800,
                color: t.textPrimary,
                fontSize: { xs: '1.4rem', sm: '1.65rem' },
                lineHeight: 1.22,
                mb: 0.35,
              }}
            >
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="body2" sx={{ color: t.textSecondary, maxWidth: 720 }}>
                {subtitle}
              </Typography>
            )}
          </Box>
        </Box>

        {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
      </Box>

      {/* Responsive 8-Tab Navigation Bar */}
      <Box
        sx={{
          bgcolor: t.paper,
          border: `1px solid ${t.border}`,
          borderRadius: 3.5,
          boxShadow: t.shadowCard,
          px: { xs: 0.5, sm: 1 },
          py: 0.5,
          maxWidth: '100%',
          overflow: 'hidden',
        }}
      >
        <Tabs
          value={currentTab !== -1 ? currentTab : false}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
          aria-label="AI Analytics navigation"
          TabIndicatorProps={{ style: { display: 'none' } }}
          sx={{
            minHeight: 44,
            '& .MuiTabs-scrollButtons': {
              color: t.textSecondary,
              width: 30,
              '&.Mui-disabled': { opacity: 0.25 },
            },
            '& .MuiTabs-flexContainer': {
              gap: 0.5,
            },
            '& .MuiTab-root': {
              minHeight: 40,
              minWidth: 'auto',
              px: { xs: 1.5, sm: 1.8 },
              py: 0.75,
              borderRadius: 2.5,
              fontSize: '0.84rem',
              fontWeight: 600,
              textTransform: 'none',
              color: t.textSecondary,
              transition: 'all 0.18s ease',
              '&:hover': {
                bgcolor: t.subtle,
                color: t.textPrimary,
              },
              '&.Mui-selected': {
                bgcolor: t.primary,
                color: '#FFFFFF',
                fontWeight: 700,
                boxShadow: '0 2px 8px rgba(36, 76, 58, 0.22)',
              },
            },
          }}
        >
          {AI_MENU.map((item) => {
            const IconComp = TAB_ICONS[item.icon] || HomeRounded;
            return (
              <Tab
                key={item.path}
                icon={<IconComp sx={{ fontSize: 18 }} />}
                iconPosition="start"
                label={item.title}
              />
            );
          })}
        </Tabs>
      </Box>
    </Box>
  );
}
