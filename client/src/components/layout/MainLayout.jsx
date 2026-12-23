import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Box, useTheme } from '@mui/material';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { DRAWER_WIDTH, DRAWER_WIDTH_COLLAPSED, NAVBAR_HEIGHT } from '../../utils/constants';
import { getWarmTokens } from '../../theme/tokens';

const MainLayout = () => {
  const theme = useTheme();
  const t = getWarmTokens(theme.palette.mode);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleSidebar = () => setSidebarOpen((prev) => !prev);
  const toggleMobile = () => setMobileOpen((prev) => !prev);

  const currentWidth = sidebarOpen ? DRAWER_WIDTH : DRAWER_WIDTH_COLLAPSED;

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: t.background }}>
      <Sidebar
        open={sidebarOpen}
        mobileOpen={mobileOpen}
        onToggle={toggleSidebar}
        onMobileClose={() => setMobileOpen(false)}
      />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          overflowX: 'hidden',
          width: { md: `calc(100% - ${currentWidth}px)` },
          transition: 'width 0.25s ease',
        }}
      >
        <Navbar
          onMenuClick={toggleMobile}
          onSidebarToggle={toggleSidebar}
          sidebarOpen={sidebarOpen}
        />
        <Box
          sx={{
            px: { xs: 1.5, sm: 2.5, md: 3.5 },
            pb: { xs: 3, sm: 4 },
            pt: { xs: `${NAVBAR_HEIGHT + 16}px`, sm: `${NAVBAR_HEIGHT + 24}px` },
            minHeight: '100vh',
            maxWidth: 1480,
            mx: 'auto',
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default MainLayout;
