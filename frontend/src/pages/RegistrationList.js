import React, { useState, useEffect } from 'react';
import { 
  Typography,
  Button,
  Box,
  CircularProgress,
  Paper,
  Chip,
  alpha,
  Grow,
  TextField,
  InputAdornment,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import axios from '../utils/axios';

function RegistrationList() {
  const navigate = useNavigate();
  const { camp_id } = useParams();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [registrations, setRegistrations] = useState([]);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  console.log('RegistrationList component mounted, camp_id:', camp_id);

  const filteredRegistrations = registrations.filter(reg => {
    const searchLower = searchTerm.toLowerCase();
    return (
      (reg.first_name?.toLowerCase() || '').includes(searchLower) ||
      (reg.last_name?.toLowerCase() || '').includes(searchLower) ||
      (reg.opd_number?.toLowerCase() || '').includes(searchLower) ||
      (reg.mobile?.toString() || '').includes(searchLower) ||
      (reg.aadhar?.toString() || '').includes(searchLower)
    );
  });

  useEffect(() => {
    console.log('useEffect triggered with camp_id:', camp_id);
    const fetchRegistrations = async () => {
      setLoading(true);
      setError(null);
      try {
        console.log('Fetching registrations for camp:', camp_id);
        const response = await axios.get(`/registrations/camp/${camp_id}`);
        const data = response.data || [];
        console.log('Fetched registrations:', data);
        
        const processedData = data.map(reg => ({
          ...reg,
          registration_id: reg.registration_id || reg.id,
          opd_number: reg.opd_number || `OPD-${reg.registration_id || reg.id}`
        }));
        
        setRegistrations(processedData);
      } catch (error) {
        console.error('Failed to fetch registrations:', error);
        setError(error?.response?.data?.message || 'Failed to load registrations');
      } finally {
        setLoading(false);
      }
    };

    if (camp_id) {
      fetchRegistrations();
    } else {
      console.error('No camp_id provided!');
      setError('No camp ID provided');
      setLoading(false);
    }
  }, [camp_id]);

  const handleViewDetails = (registrationId) => {
    if (!registrationId) {
      console.error('No registration ID provided');
      return;
    }
    // Navigate to patient details view
    console.log('Navigating to patient details:', registrationId);
    navigate(`/registration/${registrationId}`, { state: { fromList: true } });
  };

  const handleOpenExam = (registrationId) => {
    if (!registrationId) {
      console.error('No registration ID provided');
      return;
    }
    // Navigate to doctor examination view
    navigate(`/registrations/${registrationId}/exam`);
  };

  const handleNewRegistration = () => {
    navigate(`/camps/${camp_id}/register`);
  };

  const handleExportCsv = () => {
    // TODO: Implement CSV export
  };

  if (loading) {
    return (
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '60vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      }}>
        <CircularProgress sx={{ color: '#fff' }} size={60} />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ 
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        py: 3,
        px: 2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <Paper
          elevation={0}
          sx={{
            p: 4,
            borderRadius: 3,
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            maxWidth: '500px',
            textAlign: 'center',
          }}
        >
          <Typography variant="h6" color="error" sx={{ mb: 2, fontWeight: 600 }}>
            Error Loading Registrations
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {error}
          </Typography>
          <Button
            variant="contained"
            onClick={() => window.location.reload()}
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              fontWeight: 600,
            }}
          >
            Retry
          </Button>
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      py: 3,
      px: 2,
    }}>
      <Box sx={{ maxWidth: '1400px', mx: 'auto' }}>
        {/* Header Section */}
        <Paper 
          elevation={0}
          sx={{ 
            p: 3, 
            mb: 3,
            borderRadius: 3,
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            boxShadow: `0 8px 32px ${alpha('#000', 0.1)}`,
          }}
        >
          <Grow in timeout={400}>
            <Button
              variant="text"
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate(-1)}
              sx={{
                color: '#667eea',
                fontWeight: 600,
                mb: 2,
                '&:hover': {
                  background: 'rgba(102, 126, 234, 0.1)',
                }
              }}
            >
              Back
            </Button>
          </Grow>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box>
              <Typography 
                variant="h4" 
                sx={{ 
                  fontWeight: 700,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  mb: 0.5,
                }}
              >
                Patient Registrations
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Camp #{camp_id} • {filteredRegistrations.length} Registration{filteredRegistrations.length !== 1 ? 's' : ''}
              </Typography>
              {registrations.length > 0 && (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                  {searchTerm && `Showing ${filteredRegistrations.length} of ${registrations.length} total`}
                </Typography>
              )}
            </Box>
            <Chip 
              label={`Total: ${registrations.length}`}
              sx={{ 
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: '#fff',
                fontWeight: 600,
                fontSize: '0.9rem',
                px: 2,
                py: 2.5,
              }}
            />
          </Box>

          {/* Search and Action Buttons */}
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
            <TextField
              placeholder="Search by name, OPD, mobile, or Aadhar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              variant="outlined"
              size="small"
              sx={{
                flex: 1,
                minWidth: '300px',
                '& .MuiOutlinedInput-root': {
                  background: alpha('#fff', 0.8),
                  borderRadius: 2,
                  '&:hover fieldset': { borderColor: '#667eea' },
                  '&.Mui-focused fieldset': { borderColor: '#667eea', borderWidth: '2px' },
                }
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">🔍</InputAdornment>
                ),
              }}
            />
            <Button 
              variant="contained" 
              onClick={handleNewRegistration}
              sx={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                fontWeight: 600,
                px: 3,
                borderRadius: 2,
                boxShadow: `0 4px 12px ${alpha('#667eea', 0.3)}`,
                '&:hover': {
                  background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                  transform: 'translateY(-2px)',
                  boxShadow: `0 6px 16px ${alpha('#667eea', 0.4)}`,
                },
                transition: 'all 0.3s ease',
              }}
            >
              + NEW REGISTRATION
            </Button>
            <Button 
              variant="outlined"
              onClick={handleExportCsv}
              sx={{
                borderColor: '#667eea',
                color: '#667eea',
                fontWeight: 600,
                borderRadius: 2,
                borderWidth: '2px',
                '&:hover': {
                  borderColor: '#667eea',
                  borderWidth: '2px',
                  background: alpha('#667eea', 0.05),
                  transform: 'translateY(-2px)',
                },
                transition: 'all 0.3s ease',
              }}
            >
              📊 EXPORT CSV
            </Button>
          </Box>
        </Paper>

        {/* Registration Cards */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {filteredRegistrations.map((registration, index) => (
            <Grow in={true} timeout={300 + index * 50} key={registration.registration_id}>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  borderRadius: 3,
                  background: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(20px)',
                  boxShadow: `0 4px 16px ${alpha('#000', 0.08)}`,
                  transition: 'all 0.3s ease',
                  border: `1px solid ${alpha('#667eea', 0.1)}`,
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: `0 8px 24px ${alpha('#667eea', 0.2)}`,
                    border: `1px solid ${alpha('#667eea', 0.3)}`,
                  }
                }}
              >
                {/* Header Row with Name and Action Buttons */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Chip 
                      label={registration.opd_number || `OPD-${registration.registration_id}`}
                      size="small"
                      sx={{ 
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: '#fff',
                        fontWeight: 600,
                        fontSize: '0.75rem',
                      }}
                    />
                    <Typography 
                      variant="h6" 
                      sx={{ 
                        fontWeight: 700,
                        color: '#1a1a2e',
                      }}
                    >
                      {registration.first_name} {registration.middle_name ? registration.middle_name + ' ' : ''}{registration.last_name}
                    </Typography>
                  </Box>

                  {/* Action Buttons */}
                  <Box sx={{ display: 'flex', gap: 1.5 }}>
                    <Button
                      variant="contained"
                      size="medium"
                      onClick={() => handleViewDetails(registration.registration_id)}
                      sx={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        fontWeight: 600,
                        minWidth: '100px',
                        borderRadius: 2,
                        boxShadow: `0 4px 12px ${alpha('#667eea', 0.3)}`,
                        '&:hover': {
                          background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                          transform: 'translateY(-2px)',
                          boxShadow: `0 6px 16px ${alpha('#667eea', 0.4)}`,
                        },
                        transition: 'all 0.3s ease',
                      }}
                    >
                      View Details
                    </Button>
                  </Box>
                </Box>

                {/* Personal Details Row */}
                <Box sx={{ 
                  display: 'grid',
                  gridTemplateColumns: 'repeat(6, 1fr)',
                  gap: 2, 
                  p: 2,
                  background: alpha('#667eea', 0.03),
                  borderRadius: 2,
                  border: `1px solid ${alpha('#667eea', 0.1)}`,
                }}>
                  <Box>
                    <Typography variant="caption" sx={{ fontWeight: 600, color: '#667eea', textTransform: 'uppercase', fontSize: '0.7rem' }}>
                      Guardian
                    </Typography>
                    <Typography variant="body2" color="text.primary" sx={{ fontWeight: 500 }}>
                      {registration.guardian_name}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" sx={{ fontWeight: 600, color: '#667eea', textTransform: 'uppercase', fontSize: '0.7rem' }}>
                      Age
                    </Typography>
                    <Typography variant="body2" color="text.primary" sx={{ fontWeight: 500 }}>
                      {registration.age} years
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" sx={{ fontWeight: 600, color: '#667eea', textTransform: 'uppercase', fontSize: '0.7rem' }}>
                      Mobile
                    </Typography>
                    <Typography variant="body2" color="text.primary" sx={{ fontWeight: 500 }}>
                      +91 {registration.mobile}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" sx={{ fontWeight: 600, color: '#667eea', textTransform: 'uppercase', fontSize: '0.7rem' }}>
                      Aadhar
                    </Typography>
                    <Typography variant="body2" color="text.primary" sx={{ fontWeight: 500 }}>
                      {registration.aadhar}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" sx={{ fontWeight: 600, color: '#667eea', textTransform: 'uppercase', fontSize: '0.7rem' }}>
                      Email
                    </Typography>
                    <Typography variant="body2" color="text.primary" sx={{ fontWeight: 500, wordBreak: 'break-word' }}>
                      {registration.email || '-'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" sx={{ fontWeight: 600, color: '#667eea', textTransform: 'uppercase', fontSize: '0.7rem' }}>
                      Address
                    </Typography>
                    <Typography variant="body2" color="text.primary" sx={{ fontWeight: 500 }}>
                      {registration.address || '-'}
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            </Grow>
          ))}
        </Box>

        {/* Empty State */}
        {filteredRegistrations.length === 0 && (
          <Paper
            elevation={0}
            sx={{
              p: 6,
              borderRadius: 3,
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(20px)',
              boxShadow: `0 8px 32px ${alpha('#000', 0.1)}`,
              textAlign: 'center',
            }}
          >
            <Typography 
              variant="h6" 
              sx={{ 
                color: '#667eea',
                fontWeight: 600,
                mb: 1,
              }}
            >
              {searchTerm ? 'No matching registrations found' : 'No registrations yet'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {searchTerm 
                ? 'Try adjusting your search criteria' 
                : 'Click "NEW REGISTRATION" to add the first patient'}
            </Typography>
          </Paper>
        )}
      </Box>
    </Box>
  );
}

export default RegistrationList;
