import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Paper, 
  Typography, 
  Grid, 
  Button,
  CircularProgress,
  Divider,
  Container,
  Chip,
  Card,
  CardContent,
  Fade,
  Grow,
  alpha,
  IconButton,
  Tooltip
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../utils/axios';
import { useAuth } from '../contexts/AuthContext';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import HistoryIcon from '@mui/icons-material/History';
import PersonIcon from '@mui/icons-material/Person';
import FamilyRestaurationIcon from '@mui/icons-material/FamilyRestroom';
import HealthAndSafetyIcon from '@mui/icons-material/HealthAndSafety';
import InfoIcon from '@mui/icons-material/Info';

function PatientDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [patient, setPatient] = useState(null);

  useEffect(() => {
    const fetchPatientDetails = async () => {
      try {
        console.log('Fetching patient details for ID:', id);
        const response = await axios.get(`/registrations/${id}`);
        if (response.data) {
          console.log('Received patient data:', response.data);
          setPatient(response.data);
        } else {
          console.error('No patient data received');
        }
      } catch (error) {
        console.error('Failed to fetch patient details:', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchPatientDetails();
    }
  }, [id]);

  const handleExamination = () => {
    navigate(`/registrations/${id}/exam`);
  };

  const handleModify = () => {
    navigate(`/registration/${id}/edit`);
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

  if (!patient) {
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
              onClick={() => navigate(-1)}
              sx={{
                color: 'white',
                fontWeight: 600,
                '&:hover': {
                  background: alpha('#fff', 0.1),
                  transform: 'translateX(-4px)',
                },
                transition: 'all 0.3s ease',
              }}
            >
              Back
            </Button>
          </Box>
        </Fade>

        {/* Header Card */}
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
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
              <Box sx={{ flex: 1, minWidth: 250 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Box
                    sx={{
                      display: 'inline-flex',
                      p: 2,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      boxShadow: `0 4px 12px ${alpha('#667eea', 0.3)}`,
                    }}
                  >
                    <PersonIcon sx={{ fontSize: 32, color: '#fff' }} />
                  </Box>
                  <Box>
                    <Typography
                      variant="h4"
                      sx={{
                        fontWeight: 700,
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        fontSize: { xs: '1.75rem', md: '2.125rem' },
                      }}
                    >
                      {`${patient.first_name} ${patient.middle_name || ''} ${patient.last_name}`.trim()}
                    </Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ fontSize: '0.95rem', fontWeight: 500 }}>
                      OPD: {patient.opd_number}
                    </Typography>
                  </Box>
                </Box>
              </Box>

              {/* Action Buttons */}
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                {user?.role === 'admin' && (
                  <Button
                    variant="outlined"
                    startIcon={<EditIcon />}
                    onClick={handleModify}
                    sx={{
                      borderRadius: 2,
                      px: 3,
                      borderColor: alpha('#ff9800', 0.5),
                      color: '#ff9800',
                      fontWeight: 600,
                      '&:hover': {
                        borderColor: '#ff9800',
                        background: alpha('#ff9800', 0.05),
                        transform: 'translateY(-2px)',
                      },
                      transition: 'all 0.3s ease',
                    }}
                  >
                    Modify
                  </Button>
                )}
                <Button
                  variant="contained"
                  startIcon={<MedicalServicesIcon />}
                  onClick={handleExamination}
                  sx={{
                    borderRadius: 2,
                    px: 3,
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
                  Doctor Examination
                </Button>
              </Box>
            </Box>
          </Paper>
        </Fade>

        {/* Details Grid */}
        <Grid container spacing={3}>
          {/* Personal Information */}
          <Grid item xs={12} md={6}>
            <Grow in timeout={800}>
              <Card
                elevation={0}
                sx={{
                  height: '100%',
                  borderRadius: 3,
                  background: 'rgba(255, 255, 255, 0.98)',
                  backdropFilter: 'blur(20px)',
                  boxShadow: `0 8px 32px ${alpha('#000', 0.1)}`,
                }}
              >
                <CardContent sx={{ p: 4 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                    <Box
                      sx={{
                        display: 'inline-flex',
                        p: 1.5,
                        borderRadius: 2,
                        background: alpha('#667eea', 0.1),
                      }}
                    >
                      <PersonIcon sx={{ fontSize: 28, color: '#667eea' }} />
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 700, color: '#667eea' }}>
                      Personal Information
                    </Typography>
                  </Box>

                  <Grid container spacing={2.5}>
                    {[
                      { label: 'Age', value: patient.age },
                      { label: 'Mobile', value: patient.mobile },
                      { label: 'Aadhar', value: patient.aadhar },
                      { label: 'Email', value: patient.email || 'Not provided' },
                    ].map((item, index) => (
                      <Grid item xs={6} key={index}>
                        <Box
                          sx={{
                            p: 2,
                            borderRadius: 2,
                            background: alpha('#667eea', 0.03),
                            border: `1px solid ${alpha('#667eea', 0.1)}`,
                            transition: 'all 0.3s ease',
                            '&:hover': {
                              background: alpha('#667eea', 0.05),
                              transform: 'translateY(-2px)',
                              boxShadow: `0 4px 12px ${alpha('#667eea', 0.1)}`,
                            },
                          }}
                        >
                          <Typography
                            variant="caption"
                            sx={{
                              fontWeight: 600,
                              color: '#667eea',
                              textTransform: 'uppercase',
                              fontSize: '0.7rem',
                              letterSpacing: '0.5px',
                            }}
                          >
                            {item.label}
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 500, color: '#1a1a2e', mt: 0.5 }}>
                            {item.value}
                          </Typography>
                        </Box>
                      </Grid>
                    ))}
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
                  height: '100%',
                  borderRadius: 3,
                  background: 'rgba(255, 255, 255, 0.98)',
                  backdropFilter: 'blur(20px)',
                  boxShadow: `0 8px 32px ${alpha('#000', 0.1)}`,
                }}
              >
                <CardContent sx={{ p: 4 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                    <Box
                      sx={{
                        display: 'inline-flex',
                        p: 1.5,
                        borderRadius: 2,
                        background: alpha('#764ba2', 0.1),
                      }}
                    >
                      <FamilyRestaurationIcon sx={{ fontSize: 28, color: '#764ba2' }} />
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 700, color: '#764ba2' }}>
                      Guardian Information
                    </Typography>
                  </Box>

                  <Grid container spacing={2.5}>
                    {[
                      { 
                        label: 'Guardian Type', 
                        value: patient.guardian_type_id === 1 ? 'Father' : 
                               patient.guardian_type_id === 2 ? 'Husband' : 'Other' 
                      },
                      { label: 'Guardian Name', value: patient.guardian_name },
                    ].map((item, index) => (
                      <Grid item xs={12} key={index}>
                        <Box
                          sx={{
                            p: 2,
                            borderRadius: 2,
                            background: alpha('#764ba2', 0.03),
                            border: `1px solid ${alpha('#764ba2', 0.1)}`,
                            transition: 'all 0.3s ease',
                            '&:hover': {
                              background: alpha('#764ba2', 0.05),
                              transform: 'translateY(-2px)',
                              boxShadow: `0 4px 12px ${alpha('#764ba2', 0.1)}`,
                            },
                          }}
                        >
                          <Typography
                            variant="caption"
                            sx={{
                              fontWeight: 600,
                              color: '#764ba2',
                              textTransform: 'uppercase',
                              fontSize: '0.7rem',
                              letterSpacing: '0.5px',
                            }}
                          >
                            {item.label}
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 500, color: '#1a1a2e', mt: 0.5 }}>
                            {item.value}
                          </Typography>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </CardContent>
              </Card>
            </Grow>
          </Grid>

          {/* Medical Information */}
          <Grid item xs={12} md={6}>
            <Grow in timeout={1000}>
              <Card
                elevation={0}
                sx={{
                  height: '100%',
                  borderRadius: 3,
                  background: 'rgba(255, 255, 255, 0.98)',
                  backdropFilter: 'blur(20px)',
                  boxShadow: `0 8px 32px ${alpha('#000', 0.1)}`,
                }}
              >
                <CardContent sx={{ p: 4 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                    <Box
                      sx={{
                        display: 'inline-flex',
                        p: 1.5,
                        borderRadius: 2,
                        background: alpha('#f093fb', 0.1),
                      }}
                    >
                      <HealthAndSafetyIcon sx={{ fontSize: 28, color: '#f093fb' }} />
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 700, color: '#f093fb' }}>
                      Medical Information
                    </Typography>
                  </Box>

                  <Grid container spacing={2.5}>
                    {[
                      { 
                        label: 'Last Period Date', 
                        value: patient.last_period_date ? new Date(patient.last_period_date).toLocaleDateString() : 'Not provided' 
                      },
                      { 
                        label: 'Marital Status', 
                        value: patient.marital_status_id === 1 ? 'Single' : 
                               patient.marital_status_id === 2 ? 'Married' : 
                               patient.marital_status_id === 3 ? 'Widowed' : 
                               patient.marital_status_id === 4 ? 'Divorced' : 'Not provided' 
                      },
                      { 
                        label: 'Marriage Date', 
                        value: patient.marriage_date ? new Date(patient.marriage_date).toLocaleDateString() : 'Not provided' 
                      },
                      { label: 'Number of Children', value: patient.children_count || 0 },
                      { label: 'Number of Abortions', value: patient.abortion_count || 0 },
                    ].map((item, index) => (
                      <Grid item xs={6} key={index}>
                        <Box
                          sx={{
                            p: 2,
                            borderRadius: 2,
                            background: alpha('#f093fb', 0.03),
                            border: `1px solid ${alpha('#f093fb', 0.1)}`,
                            transition: 'all 0.3s ease',
                            '&:hover': {
                              background: alpha('#f093fb', 0.05),
                              transform: 'translateY(-2px)',
                              boxShadow: `0 4px 12px ${alpha('#f093fb', 0.1)}`,
                            },
                          }}
                        >
                          <Typography
                            variant="caption"
                            sx={{
                              fontWeight: 600,
                              color: '#f093fb',
                              textTransform: 'uppercase',
                              fontSize: '0.7rem',
                              letterSpacing: '0.5px',
                            }}
                          >
                            {item.label}
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 500, color: '#1a1a2e', mt: 0.5 }}>
                            {item.value}
                          </Typography>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </CardContent>
              </Card>
            </Grow>
          </Grid>

          {/* Additional Information */}
          <Grid item xs={12} md={6}>
            <Grow in timeout={1100}>
              <Card
                elevation={0}
                sx={{
                  height: '100%',
                  borderRadius: 3,
                  background: 'rgba(255, 255, 255, 0.98)',
                  backdropFilter: 'blur(20px)',
                  boxShadow: `0 8px 32px ${alpha('#000', 0.1)}`,
                }}
              >
                <CardContent sx={{ p: 4 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                    <Box
                      sx={{
                        display: 'inline-flex',
                        p: 1.5,
                        borderRadius: 2,
                        background: alpha('#4facfe', 0.1),
                      }}
                    >
                      <InfoIcon sx={{ fontSize: 28, color: '#4facfe' }} />
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 700, color: '#4facfe' }}>
                      Additional Information
                    </Typography>
                  </Box>

                  <Grid container spacing={2.5}>
                    {[
                      { label: 'Highest Education', value: patient.highest_education || 'Not provided' },
                      { label: 'Employment', value: patient.employment || 'Not provided' },
                    ].map((item, index) => (
                      <Grid item xs={6} key={index}>
                        <Box
                          sx={{
                            p: 2,
                            borderRadius: 2,
                            background: alpha('#4facfe', 0.03),
                            border: `1px solid ${alpha('#4facfe', 0.1)}`,
                            transition: 'all 0.3s ease',
                            '&:hover': {
                              background: alpha('#4facfe', 0.05),
                              transform: 'translateY(-2px)',
                              boxShadow: `0 4px 12px ${alpha('#4facfe', 0.1)}`,
                            },
                          }}
                        >
                          <Typography
                            variant="caption"
                            sx={{
                              fontWeight: 600,
                              color: '#4facfe',
                              textTransform: 'uppercase',
                              fontSize: '0.7rem',
                              letterSpacing: '0.5px',
                            }}
                          >
                            {item.label}
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 500, color: '#1a1a2e', mt: 0.5 }}>
                            {item.value}
                          </Typography>
                        </Box>
                      </Grid>
                    ))}
                    <Grid item xs={12}>
                      <Box
                        sx={{
                          p: 2,
                          borderRadius: 2,
                          background: alpha('#4facfe', 0.03),
                          border: `1px solid ${alpha('#4facfe', 0.1)}`,
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            background: alpha('#4facfe', 0.05),
                            transform: 'translateY(-2px)',
                            boxShadow: `0 4px 12px ${alpha('#4facfe', 0.1)}`,
                          },
                        }}
                      >
                        <Typography
                          variant="caption"
                          sx={{
                            fontWeight: 600,
                            color: '#4facfe',
                            textTransform: 'uppercase',
                            fontSize: '0.7rem',
                            letterSpacing: '0.5px',
                          }}
                        >
                          Address
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500, color: '#1a1a2e', mt: 0.5 }}>
                          {patient.address || 'Not provided'}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12}>
                      <Box
                        sx={{
                          p: 2,
                          borderRadius: 2,
                          background: alpha('#4facfe', 0.03),
                          border: `1px solid ${alpha('#4facfe', 0.1)}`,
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            background: alpha('#4facfe', 0.05),
                            transform: 'translateY(-2px)',
                            boxShadow: `0 4px 12px ${alpha('#4facfe', 0.1)}`,
                          },
                        }}
                      >
                        <Typography
                          variant="caption"
                          sx={{
                            fontWeight: 600,
                            color: '#4facfe',
                            textTransform: 'uppercase',
                            fontSize: '0.7rem',
                            letterSpacing: '0.5px',
                          }}
                        >
                          Remarks
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500, color: '#1a1a2e', mt: 0.5 }}>
                          {patient.remarks || 'None'}
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grow>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}

export default PatientDetails;