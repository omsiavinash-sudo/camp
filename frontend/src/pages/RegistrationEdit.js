import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Grid,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel,
  FormGroup,
  CircularProgress,
  Container,
  Fade,
  Grow,
  alpha,
  Card,
  CardContent,
  Divider
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import axios from '../utils/axios';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import PersonIcon from '@mui/icons-material/Person';
import FamilyRestaurationIcon from '@mui/icons-material/FamilyRestroom';
import HealthAndSafetyIcon from '@mui/icons-material/HealthAndSafety';
import InfoIcon from '@mui/icons-material/Info';

const GUARDIAN_TYPES = [
  { id: 1, name: 'Father' },
  { id: 2, name: 'Husband' },
  { id: 3, name: 'Other' },
];

const MARITAL_STATUS = [
  { id: 1, name: 'Single' },
  { id: 2, name: 'Married' },
  { id: 3, name: 'Widowed' },
  { id: 4, name: 'Divorced' },
];

const CONSULTATION_REASONS = [
  { id: 1, name: 'Vaginal Discharge' },
  { id: 2, name: 'Bleeding While Periods' },
  { id: 3, name: 'Vagina Thrush' },
  { id: 4, name: 'Ulcer on Vagina' },
  { id: 5, name: 'Abdominal Pain' },
  { id: 6, name: 'Bleeding After Sex' },
  { id: 7, name: 'Pain During Intercourse' },
];

function RegistrationEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchPatientDetails = async () => {
      try {
        const response = await axios.get(`/registrations/${id}`);
        if (response.data) {
          setFormData({
            ...response.data,
            last_period_date: response.data.last_period_date ? new Date(response.data.last_period_date) : null,
            marriage_date: response.data.marriage_date ? new Date(response.data.marriage_date) : null,
            consultation_reasons: response.data.consultation_reasons || [],
          });
        }
      } catch (error) {
        console.error('Failed to fetch patient details:', error);
        setError('Failed to load patient data');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchPatientDetails();
    }
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'mobile') {
      const digits = value.replace(/[^0-9]/g, '').slice(0, 10);
      setFormData(prev => ({ ...prev, mobile: digits }));
      return;
    }
    if (name === 'aadhar') {
      const digits = value.replace(/[^0-9]/g, '').slice(0, 12);
      setFormData(prev => ({ ...prev, aadhar: digits }));
      return;
    }
    if (name.endsWith('_id')) {
      const parsed = value === '' ? '' : parseInt(value, 10);
      setFormData(prev => ({ ...prev, [name]: parsed }));
      return;
    }
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (reasonId) => {
    setFormData(prev => {
      const currentReasons = prev.consultation_reasons || [];
      if (currentReasons.includes(reasonId)) {
        return { ...prev, consultation_reasons: currentReasons.filter(id => id !== reasonId) };
      } else {
        return { ...prev, consultation_reasons: [...currentReasons, reasonId] };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const payload = {
        ...formData,
        last_period_date: formData.last_period_date ? formData.last_period_date.toISOString() : null,
        marriage_date: formData.marriage_date ? formData.marriage_date.toISOString() : null,
      };

      await axios.put(`/registrations/${id}`, payload);
      
      setSuccess('Patient details updated successfully');
      setTimeout(() => {
        navigate(`/registration/${id}`);
      }, 1500);
    } catch (error) {
      console.error('Failed to update patient:', error);
      setError(error.response?.data?.message || 'Failed to update patient details. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    navigate(-1); // Go back to previous page
  };

  if (loading) {
    return (
      <Box sx={{ 
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <CircularProgress size={60} sx={{ color: 'white' }} />
      </Box>
    );
  }

  if (!formData) {
    return (
      <Box sx={{ 
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        p: 3
      }}>
        <Paper sx={{ p: 4, borderRadius: 3 }}>
          <Typography variant="h6" color="error">Patient not found</Typography>
          <Button 
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate(-1)}
            sx={{ mt: 2 }}
          >
            Go Back
          </Button>
        </Paper>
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
      <Container maxWidth="xl">
        {/* Back Button */}
        <Fade in timeout={400}>
          <Box sx={{ mb: 3 }}>
            <Button
              startIcon={<ArrowBackIcon />}
              onClick={handleCancel}
              variant="outlined"
              sx={{
                color: 'white',
                fontWeight: 600,
                borderColor: 'rgba(255, 255, 255, 0.5)',
                px: 3,
                py: 1,
                '&:hover': {
                  background: alpha('#fff', 0.15),
                  borderColor: 'white',
                  transform: 'translateX(-4px)',
                },
                transition: 'all 0.3s ease',
              }}
            >
              Back
            </Button>
          </Box>
        </Fade>

        {/* Header */}
        <Fade in timeout={600}>
          <Paper
            elevation={0}
            sx={{
              p: 4,
              mb: 3,
              borderRadius: 3,
              background: 'rgba(255, 255, 255, 0.98)',
              backdropFilter: 'blur(20px)',
              boxShadow: `0 8px 32px ${alpha('#000', 0.1)}`,
            }}
          >
            <Typography
              variant="h4"
              sx={{
                fontWeight: 700,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 1,
              }}
            >
              Edit Patient Details
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Update patient information - OPD: {formData.opd_number}
            </Typography>

            {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
            {success && <Alert severity="success" sx={{ mt: 2 }}>{success}</Alert>}
          </Paper>
        </Fade>

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            {/* Personal Information - Full Width */}
            <Grid item xs={12}>
              <Grow in timeout={800}>
                <Card
                  elevation={0}
                  sx={{
                    borderRadius: 3,
                    background: 'rgba(255, 255, 255, 0.98)',
                    backdropFilter: 'blur(20px)',
                    boxShadow: `0 8px 32px ${alpha('#000', 0.1)}`,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      boxShadow: `0 12px 40px ${alpha('#667eea', 0.15)}`,
                    }
                  }}
                >
                  <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
                      <Box
                        sx={{
                          display: 'inline-flex',
                          p: 1.5,
                          borderRadius: 2,
                          background: alpha('#667eea', 0.15),
                        }}
                      >
                        <PersonIcon sx={{ fontSize: 32, color: '#667eea' }} />
                      </Box>
                      <Box>
                        <Typography variant="h5" sx={{ fontWeight: 700, color: '#667eea', lineHeight: 1.2 }}>
                          Personal Information
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Basic patient details and contact information
                        </Typography>
                      </Box>
                    </Box>

                    <Grid container spacing={3}>
                      <Grid item xs={12} sm={6} md={4}>
                        <TextField
                          label="First Name"
                          name="first_name"
                          value={formData.first_name || ''}
                          onChange={handleChange}
                          fullWidth
                          required
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2,
                              '&.Mui-focused fieldset': {
                                borderColor: '#667eea',
                                borderWidth: 2
                              }
                            }
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6} md={4}>
                        <TextField
                          label="Middle Name"
                          name="middle_name"
                          value={formData.middle_name || ''}
                          onChange={handleChange}
                          fullWidth
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2,
                              '&.Mui-focused fieldset': {
                                borderColor: '#667eea',
                                borderWidth: 2
                              }
                            }
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6} md={4}>
                        <TextField
                          label="Last Name"
                          name="last_name"
                          value={formData.last_name || ''}
                          onChange={handleChange}
                          fullWidth
                          required
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2,
                              '&.Mui-focused fieldset': {
                                borderColor: '#667eea',
                                borderWidth: 2
                              }
                            }
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6} md={4}>
                        <TextField
                          label="Age"
                          name="age"
                          type="number"
                          value={formData.age || ''}
                          onChange={handleChange}
                          fullWidth
                          required
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2,
                              '&.Mui-focused fieldset': {
                                borderColor: '#667eea',
                                borderWidth: 2
                              }
                            }
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6} md={4}>
                        <TextField
                          label="Mobile Number"
                          name="mobile"
                          value={formData.mobile || ''}
                          onChange={handleChange}
                          fullWidth
                          required
                          inputProps={{ maxLength: 10 }}
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2,
                              '&.Mui-focused fieldset': {
                                borderColor: '#667eea',
                                borderWidth: 2
                              }
                            }
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6} md={4}>
                        <TextField
                          label="Email"
                          name="email"
                          type="email"
                          value={formData.email || ''}
                          onChange={handleChange}
                          fullWidth
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2,
                              '&.Mui-focused fieldset': {
                                borderColor: '#667eea',
                                borderWidth: 2
                              }
                            }
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          label="Aadhar Number"
                          name="aadhar"
                          value={formData.aadhar || ''}
                          onChange={handleChange}
                          fullWidth
                          inputProps={{ maxLength: 12 }}
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2,
                              '&.Mui-focused fieldset': {
                                borderColor: '#667eea',
                                borderWidth: 2
                              }
                            }
                          }}
                        />
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grow>
            </Grid>

            {/* Guardian Information */}
            <Grid item xs={12} md={6}>
              <Grow in timeout={900}>
                <Card
                  elevation={0}
                  sx={{
                    borderRadius: 3,
                    background: 'rgba(255, 255, 255, 0.98)',
                    backdropFilter: 'blur(20px)',
                    boxShadow: `0 8px 32px ${alpha('#000', 0.1)}`,
                    height: '100%',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      boxShadow: `0 12px 40px ${alpha('#764ba2', 0.15)}`,
                    }
                  }}
                >
                  <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
                      <Box
                        sx={{
                          display: 'inline-flex',
                          p: 1.5,
                          borderRadius: 2,
                          background: alpha('#764ba2', 0.15),
                        }}
                      >
                        <FamilyRestaurationIcon sx={{ fontSize: 32, color: '#764ba2' }} />
                      </Box>
                      <Box>
                        <Typography variant="h5" sx={{ fontWeight: 700, color: '#764ba2', lineHeight: 1.2 }}>
                          Guardian Information
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Patient's guardian or family details
                        </Typography>
                      </Box>
                    </Box>

                    <Grid container spacing={3}>
                      <Grid item xs={12}>
                        <FormControl fullWidth required>
                          <InputLabel>Guardian Type</InputLabel>
                          <Select
                            name="guardian_type_id"
                            value={formData.guardian_type_id || ''}
                            onChange={handleChange}
                            label="Guardian Type"
                            sx={{
                              borderRadius: 2,
                              '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                borderColor: '#764ba2',
                                borderWidth: 2
                              }
                            }}
                          >
                            {GUARDIAN_TYPES.map(type => (
                              <MenuItem key={type.id} value={type.id}>{type.name}</MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Grid>
                      <Grid item xs={12}>
                        <TextField
                          label="Guardian Name"
                          name="guardian_name"
                          value={formData.guardian_name || ''}
                          onChange={handleChange}
                          fullWidth
                          required
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2,
                              '&.Mui-focused fieldset': {
                                borderColor: '#764ba2',
                                borderWidth: 2
                              }
                            }
                          }}
                        />
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grow>
            </Grid>

            {/* Additional Information */}
            <Grid item xs={12} md={6}>
              <Grow in timeout={1000}>
                <Card
                  elevation={0}
                  sx={{
                    borderRadius: 3,
                    background: 'rgba(255, 255, 255, 0.98)',
                    backdropFilter: 'blur(20px)',
                    boxShadow: `0 8px 32px ${alpha('#000', 0.1)}`,
                    height: '100%',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      boxShadow: `0 12px 40px ${alpha('#4facfe', 0.15)}`,
                    }
                  }}
                >
                  <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
                      <Box
                        sx={{
                          display: 'inline-flex',
                          p: 1.5,
                          borderRadius: 2,
                          background: alpha('#4facfe', 0.15),
                        }}
                      >
                        <InfoIcon sx={{ fontSize: 32, color: '#4facfe' }} />
                      </Box>
                      <Box>
                        <Typography variant="h5" sx={{ fontWeight: 700, color: '#4facfe', lineHeight: 1.2 }}>
                          Additional Information
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Education, employment and address details
                        </Typography>
                      </Box>
                    </Box>

                    <Grid container spacing={3}>
                      <Grid item xs={12}>
                        <TextField
                          label="Highest Education"
                          name="highest_education"
                          value={formData.highest_education || ''}
                          onChange={handleChange}
                          fullWidth
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2,
                              '&.Mui-focused fieldset': {
                                borderColor: '#4facfe',
                                borderWidth: 2
                              }
                            }
                          }}
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField
                          label="Employment"
                          name="employment"
                          value={formData.employment || ''}
                          onChange={handleChange}
                          fullWidth
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2,
                              '&.Mui-focused fieldset': {
                                borderColor: '#4facfe',
                                borderWidth: 2
                              }
                            }
                          }}
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField
                          label="Address"
                          name="address"
                          value={formData.address || ''}
                          onChange={handleChange}
                          fullWidth
                          multiline
                          rows={2}
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2,
                              '&.Mui-focused fieldset': {
                                borderColor: '#4facfe',
                                borderWidth: 2
                              }
                            }
                          }}
                        />
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grow>
            </Grid>

            {/* Medical Information - Full Width */}
            <Grid item xs={12}>
              <Grow in timeout={1100}>
                <Card
                  elevation={0}
                  sx={{
                    borderRadius: 3,
                    background: 'rgba(255, 255, 255, 0.98)',
                    backdropFilter: 'blur(20px)',
                    boxShadow: `0 8px 32px ${alpha('#000', 0.1)}`,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      boxShadow: `0 12px 40px ${alpha('#f093fb', 0.15)}`,
                    }
                  }}
                >
                  <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
                      <Box
                        sx={{
                          display: 'inline-flex',
                          p: 1.5,
                          borderRadius: 2,
                          background: alpha('#f093fb', 0.15),
                        }}
                      >
                        <HealthAndSafetyIcon sx={{ fontSize: 32, color: '#f093fb' }} />
                      </Box>
                      <Box>
                        <Typography variant="h5" sx={{ fontWeight: 700, color: '#f093fb', lineHeight: 1.2 }}>
                          Medical Information
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Medical history and consultation details
                        </Typography>
                      </Box>
                    </Box>

                    <Grid container spacing={3}>
                      <Grid item xs={12} sm={6} md={3}>
                        <LocalizationProvider dateAdapter={AdapterDateFns}>
                          <DatePicker
                            label="Last Period Date"
                            value={formData.last_period_date}
                            onChange={(date) => setFormData(prev => ({ ...prev, last_period_date: date }))}
                            slotProps={{
                              textField: {
                                fullWidth: true,
                                sx: {
                                  '& .MuiOutlinedInput-root': {
                                    borderRadius: 2,
                                    '&.Mui-focused fieldset': {
                                      borderColor: '#f093fb',
                                      borderWidth: 2
                                    }
                                  }
                                }
                              }
                            }}
                          />
                        </LocalizationProvider>
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        <FormControl fullWidth>
                          <InputLabel>Marital Status</InputLabel>
                          <Select
                            name="marital_status_id"
                            value={formData.marital_status_id || ''}
                            onChange={handleChange}
                            label="Marital Status"
                            sx={{
                              borderRadius: 2,
                              '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                borderColor: '#f093fb',
                                borderWidth: 2
                              }
                            }}
                          >
                            {MARITAL_STATUS.map(status => (
                              <MenuItem key={status.id} value={status.id}>{status.name}</MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        <LocalizationProvider dateAdapter={AdapterDateFns}>
                          <DatePicker
                            label="Marriage Date"
                            value={formData.marriage_date}
                            onChange={(date) => setFormData(prev => ({ ...prev, marriage_date: date }))}
                            slotProps={{
                              textField: {
                                fullWidth: true,
                                sx: {
                                  '& .MuiOutlinedInput-root': {
                                    borderRadius: 2,
                                    '&.Mui-focused fieldset': {
                                      borderColor: '#f093fb',
                                      borderWidth: 2
                                    }
                                  }
                                }
                              }
                            }}
                          />
                        </LocalizationProvider>
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        <TextField
                          label="Number of Children"
                          name="children_count"
                          type="number"
                          value={formData.children_count || ''}
                          onChange={handleChange}
                          fullWidth
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2,
                              '&.Mui-focused fieldset': {
                                borderColor: '#f093fb',
                                borderWidth: 2
                              }
                            }
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        <TextField
                          label="Number of Abortions"
                          name="abortion_count"
                          type="number"
                          value={formData.abortion_count || ''}
                          onChange={handleChange}
                          fullWidth
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2,
                              '&.Mui-focused fieldset': {
                                borderColor: '#f093fb',
                                borderWidth: 2
                              }
                            }
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} md={9}>
                        <TextField
                          label="Remarks"
                          name="remarks"
                          value={formData.remarks || ''}
                          onChange={handleChange}
                          fullWidth
                          multiline
                          rows={2}
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2,
                              '&.Mui-focused fieldset': {
                                borderColor: '#f093fb',
                                borderWidth: 2
                              }
                            }
                          }}
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <Divider sx={{ my: 1 }} />
                        <Typography variant="subtitle1" sx={{ mb: 2, color: '#f093fb', fontWeight: 700 }}>
                          Consultation Reasons
                        </Typography>
                        <Grid container spacing={2}>
                          {CONSULTATION_REASONS.map(reason => (
                            <Grid item xs={12} sm={6} md={4} key={reason.id}>
                              <FormControlLabel
                                control={
                                  <Checkbox
                                    checked={(formData.consultation_reasons || []).includes(reason.id)}
                                    onChange={() => handleCheckboxChange(reason.id)}
                                    sx={{
                                      color: '#f093fb',
                                      '&.Mui-checked': {
                                        color: '#f093fb',
                                      }
                                    }}
                                  />
                                }
                                label={reason.name}
                              />
                            </Grid>
                          ))}
                        </Grid>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grow>
            </Grid>

            {/* Action Buttons */}
            <Grid item xs={12}>
              <Fade in timeout={1200}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    background: 'rgba(255, 255, 255, 0.98)',
                    backdropFilter: 'blur(20px)',
                    boxShadow: `0 8px 32px ${alpha('#000', 0.1)}`,
                  }}
                >
                  <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                    <Button
                      variant="outlined"
                      startIcon={<CancelIcon />}
                      onClick={handleCancel}
                      disabled={saving}
                      sx={{
                        borderRadius: 2,
                        px: 4,
                        py: 1.5,
                        borderColor: alpha('#667eea', 0.5),
                        color: '#667eea',
                        fontWeight: 600,
                        '&:hover': {
                          borderColor: '#667eea',
                          background: alpha('#667eea', 0.05),
                        },
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="contained"
                      startIcon={saving ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                      disabled={saving}
                      sx={{
                        borderRadius: 2,
                        px: 4,
                        py: 1.5,
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        boxShadow: `0 4px 12px ${alpha('#667eea', 0.3)}`,
                        fontWeight: 600,
                        '&:hover': {
                          background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                          transform: 'translateY(-2px)',
                          boxShadow: `0 6px 16px ${alpha('#667eea', 0.4)}`,
                        },
                        transition: 'all 0.3s ease',
                      }}
                    >
                      {saving ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </Box>
                </Paper>
              </Fade>
            </Grid>
          </Grid>
        </form>
      </Container>
    </Box>
  );
}

export default RegistrationEdit;
