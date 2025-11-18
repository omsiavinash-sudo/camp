import React, { useEffect, useState } from 'react';
import {
  Typography, 
  Box, 
  Grid,
  Paper,
  Card,
  CardContent,
  Container,
  Avatar,
  Fade,
  Grow,
  alpha,
  LinearProgress,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Chip,
  Tooltip
} from '@mui/material';
import CampIcon from '@mui/icons-material/Business';
import AddIcon from '@mui/icons-material/Add';
import PeopleIcon from '@mui/icons-material/People';
import BarChartIcon from '@mui/icons-material/BarChart';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import GroupIcon from '@mui/icons-material/Group';
import DeleteIcon from '@mui/icons-material/Delete';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import axios from '../utils/axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function AdminDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [stats, setStats] = useState({
    totalCamps: 0,
    upcomingCamps: 0,
    totalRegistrations: 0,
    totalUsers: 0,
    todayRegistrations: 0,
  });
  const [loading, setLoading] = useState(true);
  const [camps, setCamps] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [deleteCampDialog, setDeleteCampDialog] = useState({ open: false, camps: [] });
  const [deleteRegistrationDialog, setDeleteRegistrationDialog] = useState({ open: false, registrations: [] });
  const [deleteManagerDialog, setDeleteManagerDialog] = useState(false);
  const [deleteSuccess, setDeleteSuccess] = useState('');
  const [deleteError, setDeleteError] = useState('');

  const isAdmin = user && (user.role === 'admin' || user.role_name === 'Admin' || user.role_name === 'admin');

  useEffect(() => {
    console.log('User object:', user);
    console.log('Is Admin:', isAdmin);
  }, [user, isAdmin]);

  const fetchStats = async () => {
    try {
      const [campsData, registrationsData, usersData] = await Promise.all([
        axios.get('/camps'),
        axios.get('/registrations'),
        axios.get('/users')
      ]);

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const campsArray = campsData.data || [];
      const registrationsArray = registrationsData.data || [];
      const users = usersData.data || [];

      setCamps(campsArray);
      setRegistrations(registrationsArray);

      const upcomingCamps = campsArray.filter(camp => new Date(camp.camp_date) >= today);
      const todayRegs = registrationsArray.filter(reg => {
        const regDate = new Date(reg.created_at);
        regDate.setHours(0, 0, 0, 0);
        return regDate.getTime() === today.getTime();
      });

      setStats({
        totalCamps: campsArray.length,
        upcomingCamps: upcomingCamps.length,
        totalRegistrations: registrationsArray.length,
        totalUsers: users.length,
        todayRegistrations: todayRegs.length,
      });
    } catch (err) {
      console.error('Error fetching statistics:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCamp = async (campId) => {
    try {
      await axios.delete(`/camps/${campId}`);
      setDeleteSuccess('Camp deleted successfully!');
      fetchStats();
      setTimeout(() => setDeleteSuccess(''), 3000);
    } catch (err) {
      setDeleteError(err.response?.data?.message || 'Failed to delete camp');
      setTimeout(() => setDeleteError(''), 5000);
    }
  };

  const handleDeleteRegistration = async (registrationId) => {
    try {
      await axios.delete(`/registrations/${registrationId}`);
      setDeleteSuccess('Registration deleted successfully!');
      fetchStats();
      setTimeout(() => setDeleteSuccess(''), 3000);
    } catch (err) {
      setDeleteError(err.response?.data?.message || 'Failed to delete registration');
      setTimeout(() => setDeleteError(''), 5000);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const statsCards = [
    {
      title: 'Total Camps',
      value: stats.totalCamps,
      icon: <CampIcon sx={{ fontSize: 40 }} />,
      color: '#1976d2',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      trend: '+12%'
    },
    {
      title: 'Upcoming Camps',
      value: stats.upcomingCamps,
      icon: <EventAvailableIcon sx={{ fontSize: 40 }} />,
      color: '#2e7d32',
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      trend: '+8%'
    },
    {
      title: 'Total Registrations',
      value: stats.totalRegistrations,
      icon: <PeopleIcon sx={{ fontSize: 40 }} />,
      color: '#ed6c02',
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      trend: '+23%'
    },
    {
      title: "Today's Registrations",
      value: stats.todayRegistrations,
      icon: <PersonAddIcon sx={{ fontSize: 40 }} />,
      color: '#9c27b0',
      gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      trend: '+15%'
    },
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: <GroupIcon sx={{ fontSize: 40 }} />,
      color: '#0288d1',
      gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      trend: '+5%'
    }
  ];

  const actionCards = [
    {
      title: 'Manage Camps',
      description: 'View, edit and organize medical camps',
      icon: <CampIcon sx={{ fontSize: 50 }} />,
      onClick: () => navigate('/camps'),
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    },
    {
      title: 'Create New Camp',
      description: 'Set up a new medical camp event',
      icon: <AddIcon sx={{ fontSize: 50 }} />,
      onClick: () => navigate('/camps/create'),
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    },
    {
      title: 'View Registrations',
      description: 'Access all patient registrations',
      icon: <PeopleIcon sx={{ fontSize: 50 }} />,
      onClick: () => navigate('/registrations'),
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    },
    {
      title: 'User Management',
      description: 'Manage system users and permissions',
      icon: <ManageAccountsIcon sx={{ fontSize: 50 }} />,
      onClick: () => navigate('/admin/users'),
      gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    },
  ];

  // Add Delete Manager after User Management only for admins
  if (isAdmin) {
    actionCards.push({
      title: 'Delete Manager',
      description: 'Central hub to delete camps, registrations or users',
      icon: <DeleteSweepIcon sx={{ fontSize: 50 }} />,
      onClick: () => navigate('/admin/delete-manager'),
      gradient: 'linear-gradient(135deg, #e74c3c 0%, #c0392b 100%)',
    });
  }

  if (loading) {
    return (
      <Box sx={{ width: '100%', mt: 4 }}>
        <LinearProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      py: 4
    }}>
      <Container maxWidth="xl">
        {/* Header */}
        <Fade in timeout={800}>
          <Paper 
            elevation={0}
            sx={{ 
              p: 4, 
              mb: 4, 
              borderRadius: 4,
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(10px)'
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar 
                sx={{ 
                  width: 70, 
                  height: 70,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                }}
              >
                <BarChartIcon sx={{ fontSize: 40 }} />
              </Avatar>
              <Box>
                <Typography 
                  variant="h3" 
                  sx={{ 
                    fontWeight: 700,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  Admin Dashboard
                </Typography>
                <Typography variant="h6" color="text.secondary">
                  Welcome back! Here's what's happening today.
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Fade>

        {/* Statistics Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {statsCards.map((card, index) => (
            <Grow in timeout={800 + index * 200} key={card.title}>
              <Grid item xs={12} sm={6} md={4} lg={2.4}>
                <Card
                  elevation={0}
                  sx={{
                    height: '100%',
                    borderRadius: 4,
                    background: card.gradient,
                    color: 'white',
                    position: 'relative',
                    overflow: 'hidden',
                    transition: 'all 0.3s ease-in-out',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: `0 12px 24px ${alpha(card.color, 0.4)}`,
                    },
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      right: 0,
                      width: '100px',
                      height: '100px',
                      background: 'rgba(255, 255, 255, 0.1)',
                      borderRadius: '50%',
                      transform: 'translate(30%, -30%)',
                    }
                  }}
                >
                  <CardContent sx={{ position: 'relative', zIndex: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Avatar 
                        sx={{ 
                          bgcolor: 'rgba(255, 255, 255, 0.2)',
                          width: 56,
                          height: 56,
                        }}
                      >
                        {card.icon}
                      </Avatar>
                      <Box
                        sx={{
                          bgcolor: 'rgba(255, 255, 255, 0.2)',
                          px: 1.5,
                          py: 0.5,
                          borderRadius: 2,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.5
                        }}
                      >
                        <TrendingUpIcon sx={{ fontSize: 16 }} />
                        <Typography variant="caption" fontWeight={600}>
                          {card.trend}
                        </Typography>
                      </Box>
                    </Box>
                    <Typography variant="h3" fontWeight={700} gutterBottom sx={{ lineHeight: 1.2 }}>
                      {card.value}
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.9, fontWeight: 500 }}>
                      {card.title}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grow>
          ))}
        </Grid>

        {/* Action Cards */}
        <Typography 
          variant="h4" 
          sx={{ 
            mb: 3, 
            color: 'white', 
            fontWeight: 700,
            textShadow: '2px 2px 4px rgba(0,0,0,0.2)'
          }}
        >
          Quick Actions
        </Typography>
        <Grid container spacing={3} sx={{ flexWrap: { md: 'nowrap' } }}>
          {actionCards.map((card, index) => (
            <Grow in timeout={1000 + index * 200} key={card.title}>
              <Grid item xs={12} sm={6} md="auto" sx={{ flex: { md: '1 1 0' }, minWidth: { md: 0 } }}>
                <Card
                  elevation={0}
                  onClick={card.onClick}
                  sx={{
                    height: '100%',
                    borderRadius: 4,
                    cursor: 'pointer',
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(10px)',
                    transition: 'all 0.3s ease-in-out',
                    '&:hover': {
                      transform: 'translateY(-8px) scale(1.02)',
                      boxShadow: '0 16px 32px rgba(0,0,0,0.15)',
                    }
                  }}
                >
                  <CardContent sx={{ p: 3, textAlign: 'center' }}>
                    <Box
                      sx={{
                        width: 80,
                        height: 80,
                        borderRadius: 3,
                        background: card.gradient,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mb: 2,
                        mx: 'auto',
                        color: 'white',
                      }}
                    >
                      {card.icon}
                    </Box>
                    <Typography variant="h5" fontWeight={700} gutterBottom>
                      {card.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {card.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grow>
          ))}
        </Grid>
      </Container>

      {/* Delete Camp Dialog */}
      <Dialog
        open={deleteCampDialog.open}
        onClose={() => setDeleteCampDialog({ open: false, camps: [] })}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
          Delete Camps
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          {deleteSuccess && (
            <Box sx={{ mb: 2, p: 2, background: alpha('#4caf50', 0.1), borderRadius: 2, color: '#4caf50' }}>
              {deleteSuccess}
            </Box>
          )}
          {deleteError && (
            <Box sx={{ mb: 2, p: 2, background: alpha('#f44336', 0.1), borderRadius: 2, color: '#f44336' }}>
              {deleteError}
            </Box>
          )}
          <Typography variant="body1" sx={{ mb: 2 }}>
            Select camps to delete. Warning: This will also delete all registrations associated with the camp.
          </Typography>
          <List>
            {deleteCampDialog.camps.map((camp) => (
              <ListItem
                key={camp.camp_id}
                sx={{
                  border: '1px solid',
                  borderColor: alpha('#667eea', 0.2),
                  borderRadius: 2,
                  mb: 1,
                  '&:hover': { background: alpha('#667eea', 0.05) }
                }}
              >
                <ListItemText
                  primary={camp.camp_name}
                  secondary={`${camp.area}, ${camp.district} - ${new Date(camp.camp_date).toLocaleDateString()}`}
                />
                <Tooltip title="Delete this camp">
                  <IconButton
                    edge="end"
                    color="error"
                    onClick={() => {
                      if (window.confirm(`Are you sure you want to delete "${camp.camp_name}"? This will also delete all associated registrations.`)) {
                        handleDeleteCamp(camp.camp_id);
                      }
                    }}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Tooltip>
              </ListItem>
            ))}
          </List>
          {deleteCampDialog.camps.length === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
              No camps available to delete.
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDeleteCampDialog({ open: false, camps: [] })}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Registration Dialog */}
      <Dialog
        open={deleteRegistrationDialog.open}
        onClose={() => setDeleteRegistrationDialog({ open: false, registrations: [] })}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', color: 'white' }}>
          Delete Registrations
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          {deleteSuccess && (
            <Box sx={{ mb: 2, p: 2, background: alpha('#4caf50', 0.1), borderRadius: 2, color: '#4caf50' }}>
              {deleteSuccess}
            </Box>
          )}
          {deleteError && (
            <Box sx={{ mb: 2, p: 2, background: alpha('#f44336', 0.1), borderRadius: 2, color: '#f44336' }}>
              {deleteError}
            </Box>
          )}
          <Typography variant="body1" sx={{ mb: 2 }}>
            Select registrations to delete.
          </Typography>
          <List sx={{ maxHeight: 400, overflow: 'auto' }}>
            {deleteRegistrationDialog.registrations.map((reg) => (
              <ListItem
                key={reg.registration_id}
                sx={{
                  border: '1px solid',
                  borderColor: alpha('#4facfe', 0.2),
                  borderRadius: 2,
                  mb: 1,
                  '&:hover': { background: alpha('#4facfe', 0.05) }
                }}
              >
                <ListItemText
                  primary={`${reg.first_name} ${reg.last_name}`}
                  secondary={`OPD: ${reg.opd_number || 'N/A'} | Mobile: ${reg.mobile} | Camp: ${reg.camp_name || 'Unknown'}`}
                />
                <Tooltip title="Delete this registration">
                  <IconButton
                    edge="end"
                    color="error"
                    onClick={() => {
                      if (window.confirm(`Are you sure you want to delete registration for "${reg.first_name} ${reg.last_name}"?`)) {
                        handleDeleteRegistration(reg.registration_id);
                      }
                    }}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Tooltip>
              </ListItem>
            ))}
          </List>
          {deleteRegistrationDialog.registrations.length === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
              No registrations available to delete.
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDeleteRegistrationDialog({ open: false, registrations: [] })}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Manager Dialog */}
      <Dialog
        open={deleteManagerDialog}
        onClose={() => setDeleteManagerDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ background: 'linear-gradient(135deg, #e74c3c 0%, #c0392b 100%)', color: 'white' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <DeleteSweepIcon />
            <Typography variant="h6">Delete Manager</Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ mt: 3 }}>
          <Typography variant="body1" sx={{ mb: 3, color: 'text.secondary' }}>
            Choose what you want to delete:
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Card
                elevation={0}
                onClick={() => {
                  setDeleteManagerDialog(false);
                  setDeleteCampDialog({ open: true, camps });
                }}
                sx={{
                  cursor: 'pointer',
                  border: '2px solid',
                  borderColor: alpha('#667eea', 0.3),
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    borderColor: '#667eea',
                    background: alpha('#667eea', 0.05),
                    transform: 'translateX(8px)',
                  }
                }}
              >
                <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box
                    sx={{
                      width: 50,
                      height: 50,
                      borderRadius: 2,
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                    }}
                  >
                    <CampIcon />
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h6" fontWeight={600}>
                      Delete Camps
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Remove cancelled or outdated camps ({camps.length} available)
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12}>
              <Card
                elevation={0}
                onClick={() => {
                  setDeleteManagerDialog(false);
                  setDeleteRegistrationDialog({ open: true, registrations });
                }}
                sx={{
                  cursor: 'pointer',
                  border: '2px solid',
                  borderColor: alpha('#4facfe', 0.3),
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    borderColor: '#4facfe',
                    background: alpha('#4facfe', 0.05),
                    transform: 'translateX(8px)',
                  }
                }}
              >
                <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box
                    sx={{
                      width: 50,
                      height: 50,
                      borderRadius: 2,
                      background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                    }}
                  >
                    <PeopleIcon />
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h6" fontWeight={600}>
                      Delete Registrations
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Remove invalid or duplicate registrations ({registrations.length} available)
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12}>
              <Card
                elevation={0}
                onClick={() => {
                  setDeleteManagerDialog(false);
                  navigate('/admin/users');
                }}
                sx={{
                  cursor: 'pointer',
                  border: '2px solid',
                  borderColor: alpha('#43e97b', 0.3),
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    borderColor: '#43e97b',
                    background: alpha('#43e97b', 0.05),
                    transform: 'translateX(8px)',
                  }
                }}
              >
                <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box
                    sx={{
                      width: 50,
                      height: 50,
                      borderRadius: 2,
                      background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                    }}
                  >
                    <ManageAccountsIcon />
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h6" fontWeight={600}>
                      Manage Users
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      View and manage system users
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDeleteManagerDialog(false)} variant="outlined">
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default AdminDashboard;
