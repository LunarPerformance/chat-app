import * as React from 'react';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import ListItemText from '@mui/material/ListItemText';
import ListItemIcon from '@mui/material/ListItemIcon';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import DashboardIcon from '@mui/icons-material/Dashboard';
import GroupIcon from '@mui/icons-material/Group';
import MessageIcon from '@mui/icons-material/Message';
import PersonIcon from '@mui/icons-material/Person';
import LogoutIcon from '@mui/icons-material/Logout';
import { AppProvider } from '@toolpad/core/AppProvider';
import { DashboardLayout } from '@toolpad/core/DashboardLayout';
import {
  Account,
  AccountPreview,
  AccountPopoverFooter,
  SignOutButton,
} from '@toolpad/core/Account';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { authService } from '../services/apiService';
import AvatarUploader from './AvatarUploader';

const NAVIGATION = [
  {
    kind: 'header',
    title: 'Main items',
  },
  {
    segment: 'statistics',
    title: 'Dashboard',
    icon: <DashboardIcon />,
  },
  {
    segment: 'users',
    title: 'Users',
    icon: <PersonIcon />,
  },
  {
    segment: 'groups',
    title: 'Groups',
    icon: <GroupIcon />,
  },
  {
    segment: 'messages',
    title: 'Messages',
    icon: <MessageIcon />,
  }
];

const theme = createTheme({
  cssVariables: {
    colorSchemeSelector: 'data-toolpad-color-scheme',
  },
  colorSchemes: { light: true, dark: true },
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 600,
      lg: 1200,
      xl: 1536,
    },
  },
});

function AccountSidebarPreview(props) {
  const { handleClick, open, mini } = props;
  return (
    <Stack direction="column" p={0}>
      <Divider />
      <AccountPreview
        variant={mini ? 'condensed' : 'expanded'}
        handleClick={handleClick}
        open={open}
      />
    </Stack>
  );
}

AccountSidebarPreview.propTypes = {
  /**
   * The handler used when the preview is expanded
   */
  handleClick: PropTypes.func,
  mini: PropTypes.bool.isRequired,
  /**
   * The state of the Account popover
   * @default false
   */
  open: PropTypes.bool,
};

function SidebarFooterAccountPopover() {
  const navigate = useNavigate();
  
  const handleSignOut = async () => {
    try {
      await authService.logout();
      navigate('/login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <Stack direction="column">
      <MenuList>
        <MenuItem onClick={handleSignOut}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Sign Out</ListItemText>
        </MenuItem>
      </MenuList>
    </Stack>
  );
}

const createPreviewComponent = (mini) => {
  function PreviewComponent(props) {
    return <AccountSidebarPreview {...props} mini={mini} />;
  }
  return PreviewComponent;
};

function SidebarFooterAccount({ mini }) {
  const PreviewComponent = React.useMemo(() => createPreviewComponent(mini), [mini]);
  return (
    <Account
      slots={{
        preview: PreviewComponent,
        popoverContent: SidebarFooterAccountPopover,
      }}
      slotProps={{
        popover: {
          transformOrigin: { horizontal: 'left', vertical: 'bottom' },
          anchorOrigin: { horizontal: 'right', vertical: 'bottom' },
          disableAutoFocus: true,
          slotProps: {
            paper: {
              elevation: 0,
              sx: {
                overflow: 'visible',
                filter: (theme) =>
                  `drop-shadow(0px 2px 8px ${theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.32)'})`,
                mt: 1,
                '&::before': {
                  content: '""',
                  display: 'block',
                  position: 'absolute',
                  bottom: 10,
                  left: 0,
                  width: 10,
                  height: 10,
                  bgcolor: 'background.paper',
                  transform: 'translate(-50%, -50%) rotate(45deg)',
                  zIndex: 0,
                },
              },
            },
          },
        },
      }}
    />
  );
}

SidebarFooterAccount.propTypes = {
  mini: PropTypes.bool.isRequired,
};

function HeaderToolbar() {
  const [userProfile, setUserProfile] = React.useState({
    id: '',
    name: 'Admin User',
    email: 'admin@example.com',
    image: '',
  });
  
  React.useEffect(() => {
    const fetchProfile = async () => {
      try {
        const result = await authService.getProfile();
        if (result.success && result.user) {
          setUserProfile({
            id: result.user._id || '',
            name: result.user.username || 'Admin User',
            email: result.user.email || 'admin@example.com',
            image: result.user.image || '',
          });
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      }
    };
    
    fetchProfile();
  }, []);
  
  const handleImageUpdate = (newImage) => {
    setUserProfile(prev => ({
      ...prev,
      image: newImage
    }));
  };
  
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <Box sx={{ flexGrow: 1 }} />
      <Typography variant="body2" sx={{ mr: 1 }}>
        {userProfile.name}
      </Typography>
      <AvatarUploader 
        userId={userProfile.id}
        currentImage={userProfile.image}
        onImageUpdate={handleImageUpdate}
        size={40}
      />
    </Box>
  );
}

function DashboardLayoutAccountSidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const [session, setSession] = React.useState({
    user: {
      name: 'Admin User',
      email: 'admin@example.com',
      image: '',
    },
  });

  // Custom router adapter for Toolpad's AppProvider
  const router = React.useMemo(() => {
    return {
      pathname: location.pathname,
      searchParams: new URLSearchParams(location.search),
      navigate: (path) => navigate(path),
    };
  }, [location.pathname, location.search, navigate]);

  // Custom authentication adapter for Toolpad's AppProvider
  const authentication = React.useMemo(() => {
    return {
      signIn: () => {
        // This would be handled by our ProtectedRoute component
      },
      signOut: async () => {
        try {
          await authService.logout();
          navigate('/login');
        } catch (error) {
          console.error('Error signing out:', error);
        }
      },
    };
  }, [navigate]);

  return (
    <ThemeProvider theme={theme}>
      <AppProvider
        navigation={NAVIGATION}
        router={router}
        theme={theme}
        authentication={authentication}
        session={session}
      >
        <DashboardLayout
          slots={{ toolbarAccount: HeaderToolbar, sidebarFooter: SidebarFooterAccount }}
        >
          <Outlet />
        </DashboardLayout>
      </AppProvider>
    </ThemeProvider>
  );
}

export default DashboardLayoutAccountSidebar;
