import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Alert,
  List,
  ListItem,
  ListItemText,
  Divider,
  Paper,
  Grid,
  MenuItem,
  IconButton,
  CircularProgress,
  InputAdornment,
  alpha,
  Chip,
  Grow,
  Slide,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import GroupsIcon from '@mui/icons-material/Groups';
import LockResetIcon from '@mui/icons-material/LockReset';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router-dom';
import axios from '../utils/axios';

function UserManagement() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ username: '', mobile: '', password: '', role_id: '', email: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [resetPasswordDialog, setResetPasswordDialog] = useState({ open: false, userId: null, username: '' });
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [editDialog, setEditDialog] = useState({ open: false, user: null });
  const [editForm, setEditForm] = useState({ username: '', mobile: '', email: '', role_id: '' });

  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/users');
      setUsers(res.data || []);
    } catch (err) {
      setError('Failed to fetch users');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      setRolesLoading(true);
      const res = await axios.get('/users/roles');
      setRoles(res.data || []);
    } catch (err) {
      setError('Failed to fetch roles');
      console.error(err);
    } finally {
      setRolesLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: name === 'role_id' ? String(value) : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      await axios.post('/users', form);
      setSuccess('User created successfully!');
      setForm({ username: '', mobile: '', password: '', role_id: '', email: '' });
      fetchUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating user');
      setTimeout(() => setError(''), 5000);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (userId, username) => {
    setResetPasswordDialog({ open: true, userId, username });
    setNewPassword('');
    setConfirmPassword('');
    setAdminPassword('');
  };

  const handleResetPasswordSubmit = async () => {
    const { userId, username } = resetPasswordDialog;
    
    if (!adminPassword) {
      setError('Admin password is required for verification');
      setTimeout(() => setError(''), 5000);
      return;
    }
    if (!newPassword) {
      setError('New password is required');
      setTimeout(() => setError(''), 5000);
      return;
    }
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long');
      setTimeout(() => setError(''), 5000);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      setTimeout(() => setError(''), 5000);
      return;
    }
    
    setResetting(true);
    try {
      await axios.put(`/users/${userId}/reset-password`, { 
        password: newPassword,
        adminPassword: adminPassword 
      });
      setSuccess(`Password reset successfully for ${username}!`);
      setResetPasswordDialog({ open: false, userId: null, username: '' });
      setNewPassword('');
      setConfirmPassword('');
      setAdminPassword('');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error resetting password');
      setTimeout(() => setError(''), 5000);
    } finally {
      setResetting(false);
    }
  };

  const handleCloseResetDialog = () => {
    setResetPasswordDialog({ open: false, userId: null, username: '' });
    setNewPassword('');
    setConfirmPassword('');
    setAdminPassword('');
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setShowAdminPassword(false);
  };

  const handleEditUser = (user) => {
    setEditForm({
      username: user.username,
      mobile: user.mobile,
      email: user.email || '',
      role_id: String(user.role_id)
    });
    setEditDialog({ open: true, user });
  };

  const handleEditFormChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({ ...prev, [name]: name === 'role_id' ? String(value) : value }));
  };

  const handleEditSubmit = async () => {
    const { user } = editDialog;
    if (!user) return;

    setEditing(true);
    try {
      await axios.put(`/users/${user.user_id}`, editForm);
      setSuccess(`User ${editForm.username} updated successfully!`);
      setEditDialog({ open: false, user: null });
      fetchUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error updating user');
      setTimeout(() => setError(''), 5000);
    } finally {
      setEditing(false);
    }
  };

  const handleCloseEditDialog = () => {
    setEditDialog({ open: false, user: null });
    setEditForm({ username: '', mobile: '', email: '', role_id: '' });
  };

  const getRoleBadgeColor = (roleName) => {
    switch(roleName?.toLowerCase()) {
      case 'admin':
        return 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)';
      case 'doctor':
        return 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)';
      case 'user':
        return 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)';
      default:
        return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
    }
  };

  // Filter users based on search query
  const filteredUsers = users.filter(user => {
    const query = searchQuery.toLowerCase();
    const roleName = roles.find(r => r.role_id === Number(user.role_id))?.role_name || '';
    return (
      user.username?.toLowerCase().includes(query) ||
      user.mobile?.includes(query) ||
      user.email?.toLowerCase().includes(query) ||
      roleName.toLowerCase().includes(query)
    );
  });

  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      py: 5,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-start',
    }}>
      <Box sx={{ maxWidth: '1600px', width: '100%', mx: 'auto', px: { xs: 2, sm: 3, md: 4 } }}>
        {/* Header */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, md: 4 },
            mb: 4,
            borderRadius: 3,
            background: 'rgba(255, 255, 255, 0.98)',
            backdropFilter: 'blur(20px)',
            boxShadow: `0 8px 32px ${alpha('#000', 0.1)}`,
          }}
        >
          <Box sx={{ mb: 2 }}>
            <Button
              variant="text"
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate(-1)}
              sx={{
                color: '#667eea',
                fontWeight: 600,
                '&:hover': {
                  background: 'rgba(102, 126, 234, 0.1)',
                }
              }}
            >
              Back
            </Button>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 3 }}>
            <Box sx={{ flex: 1, minWidth: 250 }}>
              <Typography 
                variant="h4" 
                sx={{ 
                  fontWeight: 700,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  mb: 0.5,
                  fontSize: { xs: '1.75rem', md: '2.125rem' },
                }}
              >
                USER MANAGEMENT
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.9rem' }}>
                Create and manage system users and their permissions
              </Typography>
            </Box>
            <Chip 
              icon={<GroupsIcon />}
              label={`${users.length} ${users.length === 1 ? 'User' : 'Users'}`}
              sx={{ 
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: '#fff',
                fontWeight: 600,
                fontSize: '0.95rem',
                height: 40,
                px: 2,
                '& .MuiChip-icon': { color: '#fff', fontSize: '1.3rem' },
                '& .MuiChip-label': { px: 1 }
              }}
            />
          </Box>

          {/* Global Alerts */}
          {error && (
            <Alert 
              severity="error" 
              onClose={() => setError('')}
              sx={{ 
                mt: 2,
                borderRadius: 2,
                background: alpha('#f44336', 0.1),
                border: `1px solid ${alpha('#f44336', 0.3)}`,
              }}
            >
              {error}
            </Alert>
          )}

          {success && (
            <Alert 
              severity="success" 
              onClose={() => setSuccess('')}
              sx={{ 
                mt: 2,
                borderRadius: 2,
                background: alpha('#4caf50', 0.1),
                border: `1px solid ${alpha('#4caf50', 0.3)}`,
              }}
            >
              {success}
            </Alert>
          )}
        </Paper>

        <Grid container spacing={4}>
          {/* Create User Form - Full Width Landscape */}
          <Grid item xs={12}>
            <Paper 
              elevation={0}
              sx={{ 
                p: { xs: 3, md: 4 },
                borderRadius: 3,
                background: 'rgba(255, 255, 255, 0.98)',
                backdropFilter: 'blur(20px)',
                boxShadow: `0 8px 32px ${alpha('#000', 0.1)}`,
              }}
            >
              <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box 
                  sx={{ 
                    display: 'inline-flex',
                    p: 2,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    boxShadow: `0 4px 12px ${alpha('#667eea', 0.3)}`,
                  }}
                >
                  <PersonAddIcon sx={{ fontSize: 32, color: '#fff' }} />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography 
                    variant="h6" 
                    sx={{ 
                      fontWeight: 700,
                      color: '#667eea',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      fontSize: '1.1rem',
                    }}
                  >
                    Create New User
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                    Add a new user to the system
                  </Typography>
                </Box>
              </Box>

              <Divider sx={{ mb: 3 }} />

              <form onSubmit={handleSubmit} autoComplete="off">
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6} md={4} lg={2.4}>
                    <TextField
                      label="Username"
                      name="username"
                      value={form.username}
                      onChange={handleChange}
                      fullWidth
                      required
                      autoComplete="off"
                      placeholder="Enter username"
                      sx={{
                        '& .MuiInputBase-root': {
                          height: 56,
                        },
                        '& .MuiOutlinedInput-root': {
                          background: alpha('#fff', 0.5),
                          backdropFilter: 'blur(10px)',
                          borderRadius: 2,
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            background: alpha('#667eea', 0.05),
                            transform: 'translateY(-2px)',
                            boxShadow: `0 4px 12px ${alpha('#667eea', 0.15)}`,
                            '& fieldset': { borderColor: '#667eea', borderWidth: '2px' }
                          },
                          '&.Mui-focused': {
                            background: alpha('#fff', 0.8),
                            transform: 'translateY(-2px)',
                            boxShadow: `0 4px 12px ${alpha('#667eea', 0.2)}`,
                            '& fieldset': { borderColor: '#667eea', borderWidth: '2px' }
                          }
                        }
                      }}
                    />
                  </Grid>

                  <Grid item xs={12} sm={6} md={4} lg={2.4}>
                    <TextField
                      label="Mobile Number"
                      name="mobile"
                      value={form.mobile}
                      onChange={handleChange}
                      fullWidth
                      required
                      autoComplete="off"
                      placeholder="Enter 10-digit mobile"
                      inputProps={{ maxLength: 10 }}
                      sx={{
                        '& .MuiInputBase-root': {
                          height: 56,
                        },
                        '& .MuiOutlinedInput-root': {
                          background: alpha('#fff', 0.5),
                          backdropFilter: 'blur(10px)',
                          borderRadius: 2,
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            background: alpha('#667eea', 0.05),
                            transform: 'translateY(-2px)',
                            boxShadow: `0 4px 12px ${alpha('#667eea', 0.15)}`,
                            '& fieldset': { borderColor: '#667eea', borderWidth: '2px' }
                          },
                          '&.Mui-focused': {
                            background: alpha('#fff', 0.8),
                            transform: 'translateY(-2px)',
                            boxShadow: `0 4px 12px ${alpha('#667eea', 0.2)}`,
                            '& fieldset': { borderColor: '#667eea', borderWidth: '2px' }
                          }
                        }
                      }}
                    />
                  </Grid>

                  <Grid item xs={12} sm={6} md={4} lg={2.4}>
                    <TextField
                      label="Email Address"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      fullWidth
                      type="email"
                      autoComplete="off"
                      placeholder="user@example.com"
                      sx={{
                        '& .MuiInputBase-root': {
                          height: 56,
                        },
                        '& .MuiOutlinedInput-root': {
                          background: alpha('#fff', 0.5),
                          backdropFilter: 'blur(10px)',
                          borderRadius: 2,
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            background: alpha('#667eea', 0.05),
                            transform: 'translateY(-2px)',
                            boxShadow: `0 4px 12px ${alpha('#667eea', 0.15)}`,
                            '& fieldset': { borderColor: '#667eea', borderWidth: '2px' }
                          },
                          '&.Mui-focused': {
                            background: alpha('#fff', 0.8),
                            transform: 'translateY(-2px)',
                            boxShadow: `0 4px 12px ${alpha('#667eea', 0.2)}`,
                            '& fieldset': { borderColor: '#667eea', borderWidth: '2px' }
                          }
                        }
                      }}
                    />
                  </Grid>

                  <Grid item xs={12} sm={6} md={4} lg={2.4}>
                    <TextField
                      label="Password"
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      type={showPassword ? 'text' : 'password'}
                      fullWidth
                      required
                      autoComplete="new-password"
                      placeholder="Enter secure password"
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton 
                              onClick={() => setShowPassword(!showPassword)} 
                              edge="end" 
                              tabIndex={-1}
                              sx={{
                                transition: 'all 0.3s ease',
                                '&:hover': { 
                                  transform: 'scale(1.1)',
                                  color: '#667eea'
                                }
                              }}
                            >
                              {showPassword ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        )
                      }}
                      sx={{
                        '& .MuiInputBase-root': {
                          height: 56,
                        },
                        '& .MuiOutlinedInput-root': {
                          background: alpha('#fff', 0.5),
                          backdropFilter: 'blur(10px)',
                          borderRadius: 2,
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            background: alpha('#667eea', 0.05),
                            transform: 'translateY(-2px)',
                            boxShadow: `0 4px 12px ${alpha('#667eea', 0.15)}`,
                            '& fieldset': { borderColor: '#667eea', borderWidth: '2px' }
                          },
                          '&.Mui-focused': {
                            background: alpha('#fff', 0.8),
                            transform: 'translateY(-2px)',
                            boxShadow: `0 4px 12px ${alpha('#667eea', 0.2)}`,
                            '& fieldset': { borderColor: '#667eea', borderWidth: '2px' }
                          }
                        }
                      }}
                    />
                  </Grid>

                  <Grid item xs={12} sm={6} md={4} lg={2.4}>
                    <TextField
                      select
                      label="User Role"
                      name="role_id"
                      value={form.role_id}
                      onChange={handleChange}
                      fullWidth
                      required
                      SelectProps={{
                        displayEmpty: true,
                        renderValue: (selected) => {
                          if (!selected) return <em style={{ color: '#999' }}>Select role</em>;
                          return roles.find(r => String(r.role_id) === String(selected))?.role_name || '';
                        }
                      }}
                      sx={{
                        '& .MuiInputBase-root': {
                          height: 56,
                        },
                        '& .MuiOutlinedInput-root': {
                          background: alpha('#fff', 0.5),
                          backdropFilter: 'blur(10px)',
                          borderRadius: 2,
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            background: alpha('#667eea', 0.05),
                            transform: 'translateY(-2px)',
                            boxShadow: `0 4px 12px ${alpha('#667eea', 0.15)}`,
                            '& fieldset': { borderColor: '#667eea', borderWidth: '2px' }
                          },
                          '&.Mui-focused': {
                            background: alpha('#fff', 0.8),
                            transform: 'translateY(-2px)',
                            boxShadow: `0 4px 12px ${alpha('#667eea', 0.2)}`,
                            '& fieldset': { borderColor: '#667eea', borderWidth: '2px' }
                          }
                        }
                      }}
                    >
                    {roles.map(role => (
                      <MenuItem key={role.role_id} value={String(role.role_id)}>
                        {role.role_name}
                      </MenuItem>
                    ))}
                  </TextField>
                  </Grid>

                  <Grid item xs={12}>
                    <Button 
                      type="submit" 
                      variant="contained" 
                      fullWidth 
                      size="large"
                      disabled={submitting}
                      startIcon={submitting ? <CircularProgress size={20} color="inherit" /> : <PersonAddIcon />}
                      sx={{ 
                        py: 1.5,
                        borderRadius: 2,
                        fontSize: '1rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        boxShadow: `0 4px 12px ${alpha('#667eea', 0.3)}`,
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                          transform: 'translateY(-2px)',
                          boxShadow: `0 6px 16px ${alpha('#667eea', 0.4)}`,
                        }
                      }}
                    >
                      {submitting ? 'Creating...' : 'Create User'}
                    </Button>
                  </Grid>
                </Grid>
              </form>
            </Paper>
          </Grid>

          {/* User List */}
          <Grid item xs={12}>
            <Paper 
              elevation={0}
              sx={{ 
                p: { xs: 3, md: 4 },
                borderRadius: 3,
                background: 'rgba(255, 255, 255, 0.98)',
                backdropFilter: 'blur(20px)',
                boxShadow: `0 8px 32px ${alpha('#000', 0.1)}`,
              }}
            >
              <Box sx={{ mb: 4 }}>
                <Typography 
                  variant="h6" 
                  sx={{ 
                    fontWeight: 700,
                    color: '#764ba2',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    mb: 1,
                    fontSize: '1.1rem',
                  }}
                >
                  Registered Users
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem', mb: 3 }}>
                  View and manage all system users
                </Typography>

                {/* Search Bar */}
                <TextField
                  fullWidth
                  placeholder="Search by username, mobile, email, or role..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoComplete="off"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ color: '#667eea' }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    '& .MuiInputBase-root': {
                      height: 35,
                    },
                    '& .MuiOutlinedInput-root': {
                      background: alpha('#fff', 0.8),
                      backdropFilter: 'blur(10px)',
                      borderRadius: 2,
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        background: alpha('#667eea', 0.05),
                        '& fieldset': { borderColor: '#667eea', borderWidth: '2px' }
                      },
                      '&.Mui-focused': {
                        background: alpha('#fff', 0.9),
                        transform: 'translateY(-2px)',
                        boxShadow: `0 4px 12px ${alpha('#667eea', 0.2)}`,
                        '& fieldset': { borderColor: '#667eea', borderWidth: '2px' }
                      }
                    }
                  }}
                />
              </Box>

              <Divider sx={{ mb: 4 }} />

              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
                  <CircularProgress size={60} sx={{ color: '#667eea' }} />
                </Box>
              ) : (
                <Grid container spacing={3} sx={{ mx: 0 }}>
                  {filteredUsers.map((user, index) => {
                    const roleName = roles.find(r => r.role_id === Number(user.role_id))?.role_name || 'Unknown';
                    return (
                      <Grid item xs={12} md={6} xl={4} key={user.user_id}>
                        <Slide direction="up" in={true} timeout={400 + index * 100}>
                          <Grow in={true} timeout={500 + index * 100}>
                            <Paper
                              elevation={0}
                              sx={{
                                p: { xs: 2.5, md: 3 },
                                borderRadius: 2.5,
                                background: alpha('#fff', 0.5),
                                backdropFilter: 'blur(10px)',
                                border: `1px solid ${alpha('#667eea', 0.1)}`,
                                height: '100%',
                                display: 'flex',
                                flexDirection: 'column',
                                transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
                                '&:hover': {
                                  transform: 'translateY(-8px) scale(1.02)',
                                  boxShadow: `0 12px 32px ${alpha('#667eea', 0.3)}`,
                                  border: `1px solid ${alpha('#667eea', 0.4)}`,
                                }
                              }}
                            >
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', flex: 1 }}>
                                <Typography variant="h6" sx={{ fontWeight: 700, color: '#1a1a2e', fontSize: '1.05rem' }}>
                                  {user.username}
                                </Typography>
                                <Chip 
                                  label={roleName}
                                  size="small"
                                  sx={{ 
                                    background: getRoleBadgeColor(roleName),
                                    color: '#fff',
                                    fontWeight: 600,
                                    fontSize: '0.7rem',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px',
                                    height: 24,
                                  }}
                                />
                              </Box>
                              <Box sx={{ display: 'flex', gap: 1 }}>
                                <Tooltip title="Edit User" arrow>
                                  <IconButton 
                                    size="small"
                                    onClick={() => handleEditUser(user)}
                                    sx={{
                                      transition: 'all 0.3s ease',
                                      border: `2px solid ${alpha('#2196f3', 0.2)}`,
                                      width: 40,
                                      height: 40,
                                      color: '#2196f3',
                                      flexShrink: 0,
                                      '&:hover': {
                                        transform: 'scale(1.1) rotate(-10deg)',
                                        background: alpha('#2196f3', 0.1),
                                        borderColor: '#2196f3',
                                      }
                                    }}
                                  >
                                    <EditIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Reset Password" arrow>
                                  <IconButton 
                                    size="small"
                                    onClick={() => handleResetPassword(user.user_id, user.username)}
                                    sx={{
                                      transition: 'all 0.3s ease',
                                      border: `2px solid ${alpha('#ff9800', 0.2)}`,
                                      width: 40,
                                      height: 40,
                                      color: '#ff9800',
                                      flexShrink: 0,
                                      '&:hover': {
                                        transform: 'scale(1.1) rotate(-10deg)',
                                        background: alpha('#ff9800', 0.1),
                                        borderColor: '#ff9800',
                                      }
                                    }}
                                  >
                                    <LockResetIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              </Box>
                            </Box>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                              <Box sx={{ 
                                p: 1.5,
                                borderRadius: 1.5,
                                background: alpha('#667eea', 0.05),
                                border: `1px solid ${alpha('#667eea', 0.1)}`,
                              }}>
                                <Typography variant="caption" sx={{ fontWeight: 600, color: '#667eea', textTransform: 'uppercase', fontSize: '0.65rem', letterSpacing: '0.5px' }}>
                                  Mobile Number
                                </Typography>
                                <Typography variant="body2" sx={{ fontWeight: 500, color: '#1a1a2e', mt: 0.3, fontSize: '0.9rem' }}>
                                  +91 {user.mobile}
                                </Typography>
                              </Box>
                              <Box sx={{ 
                                p: 1.5,
                                borderRadius: 1.5,
                                background: alpha('#764ba2', 0.05),
                                border: `1px solid ${alpha('#764ba2', 0.1)}`,
                              }}>
                                <Typography variant="caption" sx={{ fontWeight: 600, color: '#764ba2', textTransform: 'uppercase', fontSize: '0.65rem', letterSpacing: '0.5px' }}>
                                  Email Address
                                </Typography>
                                <Typography 
                                  variant="body2" 
                                  sx={{ 
                                    fontWeight: 500, 
                                    color: user.email ? '#1a1a2e' : '#999',
                                    mt: 0.3,
                                    wordBreak: 'break-all',
                                    fontSize: '0.9rem',
                                  }}
                                >
                                  {user.email || 'Not provided'}
                                </Typography>
                              </Box>
                            </Box>
                            </Paper>
                          </Grow>
                        </Slide>
                      </Grid>
                    );
                  })}
                </Grid>
              )}

              {!loading && filteredUsers.length === 0 && users.length > 0 && (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <SearchIcon sx={{ fontSize: 80, color: alpha('#667eea', 0.3), mb: 2 }} />
                  <Typography variant="h6" sx={{ fontWeight: 600, color: '#667eea', mb: 1 }}>
                    No Users Found
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    No users match your search criteria. Try a different search term.
                  </Typography>
                </Box>
              )}

              {!loading && users.length === 0 && (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <GroupsIcon sx={{ fontSize: 80, color: alpha('#667eea', 0.3), mb: 2 }} />
                  <Typography variant="h6" sx={{ fontWeight: 600, color: '#667eea', mb: 1 }}>
                    No Users Found
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Create your first user using the form above
                  </Typography>
                </Box>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Box>

      {/* Reset Password Dialog */}
      <Dialog 
        open={resetPasswordDialog.open} 
        onClose={handleCloseResetDialog}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.98) 100%)',
            backdropFilter: 'blur(20px)',
            boxShadow: `0 16px 48px ${alpha('#667eea', 0.25)}`,
          }
        }}
      >
        <DialogTitle sx={{ 
          pb: 2,
          borderBottom: `2px solid ${alpha('#667eea', 0.1)}`,
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ 
              p: 1.5,
              borderRadius: 2,
              background: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <LockResetIcon sx={{ color: '#fff', fontSize: '1.5rem' }} />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#1a1a2e' }}>
                Reset Password
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                For <strong>{resetPasswordDialog.username}</strong>
              </Typography>
            </Box>
          </Box>
        </DialogTitle>
        
        <DialogContent sx={{ pt: 4, pb: 2 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 2 }}>
            <TextField
              autoFocus
              label="Your Admin Password"
              type={showAdminPassword ? 'text' : 'password'}
              fullWidth
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              placeholder="Enter your password to verify"
              autoComplete="off"
              inputProps={{
                form: {
                  autoComplete: 'off',
                },
              }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowAdminPassword(!showAdminPassword)}
                      edge="end"
                      size="small"
                    >
                      {showAdminPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  background: alpha('#fff', 0.8),
                  backdropFilter: 'blur(10px)',
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    background: alpha('#667eea', 0.05),
                    '& fieldset': { borderColor: '#667eea', borderWidth: '2px' }
                  },
                  '&.Mui-focused': {
                    background: alpha('#fff', 0.9),
                    '& fieldset': { borderColor: '#667eea', borderWidth: '2px' }
                  }
                }
              }}
            />
            
            <Divider sx={{ my: 1 }} />
            
            <TextField
              label="New Password"
              type={showNewPassword ? 'text' : 'password'}
              fullWidth
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password (min 6 characters)"
              autoComplete="new-password"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      edge="end"
                      size="small"
                    >
                      {showNewPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  background: alpha('#fff', 0.8),
                  backdropFilter: 'blur(10px)',
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    background: alpha('#ff9800', 0.05),
                    '& fieldset': { borderColor: '#ff9800', borderWidth: '2px' }
                  },
                  '&.Mui-focused': {
                    background: alpha('#fff', 0.9),
                    '& fieldset': { borderColor: '#ff9800', borderWidth: '2px' }
                  }
                }
              }}
            />
            
            <TextField
              label="Confirm Password"
              type={showConfirmPassword ? 'text' : 'password'}
              fullWidth
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password to confirm"
              error={confirmPassword && newPassword !== confirmPassword}
              helperText={confirmPassword && newPassword !== confirmPassword ? 'Passwords do not match' : ''}
              autoComplete="new-password"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      edge="end"
                      size="small"
                    >
                      {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  background: alpha('#fff', 0.8),
                  backdropFilter: 'blur(10px)',
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    background: alpha('#ff9800', 0.05),
                    '& fieldset': { borderColor: '#ff9800', borderWidth: '2px' }
                  },
                  '&.Mui-focused': {
                    background: alpha('#fff', 0.9),
                    '& fieldset': { borderColor: '#ff9800', borderWidth: '2px' }
                  }
                }
              }}
            />
          </Box>
          <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block', fontSize: '0.75rem' }}>
            Password must be at least 6 characters long and both fields must match
          </Typography>
        </DialogContent>
        
        <DialogActions sx={{ 
          p: 3, 
          pt: 2,
          gap: 2,
          borderTop: `2px solid ${alpha('#667eea', 0.1)}`,
        }}>
          <Button 
            onClick={handleCloseResetDialog}
            variant="outlined"
            sx={{ 
              borderRadius: 2,
              px: 3,
              borderColor: alpha('#667eea', 0.3),
              color: '#667eea',
              '&:hover': {
                borderColor: '#667eea',
                background: alpha('#667eea', 0.05),
              }
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleResetPasswordSubmit}
            variant="contained"
            disabled={resetting}
            startIcon={resetting ? <CircularProgress size={20} color="inherit" /> : null}
            sx={{ 
              borderRadius: 2,
              px: 4,
              background: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)',
              boxShadow: `0 4px 12px ${alpha('#ff9800', 0.3)}`,
              '&:hover': {
                background: 'linear-gradient(135deg, #f57c00 0%, #ff9800 100%)',
                boxShadow: `0 6px 16px ${alpha('#ff9800', 0.4)}`,
              }
            }}
          >
            {resetting ? 'Resetting...' : 'Reset Password'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog 
        open={editDialog.open} 
        onClose={handleCloseEditDialog}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.98) 100%)',
            backdropFilter: 'blur(20px)',
            boxShadow: `0 16px 48px ${alpha('#2196f3', 0.25)}`,
          }
        }}
      >
        <DialogTitle sx={{ 
          pb: 2,
          borderBottom: `2px solid ${alpha('#2196f3', 0.1)}`,
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ 
              p: 1.5,
              borderRadius: 2,
              background: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <EditIcon sx={{ color: '#fff', fontSize: '1.5rem' }} />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#1a1a2e' }}>
                Edit User
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                Update user information
              </Typography>
            </Box>
          </Box>
        </DialogTitle>
        
        <DialogContent sx={{ pt: 3, pb: 2 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <TextField
              label="Username"
              name="username"
              value={editForm.username}
              onChange={handleEditFormChange}
              fullWidth
              required
              sx={{
                '& .MuiOutlinedInput-root': {
                  background: alpha('#fff', 0.8),
                  backdropFilter: 'blur(10px)',
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    background: alpha('#2196f3', 0.05),
                    '& fieldset': { borderColor: '#2196f3', borderWidth: '2px' }
                  },
                  '&.Mui-focused': {
                    background: alpha('#fff', 0.9),
                    '& fieldset': { borderColor: '#2196f3', borderWidth: '2px' }
                  }
                }
              }}
            />
            
            <TextField
              label="Mobile Number"
              name="mobile"
              value={editForm.mobile}
              onChange={handleEditFormChange}
              fullWidth
              required
              inputProps={{ maxLength: 10 }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  background: alpha('#fff', 0.8),
                  backdropFilter: 'blur(10px)',
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    background: alpha('#2196f3', 0.05),
                    '& fieldset': { borderColor: '#2196f3', borderWidth: '2px' }
                  },
                  '&.Mui-focused': {
                    background: alpha('#fff', 0.9),
                    '& fieldset': { borderColor: '#2196f3', borderWidth: '2px' }
                  }
                }
              }}
            />

            <TextField
              label="Email Address"
              name="email"
              value={editForm.email}
              onChange={handleEditFormChange}
              fullWidth
              type="email"
              sx={{
                '& .MuiOutlinedInput-root': {
                  background: alpha('#fff', 0.8),
                  backdropFilter: 'blur(10px)',
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    background: alpha('#2196f3', 0.05),
                    '& fieldset': { borderColor: '#2196f3', borderWidth: '2px' }
                  },
                  '&.Mui-focused': {
                    background: alpha('#fff', 0.9),
                    '& fieldset': { borderColor: '#2196f3', borderWidth: '2px' }
                  }
                }
              }}
            />

            <TextField
              select
              label="User Role"
              name="role_id"
              value={editForm.role_id}
              onChange={handleEditFormChange}
              fullWidth
              required
              sx={{
                '& .MuiOutlinedInput-root': {
                  background: alpha('#fff', 0.8),
                  backdropFilter: 'blur(10px)',
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    background: alpha('#2196f3', 0.05),
                    '& fieldset': { borderColor: '#2196f3', borderWidth: '2px' }
                  },
                  '&.Mui-focused': {
                    background: alpha('#fff', 0.9),
                    '& fieldset': { borderColor: '#2196f3', borderWidth: '2px' }
                  }
                }
              }}
            >
              {roles.map(role => (
                <MenuItem key={role.role_id} value={String(role.role_id)}>
                  {role.role_name}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        </DialogContent>
        
        <DialogActions sx={{ 
          p: 3, 
          pt: 2,
          gap: 2,
          borderTop: `2px solid ${alpha('#2196f3', 0.1)}`,
        }}>
          <Button 
            onClick={handleCloseEditDialog}
            variant="outlined"
            sx={{ 
              borderRadius: 2,
              px: 3,
              borderColor: alpha('#2196f3', 0.3),
              color: '#2196f3',
              '&:hover': {
                borderColor: '#2196f3',
                background: alpha('#2196f3', 0.05),
              }
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleEditSubmit}
            variant="contained"
            disabled={editing}
            startIcon={editing ? <CircularProgress size={20} color="inherit" /> : <EditIcon />}
            sx={{ 
              borderRadius: 2,
              px: 4,
              background: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)',
              boxShadow: `0 4px 12px ${alpha('#2196f3', 0.3)}`,
              '&:hover': {
                background: 'linear-gradient(135deg, #1976d2 0%, #2196f3 100%)',
                boxShadow: `0 6px 16px ${alpha('#2196f3', 0.4)}`,
              }
            }}
          >
            {editing ? 'Updating...' : 'Update User'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default UserManagement;