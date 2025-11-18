import React, { useState } from 'react';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Grid,
  Alert,
  alpha,
  Divider,
  Card,
  CardContent,
  Container,
  Stack,
  Fade,
  InputAdornment,
  IconButton,
} from '@mui/material';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { useAuth } from '../contexts/AuthContext';
import axios from '../utils/axios';
import EventIcon from '@mui/icons-material/Event';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PersonIcon from '@mui/icons-material/Person';
import LockIcon from '@mui/icons-material/Lock';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import AddCircleIcon from '@mui/icons-material/AddCircle';

function CampCreation({ onCreated }) {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    camp_name: '',
    camp_date: null,
    area: '',
    district: '',
    mandal: '',
    coordinator: '',
    sponsor: '',
    agenda: '',
    adminPassword: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Verify admin password
    if (!formData.adminPassword) {
      setError('Admin password is required');
      return;
    }

    try {
      // Ensure camp_date is sent as YYYY-MM-DD string
      const payload = {
        ...formData,
        camp_date: formData.camp_date ? new Date(formData.camp_date).toISOString().slice(0, 10) : null,
      };
      
      delete payload.adminPassword; // Don't send password to camp creation endpoint
      
      console.log('Submitting camp with payload:', payload);
      console.log('Auth token:', localStorage.getItem('token'));

      const response = await axios.post('/camps', payload, {
        headers: {
          'X-Admin-Password': formData.adminPassword
        }
      });
      setSuccess(response.data?.message || 'Camp created successfully');
      // Optionally show created camp ID if returned by backend
      if (response.data?.campId) {
        setSuccess(`${response.data.message || 'Camp created successfully'} (ID: ${response.data.campId})`);
      }
      // Notify parent (e.g. to close dialog or refresh)
      if (typeof onCreated === 'function') onCreated(response.data);
      setFormData({
        camp_name: '',
        camp_date: null,
        area: '',
        district: '',
        mandal: '',
        coordinator: '',
        sponsor: '',
        agenda: '',
        adminPassword: '',
      });
      setError('');
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to create camp');
      setSuccess('');
    }
  };

  if (user?.role !== 'admin') {
    return (
      <Box sx={{ 
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 3
      }}>
        <Alert severity="error">Only administrators can create camps.</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      py: 4,
      px: 2
    }}>
      <Container maxWidth="lg">
        <Fade in timeout={600}>
          <Box>
            {/* Header */}
            <Box sx={{ mb: 4, textAlign: 'center' }}>
              <Typography 
                variant="h4" 
                sx={{ 
                  color: 'white',
                  fontWeight: 700,
                  textShadow: '0 2px 10px rgba(0,0,0,0.2)',
                  mb: 1
                }}
              >
                Create New Camp
              </Typography>
              <Typography 
                variant="body1" 
                sx={{ 
                  color: 'rgba(255,255,255,0.95)',
                  fontWeight: 400
                }}
              >
                Set up a new medical camp event
              </Typography>
            </Box>

            {success && (
              <Fade in>
                <Alert 
                  severity="success" 
                  sx={{ 
                    mb: 3,
                    borderRadius: 2,
                    boxShadow: `0 4px 20px ${alpha('#000', 0.15)}`
                  }}
                >
                  {success}
                </Alert>
              </Fade>
            )}

            {error && (
              <Fade in>
                <Alert 
                  severity="error" 
                  sx={{ 
                    mb: 3,
                    borderRadius: 2,
                    boxShadow: `0 4px 20px ${alpha('#000', 0.15)}`
                  }}
                >
                  {error}
                </Alert>
              </Fade>
            )}

            {/* Main Form */}
            <Card
              elevation={0}
              sx={{
                borderRadius: 3,
                boxShadow: `0 8px 32px ${alpha('#000', 0.2)}`,
                background: 'rgba(255, 255, 255, 1)',
                overflow: 'hidden'
              }}
            >
              <CardContent sx={{ p: 4 }}>
                <form onSubmit={handleSubmit}>
                  <Stack spacing={4}>
                    {/* Basic Information Section */}
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                        <Box 
                          sx={{ 
                            p: 1, 
                            borderRadius: 2, 
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <EventIcon sx={{ color: 'white', fontSize: 20 }} />
                        </Box>
                        <Typography variant="h6" sx={{ fontWeight: 700, color: '#333' }}>
                          Basic Information
                        </Typography>
                      </Box>
                      
                      <Grid container spacing={3}>
                        <Grid item xs={12} md={6}>
                          <TextField
                            required
                            fullWidth
                            label="Camp Name"
                            name="camp_name"
                            value={formData.camp_name}
                            onChange={handleChange}
                            variant="outlined"
                            sx={{
                              height: 56,
                              '& .MuiOutlinedInput-root': {
                                height: '56px',
                                borderRadius: 2,
                                backgroundColor: '#f8f9fa',
                                '& fieldset': {
                                  borderColor: '#e0e0e0',
                                },
                                '&:hover fieldset': {
                                  borderColor: '#667eea',
                                },
                                '&.Mui-focused fieldset': {
                                  borderColor: '#667eea',
                                  borderWidth: 2,
                                },
                              },
                              '& .MuiInputLabel-root.Mui-focused': {
                                color: '#667eea',
                              },
                            }}
                          />
                        </Grid>

                        <Grid item xs={12} md={6}>
                          <LocalizationProvider dateAdapter={AdapterDateFns}>
                            <DatePicker
                              label="Camp Date"
                              value={formData.camp_date}
                              onChange={(date) => setFormData(prev => ({
                                ...prev,
                                camp_date: date
                              }))}
                              slotProps={{
                                textField: {
                                  required: true,
                                  fullWidth: true,
                                  variant: 'outlined',
                                  sx: {
                                    height: 56,
                                    '& .MuiOutlinedInput-root': {
                                      height: '56px',
                                      borderRadius: 2,
                                      backgroundColor: '#f8f9fa',
                                      '& fieldset': {
                                        borderColor: '#e0e0e0',
                                      },
                                      '&:hover fieldset': {
                                        borderColor: '#667eea',
                                      },
                                      '&.Mui-focused fieldset': {
                                        borderColor: '#667eea',
                                        borderWidth: 2,
                                      },
                                    },
                                    '& .MuiInputLabel-root.Mui-focused': {
                                      color: '#667eea',
                                    },
                                  }
                                }
                              }}
                            />
                          </LocalizationProvider>
                        </Grid>
                      </Grid>
                    </Box>

                    <Divider />

                    {/* Location Details Section */}
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                        <Box 
                          sx={{ 
                            p: 1, 
                            borderRadius: 2, 
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <LocationOnIcon sx={{ color: 'white', fontSize: 20 }} />
                        </Box>
                        <Typography variant="h6" sx={{ fontWeight: 700, color: '#333' }}>
                          Location Details
                        </Typography>
                      </Box>
                      
                      <Grid container spacing={3}>
                        <Grid item xs={12} md={4}>
                          <TextField
                            required
                            fullWidth
                            label="Area / Village"
                            name="area"
                            value={formData.area}
                            onChange={handleChange}
                            variant="outlined"
                            sx={{
                              height: 56,
                              '& .MuiOutlinedInput-root': {
                                height: '56px',
                                borderRadius: 2,
                                backgroundColor: '#f8f9fa',
                                '& fieldset': {
                                  borderColor: '#e0e0e0',
                                },
                                '&:hover fieldset': {
                                  borderColor: '#667eea',
                                },
                                '&.Mui-focused fieldset': {
                                  borderColor: '#667eea',
                                  borderWidth: 2,
                                },
                              },
                              '& .MuiInputLabel-root.Mui-focused': {
                                color: '#667eea',
                              },
                            }}
                          />
                        </Grid>

                        <Grid item xs={12} md={4}>
                          <TextField
                            required
                            fullWidth
                            label="Mandal"
                            name="mandal"
                            value={formData.mandal}
                            onChange={handleChange}
                            variant="outlined"
                            sx={{
                              height: 56,
                              '& .MuiOutlinedInput-root': {
                                height: '56px',
                                borderRadius: 2,
                                backgroundColor: '#f8f9fa',
                                '& fieldset': {
                                  borderColor: '#e0e0e0',
                                },
                                '&:hover fieldset': {
                                  borderColor: '#667eea',
                                },
                                '&.Mui-focused fieldset': {
                                  borderColor: '#667eea',
                                  borderWidth: 2,
                                },
                              },
                              '& .MuiInputLabel-root.Mui-focused': {
                                color: '#667eea',
                              },
                            }}
                          />
                        </Grid>

                        <Grid item xs={12} md={4}>
                          <TextField
                            required
                            fullWidth
                            label="District"
                            name="district"
                            value={formData.district}
                            onChange={handleChange}
                            variant="outlined"
                            sx={{
                              height: 56,
                              '& .MuiOutlinedInput-root': {
                                height: '56px',
                                borderRadius: 2,
                                backgroundColor: '#f8f9fa',
                                '& fieldset': {
                                  borderColor: '#e0e0e0',
                                },
                                '&:hover fieldset': {
                                  borderColor: '#667eea',
                                },
                                '&.Mui-focused fieldset': {
                                  borderColor: '#667eea',
                                  borderWidth: 2,
                                },
                              },
                              '& .MuiInputLabel-root.Mui-focused': {
                                color: '#667eea',
                              },
                            }}
                          />
                        </Grid>
                      </Grid>
                    </Box>

                    <Divider />

                    {/* Additional Information Section */}
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                        <Box 
                          sx={{ 
                            p: 1, 
                            borderRadius: 2, 
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <PersonIcon sx={{ color: 'white', fontSize: 20 }} />
                        </Box>
                        <Typography variant="h6" sx={{ fontWeight: 700, color: '#333' }}>
                          Additional Information
                        </Typography>
                      </Box>
                      
                      <Grid container spacing={3}>
                        <Grid item xs={12} md={6}>
                          <TextField
                            required
                            fullWidth
                            label="Coordinator"
                            name="coordinator"
                            value={formData.coordinator}
                            onChange={handleChange}
                            variant="outlined"
                            sx={{
                              height: 56,
                              '& .MuiOutlinedInput-root': {
                                height: '56px',
                                borderRadius: 2,
                                backgroundColor: '#f8f9fa',
                                '& fieldset': {
                                  borderColor: '#e0e0e0',
                                },
                                '&:hover fieldset': {
                                  borderColor: '#667eea',
                                },
                                '&.Mui-focused fieldset': {
                                  borderColor: '#667eea',
                                  borderWidth: 2,
                                },
                              },
                              '& .MuiInputLabel-root.Mui-focused': {
                                color: '#667eea',
                              },
                            }}
                          />
                        </Grid>

                        <Grid item xs={12} md={6}>
                          <TextField
                            required
                            fullWidth
                            label="Sponsor"
                            name="sponsor"
                            value={formData.sponsor}
                            onChange={handleChange}
                            variant="outlined"
                            sx={{
                              height: 56,
                              '& .MuiOutlinedInput-root': {
                                height: '56px',
                                borderRadius: 2,
                                backgroundColor: '#f8f9fa',
                                '& fieldset': {
                                  borderColor: '#e0e0e0',
                                },
                                '&:hover fieldset': {
                                  borderColor: '#667eea',
                                },
                                '&.Mui-focused fieldset': {
                                  borderColor: '#667eea',
                                  borderWidth: 2,
                                },
                              },
                              '& .MuiInputLabel-root.Mui-focused': {
                                color: '#667eea',
                              },
                            }}
                          />
                        </Grid>
                      </Grid>

                      {/* Agenda field with increased width */}
                      <Box sx={{ mt: 3, width: '100%', maxWidth: '1200px' }}>
                        <TextField
                          required
                          fullWidth
                          multiline
                          minRows={5}
                          maxRows={20}
                          label="Agenda"
                          name="agenda"
                          value={formData.agenda}
                          onChange={handleChange}
                          placeholder="Enter camp agenda, objectives, or special notes..."
                          variant="outlined"
                          sx={{
                            width: '100%',
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2,
                              backgroundColor: '#f8f9fa',
                              width: '100%',
                              '& fieldset': {
                                borderColor: '#e0e0e0',
                              },
                              '&:hover fieldset': {
                                borderColor: '#667eea',
                              },
                              '&.Mui-focused fieldset': {
                                borderColor: '#667eea',
                                borderWidth: 2,
                              },
                            },
                            '& .MuiInputLabel-root.Mui-focused': {
                              color: '#667eea',
                            },
                            '& .MuiInputBase-input': {
                              fontSize: '1rem',
                              lineHeight: 1.6,
                            },
                          }}
                        />
                      </Box>
                    </Box>

                    <Divider />

                    {/* Admin Password */}
                    <Box>
                      <TextField
                        required
                        fullWidth
                        type={showPassword ? 'text' : 'password'}
                        label="Admin Password"
                        name="adminPassword"
                        value={formData.adminPassword}
                        onChange={handleChange}
                        variant="outlined"
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                onClick={() => setShowPassword(!showPassword)}
                                edge="end"
                              >
                                {showPassword ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                        sx={{
                          height: 56,
                          '& .MuiOutlinedInput-root': {
                            height: '56px',
                            borderRadius: 2,
                            backgroundColor: '#f8f9fa',
                            '& fieldset': {
                              borderColor: '#e0e0e0',
                            },
                            '&:hover fieldset': {
                              borderColor: '#667eea',
                            },
                            '&.Mui-focused fieldset': {
                              borderColor: '#667eea',
                              borderWidth: 2,
                            },
                          },
                          '& .MuiInputLabel-root.Mui-focused': {
                            color: '#667eea',
                          },
                        }}
                      />
                    </Box>

                    {/* Action Buttons */}
                    <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', pt: 2 }}>
                      <Button 
                        type="submit"
                        variant="contained" 
                        startIcon={<AddCircleIcon />}
                        sx={{
                          borderRadius: 2,
                          textTransform: 'none',
                          fontWeight: 600,
                          px: 4,
                          py: 1.5,
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          boxShadow: `0 4px 12px ${alpha('#667eea', 0.3)}`,
                          '&:hover': {
                            background: 'linear-gradient(135deg, #5568d3 0%, #6941a0 100%)',
                            boxShadow: `0 6px 16px ${alpha('#667eea', 0.4)}`,
                            transform: 'translateY(-1px)',
                          },
                          transition: 'all 0.2s ease'
                        }}
                      >
                        Create Camp
                      </Button>
                    </Box>
                  </Stack>
                </form>
              </CardContent>
            </Card>
          </Box>
        </Fade>
      </Container>
    </Box>
  );
}

export default CampCreation;