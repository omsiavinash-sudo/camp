import React, { useEffect, useState, useMemo } from 'react';
import { 
  List, 
  ListItem, 
  ListItemText, 
  ListItemSecondaryAction, 
  Button, 
  Typography, 
  CircularProgress, 
  Box, 
  Paper,
  Grid,
  Card,
  CardContent,
  CardActions,
  Chip,
  Fade,
  Grow,
  alpha,
  ToggleButton,
  ToggleButtonGroup
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from '../utils/axios';
import { Dialog, DialogTitle, DialogContent } from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import EventIcon from '@mui/icons-material/Event';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PersonIcon from '@mui/icons-material/Person';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

function CampList({ addCampButton }) {
  const { user } = useAuth();
  const [camps, setCamps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedCamp, setSelectedCamp] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [regsLoading, setRegsLoading] = useState(false);
  const [regsError, setRegsError] = useState('');
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [selectedDetailsCamp, setSelectedDetailsCamp] = useState(null);
  const [dateFilter, setDateFilter] = useState('all'); // 'all', 'upcoming', 'past'
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('/camps')
      .then(res => setCamps(res.data))
      .catch(() => setError('Failed to load camps'))
      .finally(() => setLoading(false));
  }, []);

  const handleOpenDialog = camp => {
    setSelectedCamp(camp);
    setRegsLoading(true);
    setRegsError('');
    setRegistrations([]);
    setOpenDialog(true);
    axios.get(`/registrations/camp/${camp.camp_id}`)
      .then(res => setRegistrations(res.data || []))
      .catch(() => setRegsError('Failed to load registrations for this camp'))
      .finally(() => setRegsLoading(false));
  };
  
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedCamp(null);
    setRegistrations([]);
    setRegsError('');
  };

  const handleOpenDetails = (camp) => {
    setSelectedDetailsCamp(camp);
    setDetailsDialogOpen(true);
  };
  
  const handleCloseDetails = () => {
    setDetailsDialogOpen(false);
    setSelectedDetailsCamp(null);
  };

  // Filter camps based on date
  const filteredCamps = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let filtered = camps.filter(camp => {
      const campDate = new Date(camp.camp_date);
      campDate.setHours(0, 0, 0, 0);

      if (dateFilter === 'upcoming') {
        return campDate >= today;
      } else if (dateFilter === 'past') {
        return campDate < today;
      }
      return true; // 'all'
    });

    // Sort: upcoming camps first (ascending), then past camps (descending)
    return filtered.sort((a, b) => {
      const dateA = new Date(a.camp_date);
      const dateB = new Date(b.camp_date);
      dateA.setHours(0, 0, 0, 0);
      dateB.setHours(0, 0, 0, 0);

      const isUpcomingA = dateA >= today;
      const isUpcomingB = dateB >= today;

      // If both upcoming or both past, sort by date
      if (isUpcomingA && isUpcomingB) {
        return dateA - dateB; // Upcoming: ascending (nearest first)
      } else if (!isUpcomingA && !isUpcomingB) {
        return dateB - dateA; // Past: descending (most recent first)
      }
      // Upcoming camps come before past camps
      return isUpcomingA ? -1 : 1;
    });
  }, [camps, dateFilter]);

  const handleFilterChange = (event, newFilter) => {
    if (newFilter !== null) {
      setDateFilter(newFilter);
    }
  };

  if (loading) {
    return (
      <Box 
        sx={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          minHeight: '60vh' 
        }}
      >
        <CircularProgress size={60} />
      </Box>
    );
  }
  
  if (error) return <Typography color="error" align="center">{error}</Typography>;
  if (!camps.length) return <Typography align="center">No camps found.</Typography>;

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
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, maxWidth: 1400, mx: 'auto' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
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
          <Fade in timeout={500}>
            <Typography 
              variant="h3" 
              sx={{ 
                color: 'white',
                fontWeight: 700,
                textShadow: '0 2px 10px rgba(0,0,0,0.2)'
              }}
            >
              Medical Camps
            </Typography>
          </Fade>
        </Box>
        {addCampButton && (
          <Fade in timeout={700}>
            <Box>{addCampButton}</Box>
          </Fade>
        )}
      </Box>

      {/* Date Filter */}
      <Box sx={{ maxWidth: 1400, mx: 'auto', mb: 3 }}>
        <Fade in timeout={800}>
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <ToggleButtonGroup
              value={dateFilter}
              exclusive
              onChange={handleFilterChange}
              sx={{
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                borderRadius: 3,
                boxShadow: `0 4px 16px ${alpha('#000', 0.1)}`,
                '& .MuiToggleButton-root': {
                  px: 4,
                  py: 1.5,
                  border: 'none',
                  color: '#667eea',
                  fontWeight: 600,
                  textTransform: 'none',
                  fontSize: '1rem',
                  '&.Mui-selected': {
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #5568d3 0%, #6941a0 100%)',
                    }
                  },
                  '&:hover': {
                    backgroundColor: alpha('#667eea', 0.1),
                  }
                }
              }}
            >
              <ToggleButton value="all">
                All Camps ({camps.length})
              </ToggleButton>
              <ToggleButton value="upcoming">
                Upcoming ({camps.filter(c => new Date(c.camp_date) >= new Date(new Date().setHours(0, 0, 0, 0))).length})
              </ToggleButton>
              <ToggleButton value="past">
                Past ({camps.filter(c => new Date(c.camp_date) < new Date(new Date().setHours(0, 0, 0, 0))).length})
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>
        </Fade>
      </Box>

      <Grid 
        container 
        spacing={3} 
        sx={{ 
          maxWidth: 1400, 
          mx: 'auto',
        }}
      >
        {filteredCamps.length === 0 ? (
          <Grid item xs={12}>
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <Typography variant="h6" sx={{ color: 'white', opacity: 0.9 }}>
                No camps found for this filter
              </Typography>
            </Box>
          </Grid>
        ) : (
          filteredCamps.map((camp, index) => (
          <Grid item xs={12} sm={6} lg={4} key={camp.camp_id}>
            <Grow in timeout={600 + index * 100}>
              <Card
                elevation={0}
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  background: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(20px)',
                  borderRadius: 3,
                  boxShadow: `0 8px 32px 0 ${alpha('#000', 0.1)}`,
                  transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                  cursor: 'pointer',
                  position: 'relative',
                  '&:hover': {
                    transform: 'translateY(-20px) scale(1.06)',
                    boxShadow: `0 28px 70px 0 ${alpha('#a78bfa', 0.35)}`,
                    background: 'linear-gradient(135deg, rgba(250, 245, 255, 1) 0%, rgba(243, 232, 255, 1) 100%)',
                    zIndex: 10,
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: -3,
                      left: -3,
                      right: -3,
                      bottom: -3,
                      background: 'linear-gradient(135deg, #c4b5fd 0%, #a78bfa 100%)',
                      borderRadius: 3,
                      zIndex: -1,
                      opacity: 0.25,
                      filter: 'blur(10px)',
                    },
                    '& .camp-icon-box': {
                      transform: 'rotate(360deg) scale(1.1)',
                      background: 'linear-gradient(135deg, #ddd6fe 0%, #c4b5fd 100%)',
                      boxShadow: `0 8px 24px ${alpha('#a78bfa', 0.3)}`,
                    },
                    '& .camp-title': {
                      background: 'linear-gradient(135deg, #a78bfa 0%, #8b5cf6 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    },
                  },
                }}
              >
                <CardContent sx={{ flexGrow: 1, p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
                    <Box 
                      className="camp-icon-box"
                      sx={{ 
                        p: 1.5, 
                        borderRadius: 2, 
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        mr: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                      }}
                    >
                      <EventIcon sx={{ fontSize: 28, color: 'white' }} />
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography 
                        className="camp-title"
                        variant="h6" 
                        component="div" 
                        sx={{ 
                          fontWeight: 700, 
                          color: '#333',
                          mb: 0.5,
                          lineHeight: 1.3,
                          transition: 'all 0.3s ease',
                        }}
                      >
                        {camp.camp_name}
                      </Typography>
                      <Chip 
                        label={new Date(camp.camp_date) >= new Date() ? 'Upcoming' : 'Past'}
                        size="small"
                        sx={{
                          background: new Date(camp.camp_date) >= new Date() 
                            ? 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)'
                            : alpha('#000', 0.2),
                          color: 'white',
                          fontWeight: 600,
                          fontSize: '0.7rem'
                        }}
                      />
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                    <CalendarTodayIcon sx={{ fontSize: 18, color: '#667eea', mr: 1 }} />
                    <Typography variant="body2" color="text.secondary">
                      {new Date(camp.camp_date).toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <LocationOnIcon sx={{ fontSize: 18, color: '#667eea', mr: 1 }} />
                    <Typography variant="body2" color="text.secondary">
                      {camp.area}
                    </Typography>
                  </Box>

                  {camp.coordinator && (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <PersonIcon sx={{ fontSize: 18, color: '#667eea', mr: 1 }} />
                      <Typography variant="body2" color="text.secondary">
                        {camp.coordinator}
                      </Typography>
                    </Box>
                  )}
                </CardContent>

                <CardActions sx={{ p: 2, pt: 0, gap: 1 }}>
                  {user && user.role === 'admin' && (
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => handleOpenDetails(camp)}
                      sx={{
                        borderRadius: 2,
                        textTransform: 'none',
                        fontWeight: 600,
                        borderColor: '#667eea',
                        color: '#667eea',
                        position: 'relative',
                        overflow: 'hidden',
                        transition: 'all 0.3s ease',
                        '&::before': {
                          content: '""',
                          position: 'absolute',
                          top: 0,
                          left: '-100%',
                          width: '100%',
                          height: '100%',
                          background: 'linear-gradient(90deg, transparent, rgba(102, 126, 234, 0.3), transparent)',
                          transition: 'left 0.5s ease',
                        },
                        '&:hover': {
                          borderColor: '#764ba2',
                          background: alpha('#667eea', 0.1),
                          transform: 'translateY(-2px)',
                          boxShadow: `0 4px 12px ${alpha('#667eea', 0.4)}`,
                          '&::before': {
                            left: '100%',
                          },
                        }
                      }}
                    >
                      View Details
                    </Button>
                  )}
                  <Button
                    variant="contained"
                    size="small"
                    onClick={() => {
                      console.log('View Registrations clicked for camp:', camp);
                      console.log('Navigating to:', `/camps/${camp.camp_id}/registrations`);
                      navigate(`/camps/${camp.camp_id}/registrations`);
                    }}
                    sx={{
                      flex: 1,
                      borderRadius: 2,
                      textTransform: 'none',
                      fontWeight: 600,
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      position: 'relative',
                      overflow: 'hidden',
                      transition: 'all 0.3s ease',
                      boxShadow: `0 4px 12px ${alpha('#667eea', 0.3)}`,
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: '-100%',
                        width: '100%',
                        height: '100%',
                        background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent)',
                        transition: 'left 0.5s ease',
                      },
                      '&:hover': {
                        background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                        transform: 'translateY(-3px) scale(1.02)',
                        boxShadow: `0 8px 20px ${alpha('#667eea', 0.5)}`,
                        '&::before': {
                          left: '100%',
                        },
                      }
                    }}
                  >
                    View Registrations
                  </Button>
                </CardActions>
              </Card>
            </Grow>
          </Grid>
        ))
        )}
      </Grid>
      {/* Dialog for Open button */}
      {selectedCamp && (
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle 
            sx={{ 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              fontWeight: 700
            }}
          >
            Patients for {selectedCamp.camp_name}
          </DialogTitle>
          <DialogContent sx={{ mt: 2 }}>
            <Box sx={{ display: 'flex', gap: 1, mb: 3, flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                onClick={() => { handleCloseDialog(); navigate(`/camps/${selectedCamp.camp_id}/register`); }}
                sx={{
                  borderRadius: 2,
                  textTransform: 'none',
                  fontWeight: 600,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                  }
                }}
              >
                New Registration
              </Button>
              <Button
                variant="outlined"
                onClick={() => { handleCloseDialog(); handleOpenDetails(selectedCamp); }}
                sx={{
                  borderRadius: 2,
                  textTransform: 'none',
                  fontWeight: 600,
                  borderColor: '#667eea',
                  color: '#667eea',
                  '&:hover': {
                    borderColor: '#764ba2',
                    background: alpha('#667eea', 0.05)
                  }
                }}
              >
                Show Details
              </Button>
              <Button
                variant="outlined"
                onClick={() => {
                  if (!registrations || !registrations.length) return;
                  const headers = ['Registration ID','OPD Number','First Name','Guardian Name','Age','Mobile','Aadhar','Camp ID'];
                  const rows = registrations.map(r => [r.registration_id, r.opd_number, r.first_name, r.guardian_name, r.age, r.mobile, r.aadhar, r.camp_id]);
                  const csvContent = [headers, ...rows].map(e => e.map(v => '"' + String(v ?? '') + '"').join(',')).join('\n');
                  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `${selectedCamp.camp_name.replace(/\s+/g,'_')}_registrations.csv`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                sx={{
                  borderRadius: 2,
                  textTransform: 'none',
                  fontWeight: 600,
                  borderColor: '#11998e',
                  color: '#11998e',
                  '&:hover': {
                    borderColor: '#38ef7d',
                    background: alpha('#11998e', 0.05)
                  }
                }}
              >
                Export to CSV
              </Button>
            </Box>

            {regsLoading && <Box sx={{ textAlign: 'center', py: 3 }}><CircularProgress /></Box>}
            {regsError && <Typography color="error">{regsError}</Typography>}
            {!regsLoading && !regsError && (!registrations || registrations.length === 0) && (
              <Typography align="center" color="text.secondary">No registrations found for this camp.</Typography>
            )}
            {!regsLoading && registrations && registrations.length > 0 && (
              <List>
                {registrations.map(reg => (
                  <ListItem 
                    key={reg.registration_id} 
                    divider
                    sx={{
                      borderRadius: 2,
                      mb: 1,
                      '&:hover': {
                        background: alpha('#667eea', 0.05)
                      }
                    }}
                  >
                    <ListItemText
                      primary={
                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                          {reg.opd_number} — {reg.first_name}
                        </Typography>
                      }
                      secondary={
                        <Typography variant="body2" color="text.secondary">
                          Guardian: {reg.guardian_name || '-'} | Age: {reg.age || '-'} | Mobile: {reg.mobile || '-'} | Aadhar: {reg.aadhar || '-'}
                        </Typography>
                      }
                    />
                    <ListItemSecondaryAction>
                      <Button 
                        size="small" 
                        variant="outlined"
                        onClick={() => navigate(`/registrations/${reg.registration_id}/exam`)}
                        sx={{
                          borderRadius: 2,
                          textTransform: 'none',
                          fontWeight: 600,
                          borderColor: '#667eea',
                          color: '#667eea',
                          '&:hover': {
                            borderColor: '#764ba2',
                            background: alpha('#667eea', 0.05)
                          }
                        }}
                      >
                        View
                      </Button>
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            )}
          </DialogContent>
        </Dialog>
      )}

      {/* Details dialog */}
      {selectedDetailsCamp && (
        <Dialog open={detailsDialogOpen} onClose={handleCloseDetails} maxWidth="sm" fullWidth>
          <DialogTitle 
            sx={{ 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              fontWeight: 700
            }}
          >
            {selectedDetailsCamp.camp_name}
          </DialogTitle>
          <DialogContent dividers sx={{ p: 3 }}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="overline" color="text.secondary">Date</Typography>
              <Typography variant="h6" gutterBottom>
                {new Date(selectedDetailsCamp.camp_date).toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </Typography>
            </Box>
            
            <Box sx={{ mb: 2 }}>
              <Typography variant="overline" color="text.secondary">Location</Typography>
              <Typography variant="body1" gutterBottom>{selectedDetailsCamp.area}</Typography>
            </Box>

            {selectedDetailsCamp.district && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="overline" color="text.secondary">District</Typography>
                <Typography variant="body1" gutterBottom>{selectedDetailsCamp.district}</Typography>
              </Box>
            )}

            {selectedDetailsCamp.mandal && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="overline" color="text.secondary">Mandal</Typography>
                <Typography variant="body1" gutterBottom>{selectedDetailsCamp.mandal}</Typography>
              </Box>
            )}

            {selectedDetailsCamp.coordinator && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="overline" color="text.secondary">Coordinator</Typography>
                <Typography variant="body1" gutterBottom>{selectedDetailsCamp.coordinator}</Typography>
              </Box>
            )}

            {selectedDetailsCamp.sponsor && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="overline" color="text.secondary">Sponsor</Typography>
                <Typography variant="body1" gutterBottom>{selectedDetailsCamp.sponsor}</Typography>
              </Box>
            )}

            {selectedDetailsCamp.agenda && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="overline" color="text.secondary">Agenda</Typography>
                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{selectedDetailsCamp.agenda}</Typography>
              </Box>
            )}

            <Box sx={{ mt: 3, display: 'flex', gap: 1 }}>
              {user && user.role === 'admin' && (
                <Button 
                  variant="contained" 
                  disabled={new Date(selectedDetailsCamp.camp_date) < new Date(new Date().setHours(0, 0, 0, 0))}
                  onClick={() => { handleCloseDetails(); navigate(`/camps/${selectedDetailsCamp.camp_id}/edit`); }}
                  sx={{
                    borderRadius: 2,
                    textTransform: 'none',
                    fontWeight: 600,
                    background: new Date(selectedDetailsCamp.camp_date) < new Date(new Date().setHours(0, 0, 0, 0))
                      ? 'rgba(0, 0, 0, 0.12)'
                      : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    '&:hover': {
                      background: new Date(selectedDetailsCamp.camp_date) < new Date(new Date().setHours(0, 0, 0, 0))
                        ? 'rgba(0, 0, 0, 0.12)'
                        : 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                    }
                  }}
                >
                  Edit Camp
                </Button>
              )}
              <Button 
                variant="outlined" 
                onClick={handleCloseDetails}
                sx={{
                  borderRadius: 2,
                  textTransform: 'none',
                  fontWeight: 600,
                }}
              >
                Close
              </Button>
            </Box>
          </DialogContent>
        </Dialog>
      )}
    </Box>
  );
}

export default CampList;