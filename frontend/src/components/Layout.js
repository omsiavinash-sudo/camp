import React, { useState, useEffect } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Button, Box, Chip, alpha } from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import AccessTimeIcon from '@mui/icons-material/AccessTime';

function Layout() {
  const { user, logout } = useAuth();
  const [currentDateTime, setCurrentDateTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'short',
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar 
        position="static"
        sx={{
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
          boxShadow: '0 4px 20px 0 rgba(0,0,0,0.5)',
        }}
      >
        <Toolbar sx={{ minHeight: { xs: 64, sm: 70 } }}>
          <Typography 
            variant="h6" 
            component={Link} 
            to={user?.role === 'admin' ? '/admin' : '/camps'}
            sx={{ 
              flexGrow: 1, 
              textDecoration: 'none', 
              color: 'inherit',
              fontWeight: 700,
              fontSize: { xs: '1.1rem', sm: '1.3rem' },
              '&:hover': { opacity: 0.9 } 
            }}
          >
            Camp Management
          </Typography>

          {/* Date and Time Display */}
          <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1.5, mr: 3 }}>
            <Chip
              icon={<CalendarTodayIcon sx={{ fontSize: 16 }} />}
              label={formatDate(currentDateTime)}
              sx={{
                background: alpha('#fff', 0.2),
                color: 'white',
                fontWeight: 600,
                fontSize: '0.85rem',
                '& .MuiChip-icon': { color: 'white' },
              }}
            />
            <Chip
              icon={<AccessTimeIcon sx={{ fontSize: 16 }} />}
              label={formatTime(currentDateTime)}
              sx={{
                background: alpha('#fff', 0.2),
                color: 'white',
                fontWeight: 600,
                fontSize: '0.85rem',
                fontFamily: 'monospace',
                '& .MuiChip-icon': { color: 'white' },
              }}
            />
          </Box>
          
          {user && (
            <>
              <Button 
                color="inherit" 
                component={Link} 
                to="/camps"
                sx={{ 
                  mx: 0.5,
                  fontWeight: 600,
                  '&:hover': { 
                    background: alpha('#fff', 0.15),
                  }
                }}
              >
                Camps
              </Button>
              <Button 
                color="inherit" 
                component={Link} 
                to="/registration"
                sx={{ 
                  mx: 0.5,
                  fontWeight: 600,
                  '&:hover': { 
                    background: alpha('#fff', 0.15),
                  }
                }}
              >
                Register
              </Button>
              {user.role === 'admin' && (
                <Button 
                  color="inherit" 
                  component={Link} 
                  to="/admin"
                  sx={{ 
                    mx: 0.5,
                    fontWeight: 700,
                    '&:hover': { 
                      background: alpha('#fff', 0.15),
                    }
                  }}
                >
                  Dashboard
                </Button>
              )}
              <Box sx={{ ml: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Chip
                  label={user.username}
                  sx={{
                    background: alpha('#fff', 0.25),
                    color: 'white',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                  }}
                />
                <Button 
                  color="inherit" 
                  onClick={logout}
                  variant="outlined"
                  size="small"
                  sx={{
                    borderColor: alpha('#fff', 0.5),
                    fontWeight: 600,
                    '&:hover': {
                      borderColor: '#fff',
                      background: alpha('#fff', 0.15),
                    }
                  }}
                >
                  Logout
                </Button>
              </Box>
            </>
          )}
          
          {!user && (
            <Button 
              color="inherit" 
              component={Link} 
              to="/login"
              variant="outlined"
              sx={{
                borderColor: alpha('#fff', 0.5),
                fontWeight: 600,
                '&:hover': {
                  borderColor: '#fff',
                  background: alpha('#fff', 0.15),
                }
              }}
            >
              Login
            </Button>
          )}
        </Toolbar>
      </AppBar>
      <Box sx={{ flex: 1 }}>
        <Outlet />
      </Box>
    </Box>
  );
}

export default Layout;
