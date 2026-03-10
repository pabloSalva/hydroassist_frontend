import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Chip,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Home as HomeIcon,
  Info as InfoIcon,
  Settings as SettingsIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';
import { makeStyles } from 'tss-react/mui';

const useStyles = makeStyles()((theme) => ({
  appBar: {
    background: `linear-gradient(135deg, ${theme.custom.colors.waterBlue} 0%, #1976D2 100%)`,
    boxShadow: '0 4px 20px rgba(30, 136, 229, 0.25)',
  },
  toolbar: {
    padding: theme.spacing(0, 2),
    minHeight: 64,
    [theme.breakpoints.up('md')]: {
      padding: theme.spacing(0, 4),
    },
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(2),
    flexGrow: 1,
  },
  logoImage: {
    height: 40,
    width: 'auto',
  },
  logoText: {
    fontFamily: '"Nunito", sans-serif',
    fontWeight: 700,
    fontSize: '1.5rem',
    color: 'white',
    textDecoration: 'none',
    display: 'flex',
    flexDirection: 'column',
    lineHeight: 1,
  },
  logoSubtext: {
    fontSize: '0.75rem',
    fontWeight: 500,
    opacity: 0.9,
    letterSpacing: '0.1em',
  },
  statusContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(2),
  },
  statusChip: {
    fontWeight: 600,
    color: 'white',
    '&.normal': {
      backgroundColor: theme.custom.colors.hopeGreen,
    },
    '&.warning': {
      backgroundColor: theme.custom.colors.alertOrange,
    },
    '&.emergency': {
      backgroundColor: theme.palette.error.main,
    },
  },
  menuButton: {
    marginLeft: theme.spacing(1),
    color: 'white',
  },
  drawer: {
    width: 280,
  },
  drawerPaper: {
    width: 280,
    backgroundColor: theme.palette.background.default,
  },
  drawerHeader: {
    padding: theme.spacing(2),
    backgroundColor: theme.custom.colors.waterBlue,
    color: 'white',
  },
  listItem: {
    borderRadius: theme.spacing(1),
    margin: theme.spacing(0.5, 1),
    '&:hover': {
      backgroundColor: theme.palette.action.hover,
    },
  },
}));

interface HeaderProps {
  systemStatus?: {
    system_health?: string;
    statistics?: {
      available_shelters?: number;
      total_shelters?: number;
      active_emergencies?: number;
    };
  };
  alertLevel?: string;
}

const Header: React.FC<HeaderProps> = ({ systemStatus, alertLevel = 'normal' }) => {
  const { classes } = useStyles();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);

  const getAlertLevelText = (level: string) => {
    switch (level) {
      case 'emergency':
        return 'Emergencia';
      case 'warning':
        return 'Alerta';
      case 'caution':
        return 'Precaución';
      default:
        return 'Normal';
    }
  };

  const getAlertLevelColor = (level: string) => {
    switch (level) {
      case 'emergency':
        return 'emergency';
      case 'warning':
      case 'caution':
        return 'warning';
      default:
        return 'normal';
    }
  };

  const handleDrawerToggle = () => {
    setDrawerOpen(!drawerOpen);
  };

  const menuItems = [
    { text: 'Inicio', icon: <HomeIcon />, action: () => window.location.reload() },
    { text: 'Información', icon: <InfoIcon />, action: () => console.log('Info') },
    { text: 'Configuración', icon: <SettingsIcon />, action: () => console.log('Settings') },
  ];

  const drawerContent = (
    <Box className={classes.drawer}>
      <Box className={classes.drawerHeader}>
        <Typography variant="h6" fontWeight={700}>
          HydroAssist
        </Typography>
        <Typography variant="caption" className={classes.logoSubtext}>
          Gestión de Emergencias Hídricas
        </Typography>
      </Box>
      <List>
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton
              onClick={item.action}
              className={classes.listItem}
            >
              <ListItemIcon sx={{ color: theme.custom.colors.waterBlue }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.text}
                primaryTypographyProps={{
                  fontWeight: 500,
                  color: theme.custom.colors.textPrimary,
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <>
      <AppBar position="static" className={classes.appBar} elevation={0}>
        <Toolbar className={classes.toolbar}>
          <Box className={classes.logoContainer}>
            <img
              src="/imgs/logo.svg"
              alt="HydroAssist Logo"
              className={classes.logoImage}
            />
            <Box className={classes.logoText}>
              HydroAssist
              <span className={classes.logoSubtext}>EMERGENCIAS HÍDRICAS</span>
            </Box>
          </Box>

          {!isMobile && systemStatus && (
            <Box className={classes.statusContainer}>
              <Chip
                label={`Estado: ${getAlertLevelText(alertLevel)}`}
                className={`${classes.statusChip} ${getAlertLevelColor(alertLevel)}`}
                size="medium"
                icon={alertLevel !== 'normal' ? <WarningIcon /> : undefined}
              />
              {systemStatus.statistics && (
                <Typography variant="body2" color="inherit" sx={{ opacity: 0.9 }}>
                  Refugios: {systemStatus.statistics.available_shelters || 0}/
                  {systemStatus.statistics.total_shelters || 0} disponibles
                </Typography>
              )}
            </Box>
          )}

          {isMobile && (
            <IconButton
              edge="end"
              className={classes.menuButton}
              onClick={handleDrawerToggle}
              aria-label="menu"
            >
              <MenuIcon />
            </IconButton>
          )}
        </Toolbar>
      </AppBar>

      <Drawer
        variant="temporary"
        anchor="right"
        open={drawerOpen}
        onClose={handleDrawerToggle}
        classes={{
          paper: classes.drawerPaper,
        }}
        ModalProps={{
          keepMounted: true, // Better open performance on mobile.
        }}
      >
        {drawerContent}
      </Drawer>
    </>
  );
};

export default Header;