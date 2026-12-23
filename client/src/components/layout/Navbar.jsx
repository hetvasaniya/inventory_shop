import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Box,
  Avatar,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Tooltip,
  Chip,
  useTheme,
  alpha,
  Button,
} from '@mui/material';
import {
  MenuRounded,
  DarkModeRounded,
  LightModeRounded,
  LogoutRounded,
  PersonRounded,
  StorefrontRounded,
  PointOfSaleRounded,
  AdminPanelSettingsRounded,
  KeyboardArrowDownRounded,
  HomeRounded,
  ReceiptLongRounded,
  CategoryRounded,
  TrendingUpRounded,
  Inventory2Rounded,
  WorkspacesRounded,
  ShoppingBagRounded,
  VerifiedUserRounded,
  AutoAwesomeRounded,
  AddShoppingCartRounded,
} from '@mui/icons-material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { useThemeStore } from '../../store/themeStore';
import { DRAWER_WIDTH, DRAWER_WIDTH_COLLAPSED, NAVBAR_HEIGHT, AI_MENU } from '../../utils/constants';
import { FONT_HEADING, getWarmTokens } from '../../theme/tokens';
import toast from 'react-hot-toast';

const Navbar = ({ onMenuClick, sidebarOpen }) => {
  const theme = useTheme();
  const t = getWarmTokens(theme.palette.mode);
  const navigate = useNavigate();
  const { user, shop, logout, isWorkerMode, setSessionMode } = useAuth();
  const { mode, toggleTheme } = useThemeStore();
  const [anchorEl, setAnchorEl] = useState(null);
  const [aiAnchorEl, setAiAnchorEl] = useState(null);

  const aiIcons = {
    Home: <HomeRounded fontSize="small" sx={{ color: t.primary }} />,
    ReceiptLong: <ReceiptLongRounded fontSize="small" sx={{ color: t.secondary }} />,
    Category: <CategoryRounded fontSize="small" sx={{ color: t.primary }} />,
    TrendingUp: <TrendingUpRounded fontSize="small" sx={{ color: t.infoText }} />,
    Inventory2: <Inventory2Rounded fontSize="small" sx={{ color: t.warningText }} />,
    Workspaces: <WorkspacesRounded fontSize="small" sx={{ color: t.secondary }} />,
    ShoppingBag: <ShoppingBagRounded fontSize="small" sx={{ color: t.secondary }} />,
    VerifiedUser: <VerifiedUserRounded fontSize="small" sx={{ color: t.primary }} />,
  };

  const handleMenuOpen = (e) => setAnchorEl(e.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);
  const handleAiOpen = (e) => setAiAnchorEl(e.currentTarget);
  const handleAiClose = () => setAiAnchorEl(null);

  const handleLogout = () => {
    handleMenuClose();
    logout();
    navigate('/login');
  };

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'U';

  const currentDrawerWidth = sidebarOpen ? DRAWER_WIDTH : DRAWER_WIDTH_COLLAPSED;

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        height: NAVBAR_HEIGHT,
        width: { md: `calc(100% - ${currentDrawerWidth}px)` },
        ml: { md: `${currentDrawerWidth}px` },
        transition: 'width 0.25s ease, margin 0.25s ease',
        bgcolor: alpha(t.paper, 0.92),
        backdropFilter: 'blur(14px)',
        borderBottom: `1px solid ${t.border}`,
        borderRadius: 0,
        borderLeft: 'none',
        borderRight: 'none',
        borderTop: 'none',
        color: t.textPrimary,
        zIndex: (muiTheme) => muiTheme.zIndex.appBar,
      }}
    >
      <Toolbar sx={{ height: NAVBAR_HEIGHT, px: { xs: 1.5, sm: 2.5 }, gap: 1 }}>
        <IconButton
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          sx={{ display: { md: 'none' }, color: t.textPrimary }}
        >
          <MenuRounded />
        </IconButton>

        {/* Store identity */}
        <Box sx={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Typography
            variant="subtitle1"
            sx={{
              fontFamily: FONT_HEADING,
              fontWeight: 700,
              color: t.textPrimary,
              display: { xs: 'none', sm: 'block' },
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {shop?.shopName || 'BizGrow Store'}
          </Typography>
          {shop?.gstin && (
            <Chip
              label={`GSTIN: ${shop.gstin}`}
              size="small"
              sx={{
                display: { xs: 'none', lg: 'inline-flex' },
                bgcolor: t.subtle,
                color: t.textSecondary,
                border: `1px solid ${t.border}`,
                fontWeight: 600,
                fontSize: '0.7rem',
              }}
            />
          )}
        </Box>

        {/* Quick POS button */}
        <Button
          variant="outlined"
          size="small"
          startIcon={<AddShoppingCartRounded fontSize="small" />}
          onClick={() => navigate('/billing')}
          sx={{
            display: { xs: 'none', sm: 'inline-flex' },
            borderColor: t.borderStrong,
            color: t.textPrimary,
            bgcolor: t.subtle,
            px: 1.5,
            '&:hover': { bgcolor: t.primarySoft, borderColor: t.primary },
          }}
        >
          New Bill
        </Button>

        {/* AI Analytics Dropdown (Owners only) */}
        {!isWorkerMode && (
          <Button
            variant="outlined"
            size="small"
            onClick={handleAiOpen}
            startIcon={<AutoAwesomeRounded sx={{ color: t.secondary, fontSize: 18 }} />}
            endIcon={
              <KeyboardArrowDownRounded
                sx={{
                  transition: 'transform 0.2s',
                  transform: Boolean(aiAnchorEl) ? 'rotate(180deg)' : 'none',
                }}
              />
            }
            sx={{
              borderRadius: 2.5,
              fontWeight: 700,
              fontSize: '0.82rem',
              bgcolor: t.secondarySoft,
              borderColor: alpha(t.secondary, 0.35),
              color: theme.palette.mode === 'dark' ? t.secondary : '#9D3B1D',
              px: { xs: 1.25, sm: 1.75 },
              '&:hover': {
                bgcolor: alpha(t.secondary, 0.2),
                borderColor: t.secondary,
              },
            }}
          >
            <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
              AI Analytics
            </Box>
            <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>
              AI
            </Box>
          </Button>
        )}

        {/* Session Mode Switcher */}
        <Chip
          icon={
            isWorkerMode ? (
              <PointOfSaleRounded sx={{ fontSize: 16, color: `${t.warningText} !important` }} />
            ) : (
              <AdminPanelSettingsRounded sx={{ fontSize: 16, color: `${t.primary} !important` }} />
            )
          }
          label={
            <Box component="span">
              <Box component="span" sx={{ display: { xs: 'none', md: 'inline' } }}>
                {isWorkerMode ? 'Worker Mode (POS)' : 'Owner Mode'}
              </Box>
              <Box component="span" sx={{ display: { xs: 'inline', md: 'none' } }}>
                {isWorkerMode ? 'POS' : 'Owner'}
              </Box>
            </Box>
          }
          size="small"
          onClick={() => {
            if (user?.role === 'owner') {
              const newMode = isWorkerMode ? 'owner' : 'worker';
              setSessionMode(newMode);
              if (newMode === 'worker') {
                toast.success('Switched to Worker Mode (Billing POS Only)');
                navigate('/billing');
              } else {
                toast.success('Switched to Owner Mode (Full Access)');
                navigate('/');
              }
            } else {
              toast.error('Only owner accounts can switch modes');
            }
          }}
          sx={{
            fontWeight: 700,
            bgcolor: isWorkerMode ? t.warningBg : t.primarySoft,
            color: isWorkerMode ? t.warningText : t.primary,
            border: `1px solid ${isWorkerMode ? t.warningBorder : t.borderStrong}`,
            cursor: user?.role === 'owner' ? 'pointer' : 'default',
            '&:hover': user?.role === 'owner' ? { opacity: 0.9 } : {},
          }}
        />

        {/* Light / Dark Theme Toggle */}
        <Tooltip title={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}>
          <IconButton
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            sx={{
              border: `1px solid ${t.border}`,
              bgcolor: t.subtle,
              color: t.textPrimary,
              '&:hover': { bgcolor: t.subtleHover },
            }}
          >
            {mode === 'dark' ? (
              <LightModeRounded fontSize="small" sx={{ color: '#EBCB82' }} />
            ) : (
              <DarkModeRounded fontSize="small" sx={{ color: t.primary }} />
            )}
          </IconButton>
        </Tooltip>

        {/* User Profile Trigger */}
        <Box
          onClick={handleMenuOpen}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            cursor: 'pointer',
            py: 0.5,
            px: { xs: 0.5, sm: 1.25 },
            borderRadius: 2.5,
            '&:hover': { bgcolor: t.subtle },
          }}
        >
          <Avatar
            sx={{
              width: 34,
              height: 34,
              bgcolor: t.primary,
              color: '#FFFFFF',
              fontSize: '0.82rem',
              fontWeight: 700,
            }}
          >
            {initials}
          </Avatar>
          <Box sx={{ display: { xs: 'none', lg: 'block' } }}>
            <Typography variant="body2" fontWeight={700} lineHeight={1.15} color={t.textPrimary}>
              {user?.name || 'User'}
            </Typography>
            <Typography variant="caption" color={t.textSecondary} sx={{ textTransform: 'capitalize' }}>
              {isWorkerMode ? 'Cashier / POS' : user?.role || 'Owner'}
            </Typography>
          </Box>
        </Box>

        {/* User Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          PaperProps={{ sx: { mt: 1, minWidth: 210 } }}
        >
          <Box sx={{ px: 2, py: 1.5 }}>
            <Typography variant="subtitle2" fontWeight={700} color={t.textPrimary}>
              {user?.name}
            </Typography>
            <Typography variant="caption" color={t.textSecondary}>
              {user?.email}
            </Typography>
          </Box>
          <Divider />
          <MenuItem
            onClick={() => {
              handleMenuClose();
              navigate('/settings');
            }}
          >
            <ListItemIcon>
              <PersonRounded fontSize="small" />
            </ListItemIcon>
            <ListItemText>Profile & Account</ListItemText>
          </MenuItem>
          <MenuItem
            onClick={() => {
              handleMenuClose();
              navigate('/settings');
            }}
          >
            <ListItemIcon>
              <StorefrontRounded fontSize="small" />
            </ListItemIcon>
            <ListItemText>Shop Settings</ListItemText>
          </MenuItem>
          <Divider />
          <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
            <ListItemIcon>
              <LogoutRounded fontSize="small" sx={{ color: 'error.main' }} />
            </ListItemIcon>
            <ListItemText>Logout</ListItemText>
          </MenuItem>
        </Menu>

        {/* AI Analytics Dropdown Menu */}
        <Menu
          anchorEl={aiAnchorEl}
          open={Boolean(aiAnchorEl)}
          onClose={handleAiClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          PaperProps={{
            sx: {
              mt: 1,
              width: 310,
              overflow: 'hidden',
            },
          }}
        >
          <Box sx={{ px: 2, py: 1.5, bgcolor: t.subtle }}>
            <Typography
              variant="subtitle2"
              fontWeight={800}
              sx={{ color: t.primary, display: 'flex', alignItems: 'center', gap: 0.75 }}
            >
              <AutoAwesomeRounded fontSize="small" sx={{ color: t.secondary }} />
              BizGrow AI Assistant
            </Typography>
            <Typography variant="caption" color={t.textSecondary}>
              Plain-English insights for sales, demand & stock
            </Typography>
          </Box>
          <Divider />
          {AI_MENU.map((item) => (
            <MenuItem
              key={item.path}
              onClick={() => {
                handleAiClose();
                navigate(item.path);
              }}
              sx={{ py: 1, px: 1.5 }}
            >
              <ListItemIcon sx={{ minWidth: 34 }}>{aiIcons[item.icon]}</ListItemIcon>
              <ListItemText
                primary={item.title}
                secondary={item.desc}
                primaryTypographyProps={{ fontSize: '0.85rem', fontWeight: 600 }}
                secondaryTypographyProps={{ fontSize: '0.72rem' }}
              />
            </MenuItem>
          ))}
        </Menu>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
