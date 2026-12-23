import { useLocation, useNavigate } from 'react-router-dom';
import {
  Drawer,
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  IconButton,
  useMediaQuery,
  useTheme,
  Divider,
  Tooltip,
} from '@mui/material';
import {
  DashboardRounded,
  Inventory2Rounded,
  PointOfSaleRounded,
  ReceiptLongRounded,
  QrCode2Rounded,
  LocalShippingRounded,
  LocalOfferRounded,
  TrendingUpRounded,
  AssessmentRounded,
  SettingsRounded,
  ChevronLeftRounded,
  StorefrontRounded,
  ShoppingCartRounded,
  AutoAwesomeRounded,
  VerifiedUserRounded,
} from '@mui/icons-material';
import { DRAWER_WIDTH, DRAWER_WIDTH_COLLAPSED, SIDEBAR_MENU } from '../../utils/constants';
import { FONT_HEADING, getWarmTokens } from '../../theme/tokens';
import useAuth from '../../hooks/useAuth';

const iconMap = {
  Dashboard: <DashboardRounded fontSize="small" />,
  Inventory2: <Inventory2Rounded fontSize="small" />,
  PointOfSale: <PointOfSaleRounded fontSize="small" />,
  Receipt: <ReceiptLongRounded fontSize="small" />,
  QrCode2: <QrCode2Rounded fontSize="small" />,
  LocalShipping: <LocalShippingRounded fontSize="small" />,
  ShoppingCart: <ShoppingCartRounded fontSize="small" />,
  LocalOffer: <LocalOfferRounded fontSize="small" />,
  TrendingUp: <TrendingUpRounded fontSize="small" />,
  Assessment: <AssessmentRounded fontSize="small" />,
  Psychology: <AutoAwesomeRounded fontSize="small" />,
  Settings: <SettingsRounded fontSize="small" />,
};

const Sidebar = ({ open, mobileOpen, onToggle, onMobileClose }) => {
  const theme = useTheme();
  const t = getWarmTokens(theme.palette.mode);
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const location = useLocation();
  const navigate = useNavigate();
  const { isWorkerMode } = useAuth();

  const currentWidth = open ? DRAWER_WIDTH : DRAWER_WIDTH_COLLAPSED;

  const handleNavigate = (path) => {
    navigate(path);
    if (isMobile) onMobileClose();
  };

  const filteredMenu = SIDEBAR_MENU.filter((item) => {
    if (isWorkerMode) return item.workerAllowed;
    return true;
  });

  // Group items while preserving order
  const groups = [];
  filteredMenu.forEach((item) => {
    const groupName = item.group || 'Menu';
    let grp = groups.find((g) => g.name === groupName);
    if (!grp) {
      grp = { name: groupName, items: [] };
      groups.push(grp);
    }
    grp.items.push(item);
  });

  const drawerContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: t.paper,
        color: t.textPrimary,
      }}
    >
      {/* Brand Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: open || isMobile ? 'space-between' : 'center',
          px: open || isMobile ? 2.25 : 1.5,
          minHeight: 68,
        }}
      >
        {(open || isMobile) && (
          <Box
            onClick={() => handleNavigate(isWorkerMode ? '/billing' : '/')}
            sx={{ display: 'flex', alignItems: 'center', gap: 1.5, cursor: 'pointer' }}
          >
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: 2.5,
                bgcolor: t.primary,
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(36, 76, 58, 0.22)',
                flexShrink: 0,
              }}
            >
              <StorefrontRounded sx={{ fontSize: 21 }} />
            </Box>
            <Box>
              <Typography
                sx={{
                  fontFamily: FONT_HEADING,
                  fontWeight: 800,
                  color: t.textPrimary,
                  fontSize: '1.15rem',
                  letterSpacing: '-0.02em',
                  lineHeight: 1.15,
                }}
              >
                BizGrow
              </Typography>
              <Typography
                variant="caption"
                sx={{ color: t.textSecondary, fontSize: '0.68rem', fontWeight: 600, display: 'block' }}
              >
                Warm Retail Suite
              </Typography>
            </Box>
          </Box>
        )}

        {!isMobile && (
          <IconButton
            onClick={onToggle}
            size="small"
            aria-label={open ? 'Collapse sidebar' : 'Expand sidebar'}
            sx={{
              border: `1px solid ${t.border}`,
              bgcolor: t.subtle,
              color: t.textPrimary,
              '&:hover': { bgcolor: t.subtleHover },
            }}
          >
            <ChevronLeftRounded
              fontSize="small"
              sx={{
                transition: 'transform 0.25s ease',
                transform: open ? 'rotate(0deg)' : 'rotate(180deg)',
              }}
            />
          </IconButton>
        )}
      </Box>

      <Divider sx={{ borderColor: t.border }} />

      {/* Grouped Navigation */}
      <Box sx={{ flex: 1, overflowY: 'auto', px: 1.25, py: 1.5 }}>
        {groups.map((grp, gIdx) => (
          <Box key={grp.name} sx={{ mb: gIdx < groups.length - 1 ? 1.5 : 0 }}>
            {(open || isMobile) ? (
              <Typography
                variant="overline"
                sx={{
                  px: 1.5,
                  py: 0.5,
                  display: 'block',
                  color: t.textMuted,
                  fontSize: '0.66rem',
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                }}
              >
                {grp.name}
              </Typography>
            ) : (
              gIdx > 0 && <Divider sx={{ my: 1, borderColor: t.border }} />
            )}

            <List disablePadding>
              {grp.items.map((item) => {
                const isActive = item.isAiSection
                  ? location.pathname.startsWith('/ai')
                  : location.pathname === item.path;

                const btn = (
                  <ListItem key={item.path} disablePadding sx={{ mb: 0.4 }}>
                    <ListItemButton
                      onClick={() => handleNavigate(item.path)}
                      sx={{
                        borderRadius: 2.5,
                        minHeight: 42,
                        justifyContent: open || isMobile ? 'initial' : 'center',
                        px: open || isMobile ? 1.5 : 1,
                        bgcolor: isActive ? t.primary : 'transparent',
                        color: isActive ? '#FFFFFF' : t.textPrimary,
                        boxShadow: isActive ? '0 4px 12px rgba(36, 76, 58, 0.2)' : 'none',
                        transition: 'all 0.18s ease',
                        '&:hover': {
                          bgcolor: isActive ? t.primaryHover : t.subtle,
                        },
                      }}
                    >
                      <ListItemIcon
                        sx={{
                          minWidth: 0,
                          mr: open || isMobile ? 1.5 : 0,
                          justifyContent: 'center',
                          color: isActive ? '#FFFFFF' : item.isAiSection ? t.secondary : t.textSecondary,
                        }}
                      >
                        {iconMap[item.icon]}
                      </ListItemIcon>
                      {(open || isMobile) && (
                        <ListItemText
                          primary={item.title}
                          primaryTypographyProps={{
                            fontSize: '0.875rem',
                            fontWeight: isActive ? 700 : 500,
                            color: isActive ? '#FFFFFF' : t.textPrimary,
                          }}
                        />
                      )}
                    </ListItemButton>
                  </ListItem>
                );

                return open || isMobile ? (
                  btn
                ) : (
                  <Tooltip key={item.path} title={item.title} placement="right" arrow>
                    {btn}
                  </Tooltip>
                );
              })}
            </List>
          </Box>
        ))}
      </Box>

      {/* Bottom Workspace Mode Indicator */}
      {(open || isMobile) && (
        <Box sx={{ p: 1.5, borderTop: `1px solid ${t.border}` }}>
          <Box
            sx={{
              p: 1.5,
              borderRadius: 3,
              bgcolor: isWorkerMode ? t.warningBg : t.subtle,
              border: `1px solid ${isWorkerMode ? t.warningBorder : t.border}`,
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
            }}
          >
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: 2,
                bgcolor: isWorkerMode ? t.butter : t.primarySoft,
                color: isWorkerMode ? t.warningText : t.primary,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {isWorkerMode ? <PointOfSaleRounded fontSize="small" /> : <VerifiedUserRounded fontSize="small" />}
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="caption"
                sx={{ fontWeight: 700, display: 'block', color: t.textPrimary, lineHeight: 1.2 }}
              >
                {isWorkerMode ? 'Worker / POS Mode' : 'Owner Workspace'}
              </Typography>
              <Typography variant="caption" sx={{ fontSize: '0.68rem', color: t.textSecondary }}>
                {isWorkerMode ? 'Billing & invoices only' : 'Full store management'}
              </Typography>
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );

  if (isMobile) {
    return (
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            borderRight: `1px solid ${t.border}`,
            borderRadius: 0,
          },
        }}
      >
        {drawerContent}
      </Drawer>
    );
  }

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: currentWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: currentWidth,
          transition: 'width 0.25s ease',
          overflowX: 'hidden',
          borderRight: `1px solid ${t.border}`,
          borderRadius: 0,
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
};

export default Sidebar;
