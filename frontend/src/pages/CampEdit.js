import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Box, 
  Typography, 
  TextField, 
  Button, 
  CircularProgress, 
  Alert, 
  Paper,
  Grid,
  Card,
  CardContent,
  Divider,
  alpha,
  Fade,
  Container,
  Stack,
  InputAdornment,
  IconButton
} from '@mui/material';
import axios from '../utils/axios';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import EventIcon from '@mui/icons-material/Event';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PersonIcon from '@mui/icons-material/Person';
import DescriptionIcon from '@mui/icons-material/Description';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';

function CampEdit() {
  const params = useParams();
  const id = params.camp_id || params.id;
  const [camp, setCamp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`/camps/${id}`)
      .then(res => {
        const data = res.data || {};
        // normalize camp_date to YYYY-MM-DD (strip time) so we always send a DATE to backend
        if (data.camp_date && typeof data.camp_date === 'string' && data.camp_date.includes('T')) {
          data.camp_date = data.camp_date.slice(0, 10);
        }
        setCamp(data);
      })
      .catch(() => setError('Failed to load camp details'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = e => {
    setCamp({ ...camp, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    setError(''); 
    setSuccess('');

    if (!adminPassword) {
      setError('Admin password is required to update camp details');
      return;
    }

    try {
      // send only the editable fields to backend
      const payload = {
        camp_name: camp.camp_name,
        // ensure camp_date is a YYYY-MM-DD string (MySQL DATE)
        camp_date: camp.camp_date ? (typeof camp.camp_date === 'string' ? camp.camp_date.slice(0, 10) : camp.camp_date) : null,
        area: camp.area,
        district: camp.district,
        mandal: camp.mandal,
        coordinator: camp.coordinator,
        sponsor: camp.sponsor,
        agenda: camp.agenda,
      };
      await axios.put(`/camps/${id}`, payload, {
        headers: {
          'X-Admin-Password': adminPassword
        }
      });
      setSuccess('Camp details updated successfully!');
      // Show success message briefly before navigating
      setTimeout(() => {
        // Navigate to the camps list page
        navigate('/camps');
      }, 1000);
    } catch (err) {
      console.error('Update error:', err);
      const msg = err?.response?.data?.message || err.message || 'Failed to update camp';
      setError(msg);
    }
  };

  if (loading) {
    return (
      <Box 
        sx={{ 
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        }}
      >
        <CircularProgress size={60} sx={{ color: 'white' }} />
      </Box>
    );
  }

  if (error) {
    return (
      <Box 
        sx={{ 
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          p: 3
        }}
      >
        <Alert severity="error" sx={{ maxWidth: 600 }}>{error}</Alert>
      </Box>
    );
  }

  if (!camp) return null;

  return (
    <Box 
      sx={{ 
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        py: 4,
        px: 2
      }}
    >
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
                Edit Camp Details
              </Typography>
              <Typography 
                variant="body1" 
                sx={{ 
                  color: 'rgba(255,255,255,0.95)',
                  fontWeight: 400
                }}
              >
                {camp.camp_name}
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

            {/* Main Edit Form */}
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
                          label="Camp Name"
                          name="camp_name"
                          value={camp.camp_name || ''}
                          onChange={handleChange}
                          fullWidth
                          required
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
                          label="Camp Date"
                          name="camp_date"
                          type="date"
                          value={camp.camp_date ? camp.camp_date.slice(0,10) : ''}
                          onChange={handleChange}
                          fullWidth
                          required
                          InputLabelProps={{ shrink: true }}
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
                          label="Area / Village"
                          name="area"
                          value={camp.area || ''}
                          onChange={handleChange}
                          fullWidth
                          required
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
                          label="Mandal"
                          name="mandal"
                          value={camp.mandal || ''}
                          onChange={handleChange}
                          fullWidth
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
                          label="District"
                          name="district"
                          value={camp.district || ''}
                          onChange={handleChange}
                          fullWidth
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
                          label="Coordinator"
                          name="coordinator"
                          value={camp.coordinator || ''}
                          onChange={handleChange}
                          fullWidth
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
                          label="Sponsor"
                          name="sponsor"
                          value={camp.sponsor || ''}
                          onChange={handleChange}
                          fullWidth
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
                        label="Agenda"
                        name="agenda"
                        value={camp.agenda || ''}
                        onChange={handleChange}
                        fullWidth
                        multiline
                        minRows={5}
                        maxRows={20}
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
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      variant="outlined"
                      autoComplete="new-password"
                      placeholder="Enter admin password to save changes"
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

                  <Divider />

                  {/* Action Buttons */}
                  <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', pt: 2 }}>
                    <Button 
                      variant="outlined" 
                      onClick={() => navigate(-1)}
                      startIcon={<CancelIcon />}
                      sx={{
                        borderRadius: 2,
                        textTransform: 'none',
                        fontWeight: 600,
                        px: 4,
                        py: 1.5,
                        borderColor: '#d1d5db',
                        color: '#6b7280',
                        '&:hover': {
                          borderColor: '#9ca3af',
                          background: alpha('#000', 0.02)
                        }
                      }}
                    >
                      Cancel
                    </Button>
                    <Button 
                      variant="contained" 
                      onClick={handleSave}
                      startIcon={<SaveIcon />}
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
                      Save Changes
                    </Button>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Box>
        </Fade>
      </Container>
    </Box>
  );
}

export default CampEdit;
