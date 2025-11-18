import React, { useEffect, useState } from 'react';
import { 
  Typography, 
  Box, 
  Grid, 
  Card, 
  CardContent, 
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  Paper,
  Grow,
  Fade,
  Button,
  alpha
} from '@mui/material';
import EventIcon from '@mui/icons-material/Event';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import PersonIcon from '@mui/icons-material/Person';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import GroupsIcon from '@mui/icons-material/Groups';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router-dom';
import axios from '../utils/axios';

function StatisticsDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalCamps: 0,
    upcomingCamps: 0,
    totalRegistrations: 0,
    totalUsers: 0,
    todayRegistrations: 0,
    recentCamps: [],
    recentRegistrations: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [campsRes, registrationsRes, usersRes] = await Promise.all([
        axios.get('/camps'),
        axios.get('/registrations'),
        axios.get('/users')
      ]);

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const camps = campsRes.data || [];
      const registrations = registrationsRes.data || [];
      const users = usersRes.data || [];

      const upcomingCamps = camps.filter(camp => new Date(camp.camp_date) >= today);
      const todayRegs = registrations.filter(reg => {
        const regDate = new Date(reg.created_at);
        regDate.setHours(0, 0, 0, 0);
        return regDate.getTime() === today.getTime();
      });

      setStats({
        totalCamps: camps.length,
        upcomingCamps: upcomingCamps.length,
        totalRegistrations: registrations.length,
        totalUsers: users.length,
        todayRegistrations: todayRegs.length,
        recentCamps: camps.slice(0, 5),
        recentRegistrations: registrations.slice(0, 5)
      });
    } catch (err) {
      console.error('Error fetching statistics:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box 
      sx={{ 
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        pt: 4,
        pb: 6,
        px: 3
      }}
    >
      <Box sx={{ mb: 4, px: 3 }}>
        <Fade in timeout={400}>
          <Button
            variant="text"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate(-1)}
            sx={{
              color: 'white',
              fontWeight: 600,
              '&:hover': {
                background: 'rgba(255, 255, 255, 0.1)',
              }
            }}
          >
            Back
          </Button>
        </Fade>
      </Box>
      <Fade in timeout={500}>
        <Typography 
          variant="h3" 
          gutterBottom 
          align="center" 
          sx={{ 
            mb: 5,
            color: 'white',
            fontWeight: 700,
            textShadow: '0 2px 10px rgba(0,0,0,0.2)'
          }}
        >
          Statistics Dashboard
        </Typography>
      </Fade>

      <Box sx={{ maxWidth: 1400, mx: 'auto' }}>
        {/* Statistics Cards */}
        <Grid container spacing={3} sx={{ mb: 5 }}>
          <Grid item xs={12} sm={6} lg={3}>
            <Grow in timeout={600}>
              <Card 
                elevation={0}
                sx={{
                  background: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(20px)',
                  borderRadius: 3,
                  boxShadow: `0 8px 32px 0 ${alpha('#000', 0.1)}`,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: `0 12px 40px 0 ${alpha('#000', 0.2)}`,
                  }
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Box 
                      sx={{ 
                        p: 1.5, 
                        borderRadius: 2, 
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        mr: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <EventIcon sx={{ fontSize: 32, color: 'white' }} />
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 600, color: '#333' }}>Total Camps</Typography>
                  </Box>
                  <Typography variant="h2" component="div" sx={{ fontWeight: 700, color: '#667eea', mb: 1 }}>
                    {loading ? <CircularProgress size={40} /> : stats.totalCamps}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <TrendingUpIcon sx={{ fontSize: 18, color: 'success.main' }} />
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                      {stats.upcomingCamps} upcoming camps
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grow>
          </Grid>

          <Grid item xs={12} sm={6} lg={3}>
            <Grow in timeout={800}>
              <Card 
                elevation={0}
                sx={{
                  background: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(20px)',
                  borderRadius: 3,
                  boxShadow: `0 8px 32px 0 ${alpha('#000', 0.1)}`,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: `0 12px 40px 0 ${alpha('#000', 0.2)}`,
                  }
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Box 
                      sx={{ 
                        p: 1.5, 
                        borderRadius: 2, 
                        background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
                        mr: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <LocalHospitalIcon sx={{ fontSize: 32, color: 'white' }} />
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 600, color: '#333' }}>Registrations</Typography>
                  </Box>
                  <Typography variant="h2" component="div" sx={{ fontWeight: 700, color: '#11998e', mb: 1 }}>
                    {loading ? <CircularProgress size={40} /> : stats.totalRegistrations}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <TrendingUpIcon sx={{ fontSize: 18, color: 'success.main' }} />
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                      {stats.todayRegistrations} registered today
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grow>
          </Grid>

          <Grid item xs={12} sm={6} lg={3}>
            <Grow in timeout={1000}>
              <Card 
                elevation={0}
                sx={{
                  background: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(20px)',
                  borderRadius: 3,
                  boxShadow: `0 8px 32px 0 ${alpha('#000', 0.1)}`,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: `0 12px 40px 0 ${alpha('#000', 0.2)}`,
                  }
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Box 
                      sx={{ 
                        p: 1.5, 
                        borderRadius: 2, 
                        background: 'linear-gradient(135deg, #3a7bd5 0%, #00d2ff 100%)',
                        mr: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <PersonIcon sx={{ fontSize: 32, color: 'white' }} />
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 600, color: '#333' }}>System Users</Typography>
                  </Box>
                  <Typography variant="h2" component="div" sx={{ fontWeight: 700, color: '#3a7bd5', mb: 1 }}>
                    {loading ? <CircularProgress size={40} /> : stats.totalUsers}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <TrendingUpIcon sx={{ fontSize: 18, color: 'success.main' }} />
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                      Active accounts
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grow>
          </Grid>

          <Grid item xs={12} sm={6} lg={3}>
            <Grow in timeout={1200}>
              <Card 
                elevation={0}
                sx={{
                  background: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(20px)',
                  borderRadius: 3,
                  boxShadow: `0 8px 32px 0 ${alpha('#000', 0.1)}`,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: `0 12px 40px 0 ${alpha('#000', 0.2)}`,
                  }
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Box 
                      sx={{ 
                        p: 1.5, 
                        borderRadius: 2, 
                        background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                        mr: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <CalendarMonthIcon sx={{ fontSize: 32, color: 'white' }} />
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 600, color: '#333' }}>Activity</Typography>
                  </Box>
                  <Typography variant="h2" component="div" sx={{ fontWeight: 700, color: '#f5576c', mb: 1 }}>
                    {loading ? <CircularProgress size={40} /> : (stats.recentCamps.length + stats.recentRegistrations.length)}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <TrendingUpIcon sx={{ fontSize: 18, color: 'success.main' }} />
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                      Recent updates
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grow>
          </Grid>
        </Grid>

        {/* Recent Activity Section */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Fade in timeout={1400}>
              <Paper 
                elevation={0}
                sx={{ 
                  p: 4, 
                  height: '100%',
                  background: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(20px)',
                  borderRadius: 3,
                  boxShadow: `0 8px 32px 0 ${alpha('#000', 0.1)}`,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  <Box 
                    sx={{ 
                      p: 1.5, 
                      borderRadius: 2, 
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      mr: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <EventIcon sx={{ color: 'white' }} />
                  </Box>
                  <Typography variant="h5" sx={{ fontWeight: 600, color: '#333' }}>
                    Recent Camps
                  </Typography>
                </Box>
                <List>
                  {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                      <CircularProgress />
                    </Box>
                  ) : stats.recentCamps.length > 0 ? (
                    stats.recentCamps.map((camp) => (
                      <ListItem 
                        key={camp.camp_id}
                        sx={{ 
                          bgcolor: alpha('#667eea', 0.05),
                          mb: 2,
                          borderRadius: 2,
                          borderLeft: `4px solid #667eea`,
                          transition: 'all 0.3s ease',
                          '&:hover': { 
                            bgcolor: alpha('#667eea', 0.1),
                            transform: 'translateX(8px)'
                          }
                        }}
                      >
                        <ListItemText
                          primary={
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#333' }}>
                              {camp.camp_name}
                            </Typography>
                          }
                          secondary={
                            <Typography variant="body2" color="text.secondary">
                              {new Date(camp.camp_date).toLocaleDateString()} • {camp.area}
                            </Typography>
                          }
                        />
                      </ListItem>
                    ))
                  ) : (
                    <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
                      No recent camps
                    </Typography>
                  )}
                </List>
              </Paper>
            </Fade>
          </Grid>

          <Grid item xs={12} md={6}>
            <Fade in timeout={1600}>
              <Paper 
                elevation={0}
                sx={{ 
                  p: 4, 
                  height: '100%',
                  background: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(20px)',
                  borderRadius: 3,
                  boxShadow: `0 8px 32px 0 ${alpha('#000', 0.1)}`,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  <Box 
                    sx={{ 
                      p: 1.5, 
                      borderRadius: 2, 
                      background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
                      mr: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <GroupsIcon sx={{ color: 'white' }} />
                  </Box>
                  <Typography variant="h5" sx={{ fontWeight: 600, color: '#333' }}>
                    Recent Registrations
                  </Typography>
                </Box>
                <List>
                  {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                      <CircularProgress />
                    </Box>
                  ) : stats.recentRegistrations.length > 0 ? (
                    stats.recentRegistrations.map((reg) => (
                      <ListItem 
                        key={reg.registration_id}
                        sx={{ 
                          bgcolor: alpha('#11998e', 0.05),
                          mb: 2,
                          borderRadius: 2,
                          borderLeft: `4px solid #11998e`,
                          transition: 'all 0.3s ease',
                          '&:hover': { 
                            bgcolor: alpha('#11998e', 0.1),
                            transform: 'translateX(8px)'
                          }
                        }}
                      >
                        <ListItemText
                          primary={
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#333' }}>
                              {reg.first_name} ({reg.opd_number})
                            </Typography>
                          }
                          secondary={
                            <Typography variant="body2" color="text.secondary">
                              Age: {reg.age} • {reg.mobile}
                            </Typography>
                          }
                        />
                      </ListItem>
                    ))
                  ) : (
                    <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
                      No recent registrations
                    </Typography>
                  )}
                </List>
              </Paper>
            </Fade>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}

export default StatisticsDashboard;